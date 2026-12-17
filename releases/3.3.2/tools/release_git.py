#!/usr/bin/env python3
"""The one git boundary of the release tools.

Staged successor of package C's release_git.py, proposed and unaccepted: the same file with one more read,
`Repository.tag_raw`, the bytes of an annotated tag object, which the stable-v1 checks decide on.

`Repository` owns every read of a local repository the tools decide on (object kinds, refs, peels, tag
names, trees, blobs, ancestry) and the two local writes of `ref_transaction.py prepare` (a tag object and one
`update-ref --stdin` transaction). `Transport` owns the two remote acts: the listing of the remote refs and the
atomic push. Nothing else in the tools runs git.

Every git call runs as
  git --no-replace-objects -c core.useReplaceRefs=false -c core.commitGraph=false
with GIT_GRAFT_FILE=/dev/null and without the variables that point git at another repository, other objects or
injected configuration (GIT_DIR, GIT_WORK_TREE, GIT_COMMON_DIR, GIT_OBJECT_DIRECTORY,
GIT_ALTERNATE_OBJECT_DIRECTORIES, GIT_INDEX_FILE, GIT_NAMESPACE, GIT_REPLACE_REF_BASE, GIT_SHALLOW_FILE,
GIT_CONFIG_PARAMETERS, GIT_CONFIG_COUNT and its keys). So a replace ref, an `info/grafts` line or a commit-graph
file changes no ancestry the tools decide and no object they read. A shallow repository is refused, since its
shallow file cuts ancestry. Every name passed to git is a full ref name or a 40-hex object name, after
`--end-of-options` where git takes one.

The tools receive a Repository and a Transport as arguments; their command lines construct the classes below.
A test passes its own subclass at this boundary and nowhere else.
"""
import json
import os
import re
import subprocess

OBJECT = re.compile(r'[0-9a-f]{40}')
GIT = ['git', '--no-replace-objects', '-c', 'core.useReplaceRefs=false', '-c', 'core.commitGraph=false']
DROPPED = ('GIT_DIR', 'GIT_WORK_TREE', 'GIT_COMMON_DIR', 'GIT_OBJECT_DIRECTORY', 'GIT_ALTERNATE_OBJECT_DIRECTORIES',
           'GIT_INDEX_FILE', 'GIT_NAMESPACE', 'GIT_REPLACE_REF_BASE', 'GIT_SHALLOW_FILE', 'GIT_CONFIG_PARAMETERS',
           'GIT_CONFIG_COUNT', 'GIT_QUARANTINE_PATH')


class GitRefusal(Exception):
    pass


def is_object_name(value):
    return isinstance(value, str) and OBJECT.fullmatch(value) is not None


def git_env(base=None):
    """The environment of every git call: graft file off, replace refs off, no redirection of the repository."""
    env = dict(os.environ if base is None else base)
    for key in list(env):
        if key in DROPPED or key.startswith(('GIT_CONFIG_KEY_', 'GIT_CONFIG_VALUE_')):
            del env[key]
    env['GIT_GRAFT_FILE'] = os.devnull
    env['GIT_NO_REPLACE_OBJECTS'] = '1'
    env['GIT_TERMINAL_PROMPT'] = '0'
    return env


class Repository:
    """Reads and the local writes of prepare, in one local repository."""

    def __init__(self, root):
        self.root = str(root)
        shallow = self._run('rev-parse', '--is-shallow-repository')
        if shallow.returncode != 0:
            raise GitRefusal(f'{self.root} is not a git repository')
        if shallow.stdout.strip() != b'false':
            raise GitRefusal(f'{self.root} is a shallow repository: its shallow file cuts the ancestry the tools '
                             f'decide')

    def _run(self, *argv, data=None):
        return subprocess.run([*GIT, '-C', self.root, *argv], input=data, capture_output=True, env=git_env())

    def _text(self, *argv):
        proc = self._run(*argv)
        return proc.stdout.decode().strip() if proc.returncode == 0 else None

    # reads -----------------------------------------------------------------------------------------------------
    def object_type(self, oid):
        """'commit', 'tree', 'blob' or 'tag' for an existing object named by 40 hex, else None."""
        if not is_object_name(oid):
            return None
        return self._text('cat-file', '-t', oid)

    def resolve(self, ref):
        """The object a full local ref name holds, or None."""
        if not isinstance(ref, str) or not ref.startswith('refs/'):
            return None
        return self._text('rev-parse', '--verify', '--quiet', '--end-of-options', ref)

    def peel(self, oid):
        """The commit an object peels to, or None."""
        if not is_object_name(oid):
            return None
        return self._text('rev-parse', '--verify', '--quiet', '--end-of-options', oid + '^{commit}')

    def tag_name(self, oid):
        """The `tag` header of an annotated tag object, or None."""
        if self.object_type(oid) != 'tag':
            return None
        head = (self._text('cat-file', 'tag', oid) or '').split('\n\n', 1)[0].splitlines()
        names = [line[4:] for line in head if line.startswith('tag ')]
        return names[0] if len(names) == 1 else None

    def tag_raw(self, oid):
        """The bytes of an annotated tag object (`git cat-file tag`), or None. Added for the stable-v1 checks,
        which decide on the whole object: its headers, its message and its object name."""
        if self.object_type(oid) != 'tag':
            return None
        proc = self._run('cat-file', 'tag', oid)
        return proc.stdout if proc.returncode == 0 else None

    def tree(self, commit, path):
        """The tree id of path at a commit, or None."""
        if not is_object_name(commit):
            return None
        value = self._text('rev-parse', '--verify', '--quiet', '--end-of-options', f'{commit}:{path}')
        return value if value and self.object_type(value) == 'tree' else None

    def blob(self, commit, path):
        """The bytes of the file path at a commit, or None when it is not a file there."""
        if not is_object_name(commit) or self.object_type(commit) != 'commit':
            return None
        if self._text('cat-file', '-t', f'{commit}:{path}') != 'blob':
            return None
        proc = self._run('cat-file', 'blob', f'{commit}:{path}')
        return proc.stdout if proc.returncode == 0 else None

    def is_ancestor(self, ancestor, descendant):
        if not (is_object_name(ancestor) and is_object_name(descendant)):
            return False
        return self._run('merge-base', '--is-ancestor', ancestor, descendant).returncode == 0

    def ident(self):
        return self._text('var', 'GIT_COMMITTER_IDENT')

    # the local writes of prepare ----------------------------------------------------------------------------------
    def make_tag(self, body):
        """Write one annotated tag object from its body; its id."""
        proc = self._run('mktag', data=body.encode())
        if proc.returncode != 0:
            raise GitRefusal('git mktag refused: ' + proc.stderr.decode().strip())
        return proc.stdout.decode().strip()

    def update_refs(self, lines):
        """One `update-ref --stdin` transaction (start ... prepare commit): all of it or nothing."""
        proc = self._run('update-ref', '--stdin', data=('\n'.join(['start', *lines, 'prepare', 'commit']) +
                                                        '\n').encode())
        if proc.returncode != 0:
            raise GitRefusal('the local ref transaction failed and changed nothing: ' + proc.stderr.decode().strip())


class Transport:
    """The remote `origin` of a local repository: its listing and the atomic push."""

    def __init__(self, root, remote='origin'):
        self.root, self.remote = str(root), remote

    def listing(self):
        """{ref: object} of `git ls-remote <remote>`, peel lines (`^{}`) included."""
        proc = subprocess.run([*GIT, '-C', self.root, 'ls-remote', self.remote], capture_output=True, text=True,
                              env=git_env())
        if proc.returncode != 0:
            raise GitRefusal('git ls-remote failed: ' + proc.stderr.strip())
        return dict(reversed(line.split('\t', 1)) for line in proc.stdout.splitlines() if '\t' in line)

    def push(self, refspecs, leases):
        """One `git push --atomic --porcelain --no-verify` of `object:destination` refspecs, each destination with
        its `--force-with-lease=<ref>:<expected>`. Returns {exit, stdout, stderr, argv}; never raises on a
        rejection, which the caller classifies by reading the remote back."""
        argv = [*GIT, '-C', self.root, 'push', '--atomic', '--porcelain', '--no-verify']
        argv += [f'--force-with-lease={ref}:{expected}' for ref, expected in leases]
        argv += [self.remote, *refspecs]
        proc = subprocess.run(argv, capture_output=True, text=True, env=git_env())
        return {'exit': proc.returncode, 'stdout': proc.stdout, 'stderr': proc.stderr, 'argv': argv}


def porcelain_rows(stdout):
    """[{flag, from, to, summary}] of `git push --porcelain` output: flag '!' rejected, '=' up to date, '*' new,
    ' ' fast-forward, '+' forced, '-' deleted."""
    rows = []
    for line in stdout.splitlines():
        parts = line.split('\t')
        if len(parts) >= 3 and len(parts[0]) == 1 and ':' in parts[1]:
            source, _, destination = parts[1].partition(':')
            rows.append({'flag': parts[0], 'from': source, 'to': destination, 'summary': parts[2]})
    return rows


def dump(value):
    return json.dumps(value, indent=2, ensure_ascii=False) + '\n'
