#!/usr/bin/env python3
"""Install an exact Skills package over its independently selected Products."""
from pathlib import Path
import argparse
import hashlib
import importlib.util
import json
import os
import re
import shlex
import shutil
import subprocess
import sys

CORE = ('stdo-work', 'stdo-review', 'stdo-ticket', 'stdo-status', 'stdo-help')
BUNDLE = 'stdo-skills-dev'
RECEIPT = 'stdo-skills-dev.receipt.json'
RELEASE_BUNDLE = 'stdo-skills'
RELEASE_RECEIPT = 'stdo-skills.receipt.json'
ROOT = Path(__file__).resolve().parents[1]


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def encode(value):
    return (json.dumps(value, indent=2, sort_keys=True) + '\n').encode()


def read(path):
    path = Path(path)
    if any(p.is_symlink() for p in (path, *path.parents)) or not path.is_file():
        raise ValueError('Expected regular file without symlink ancestors: ' + str(path))
    return path.read_bytes()


def tree(root):
    root = Path(root)
    if root.is_symlink() or not root.is_dir():
        raise ValueError('Expected real source directory: ' + str(root))
    result = {}
    for current, dirs, files in os.walk(root, followlinks=False):
        for name in dirs:
            if (Path(current) / name).is_symlink():
                raise ValueError('Symlink directory in owned tree')
        for name in files:
            p = Path(current) / name
            result[p.relative_to(root).as_posix()] = read(p)
    return result


def provider(package):
    path = Path(package) / 'skills/stdo-context/scripts/provider.py'
    spec = importlib.util.spec_from_file_location('skills_product_binding', path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def validate_package(package):
    package = Path(package).resolve(strict=True)
    raw = read(package / 'INVENTORY.json'); manifest = json.loads(raw)
    if manifest.get('kind') not in {'stdo-skills.development-package/1', 'stdo-skills.release-package/1', 'stdo-skills.module-package/1'}:
        raise ValueError('Expected an explicitly inventoried Skills package')
    if manifest.get('product_definition_id') != 'urn:stdo:product-definition:stdo-skills':
        raise ValueError('Package Product identity differs')
    if manifest['kind'] == 'stdo-skills.release-package/1':
        release_identity(manifest['release'])
    declared = {x['path']: x for x in manifest['files']}
    if len(declared) != len(manifest['files']):
        raise ValueError('Duplicate package member')
    actual = tree(package); actual.pop('INVENTORY.json')
    if set(actual) != set(declared):
        raise ValueError('Package population differs from its exact inventory')
    for name, data in actual.items():
        if sha(data) != declared[name]['sha256'] or len(data) != declared[name]['bytes']:
            raise ValueError('Package member changed: ' + name)
    if any('stdo-project' in Path(name).parts for name in declared):
        raise ValueError('Package includes retired host files')
    required = {'scripts/manage_skills.py', 'skills/stdo-context/SKILL.md',
                'skills/stdo-executive/SKILL.md', 'skills/stdo-executive/references/EXECUTIVE.md',
                'skills/stdo-executive/scripts/algorithms/govern.js',
                'skills/stdo-executive/scripts/executive.json',
                'skills/stdo-executive/scripts/govern.mjs',
                'skills/stdo-executive/scripts/graph/envelope.js',
                'skills/stdo-executive/scripts/kit/first_match.js',
                'skills/stdo-executive/scripts/package.json',
                'skills/stdo-context/BINDING.json', 'skills/stdo-context/scripts/provider.py',
                'specification/composition/DEPENDENCIES.json'}
    if not required <= set(actual):
        raise ValueError('Incomplete Skills adapter package')
    return package, manifest, sha(raw)


def release_identity(value):
    version = value['version']; method = value['native_method']
    if not isinstance(version, str) or not re.fullmatch(r'\d+\.\d+\.\d+(?:-rc\.\d+)?', version):
        raise ValueError('Invalid exact Skills release version')
    if method['uri'] != 'stdo://releases/v' + version + '/' or not re.fullmatch(r'[0-9a-f]{64}', method['manifest_sha256']):
        raise ValueError('Release package native binding differs')
    return value


def executable(path):
    path = Path(shutil.which(str(path)) or path).absolute()
    if not path.is_file() or not os.access(path, os.X_OK):
        raise ValueError('Selected executable unavailable: ' + str(path))
    return {'invocation': str(path), 'sha256': sha(path.resolve(strict=True).read_bytes())}


def native_method(definition, method_root, stdo):
    definition = Path(definition).resolve(strict=True); root = Path(method_root).resolve(strict=True)
    selected = json.loads(read(definition))['constitution']['stdo']['basis']
    manager = executable(stdo)
    call = subprocess.run([manager['invocation'], 'status', '--definition', str(definition), '--verify'], capture_output=True, text=True, timeout=60)
    if call.returncode:
        raise ValueError('Selected method verification failed: ' + (call.stderr or call.stdout))
    observed = json.loads(call.stdout)
    if observed.get('basis') != selected['uri'] or observed.get('manifest_sha256') != selected['manifest_sha256'] or observed.get('valid') is not True or observed.get('installed') is not True or observed.get('failures'):
        raise ValueError('Manager did not verify the selected exact method')
    if Path(observed.get('path', '')).resolve() != root or Path(observed.get('definition', '')).resolve() != definition:
        raise ValueError('Manager returned another installation or Product')
    raw = read(root / 'manifest.json')
    if sha(raw) != selected['manifest_sha256']:
        raise ValueError('Native method manifest differs')
    manifest = json.loads(raw); plugin = manifest['auxiliary']['plugin']
    relative = plugin['installed_root']
    if Path(relative).is_absolute() or any(x in ('', '.', '..') for x in relative.split('/')):
        raise ValueError('Unsafe native plugin location')
    native = root / relative; files = tree(native)
    declared = {x['path']: x['sha256'] for x in plugin['members']}
    if len(declared) != plugin['member_count'] or set(files) != set(declared) or any(sha(v) != declared[k] for k, v in files.items()):
        raise ValueError('Native plugin population or content differs')
    launcher = observed.get('runtime_launcher')
    if launcher:
        for field, digest in [('manager', 'manager_sha256'), ('manifest', 'manifest_sha256')]:
            if sha(Path(launcher[field]).read_bytes()) != launcher[digest]:
                raise ValueError('Selected manager/store dependency changed')
    return {'basis': selected, 'definition': str(definition), 'definition_sha256': sha(read(definition)),
            'method_root': str(root), 'native_root': str(native), 'manager': manager,
            'runtime_launcher': launcher}, files


def native_header(raw, name):
    match = re.match(r'\A---\r?\n.*?\r?\n---(?:\r?\n|\Z)', raw.decode(), re.S)
    if not match:
        raise ValueError('Native skill lacks frontmatter')
    header = match.group(0)
    if any(len(re.findall(r'^' + key + r':', header, re.M)) != 1 for key in ['name', 'description']):
        raise ValueError('Ambiguous native skill metadata')
    header = re.sub(r'^name:[^\r\n]*', 'name: ' + name, header, count=1, flags=re.M)
    return header + ('' if header.endswith('\n') else '\n')


def direct_reader(method, native, interpreter):
    """Recognise the verified reader interface independently of the release name."""
    if 'scripts/read_basis.py' not in native:
        return False
    script = Path(method['native_root']) / 'scripts/read_basis.py'
    help_text = subprocess.run([interpreter, '-IB', script, 'frame', '--help'],
                               capture_output=True, text=True, timeout=30)
    options = ('--direct', '--prototype', '--reuse', '--role', '--context-budget', '--section-budget')
    return help_text.returncode == 0 and all(flag in help_text.stdout for flag in options)


def prepared(args):
    package, manifest, package_sha = validate_package(args.package)
    if read(package / 'scripts/manage_skills.py') != Path(__file__).read_bytes():
        raise ValueError('Invoke the selected package installer')
    dependency = json.loads(read(package / 'specification/composition/DEPENDENCIES.json'))
    if set(dependency['components']) != {'purpose_context'}:
        raise ValueError('Expected only the Purpose Context component')
    spec = dependency['components']['purpose_context']
    modular = manifest['kind'] == 'stdo-skills.module-package/1'
    if modular:
        pin = args.purpose_context_sha256 or ''
        if not re.fullmatch('[0-9a-f]{64}', pin):
            raise ValueError('Supply the selected Purpose Context manifest SHA-256')
        spec = {**spec, 'manifest_sha256': pin}
    components = {'purpose_context': {**spec, 'root': str(args.purpose_context.resolve(strict=True))}}
    release = manifest.get('release') if manifest['kind'] == 'stdo-skills.release-package/1' else None
    bundle = RELEASE_BUNDLE if release or modular else BUNDLE
    configuration = {'kind': 'stdo-skills.release-runtime/1' if release else 'stdo-skills.development-runtime/1', 'components': components,
                     'python': executable(args.python), 'host': args.host,
                     'standing': 'Exact installed binding; publication, semantic coverage and host behavior are separate evidence.' if release else 'development installation; no release or automatic host qualification'}
    if release:
        configuration['release'] = release
    if modular:
        configuration.update(kind='stdo-skills.module-runtime/1',
                             standing='Verified project binding of independent components.')
    binding = provider(package)
    _, context = binding.component(configuration, 'purpose_context', package / 'INVENTORY.json')
    method, native = native_method(args.definition, args.method_root, args.stdo)
    if release and method['basis'] != release['native_method']:
        raise ValueError('Selected Product native basis differs from release package')
    if modular and context.get('release', {}).get('native_method') != method['basis']:
        raise ValueError('Select Purpose Context indexes for this Project basis')
    configuration['native_method'] = method
    direct = direct_reader(method, native, configuration['python']['invocation'])
    if modular and not direct:
        raise ValueError('Selected native reader lacks the direct frame interface')
    configuration['project_root'] = str((args.project_root or args.workspace).resolve())
    files = {bundle + '/CONFIG.json': encode(configuration), bundle + '/manage_skills.py': read(package / 'scripts/manage_skills.py')}
    for guide in ['GETTING_STARTED.md', 'RELEASE.md', 'scripts/INSTALLATION.md']:
        files[bundle + '/' + guide] = read(package / guide)
    for skill in ('stdo-context', 'stdo-executive'):
        for name, raw in tree(package / 'skills' / skill).items():
            files[f'skills/{skill}/{name}'] = raw
    files['skills/stdo-context/BINDING.json'] = encode({'configuration': '../../' + bundle + '/CONFIG.json'})
    for name in (*CORE, *(('stdo-refresh',) if args.host == 'claude' else ())):
        relative = 'claude-skills/refresh/SKILL.md' if name == 'stdo-refresh' else 'skills/' + name + '/SKILL.md'
        header = native_header(native[relative], name)
        target = (Path(method['native_root']) / relative).as_uri()
        body = '\nFollow the exact [native workflow](' + target + ') and its canonical relative references. It owns intake, grants, assessment, handoff and recovery; this host binding creates no alternate lifecycle.\n'
        body += '\nFor relevant task constraints, code builds, review context, continuation or context refresh, use [Purpose Context](../stdo-context/SKILL.md) and its reusable purpose indexes after native control intake. At SDLC work, QA, finding-triage, repair or acceptance/release decisions, select its declared workflow purpose and adopted default with the actual decision facts; retain the bound outcome, scope, subject and basis. Required source-first review derives expectations before candidate-derived index judgments. Source/method/purpose mismatch and unknown facts remain explicit. Ordinary unrelated work need not construct context.\n'
        body += '\nFor this exact Skills package installation and purpose selection, use [Getting Started](../../' + bundle + '/GETTING_STARTED.md). Frozen native setup instructions retain their original release scope; the current guide locates the independently selected Products.\n'
        body += '\nFor ticketed work or resumption, bind the current ticket or sufficient admitted carrier and actual source/evidence under the selected native TICKETS and ACTIVATION laws. Construct only the next decision context, preserve its declared acquisition bounds, and reconcile invalidated support or unknown effects before dependent work. Record facts/results through the permitted native return route; only the granted Writer updates work state. Private context, a summary or an index is no rival authority and resets no completed work.\n'
        body += '\nUse the [host and role guide](../../' + bundle + '/GETTING_STARTED.md#how-to-use-stdo). Direct Skills use the native coding agent. The standalone Builder is optional and holds live model dispatch.\n'
        if name in ('stdo-work', 'stdo-review') and direct:
            reader = Path(method['native_root']) / 'scripts/read_basis.py'
            manager = Path(method['manager']['invocation']).absolute()
            host_root = '.agents' if args.host == 'codex' else '.claude'
            command = 'python3.13 -IB ' + host_root + '/' + bundle + '/decision.py'
            # A copied project must inspect its own declaration. An explicitly
            # external Product remains external to the Skills workspace.
            definition = Path(method['definition'])
            # Receipt verification materialises the same files in a temporary
            # destination. Only the declared project root determines routing.
            workspace = Path(configuration['project_root'])
            if definition.is_relative_to(workspace):
                definition = definition.relative_to(workspace)
            files[bundle + '/decision.py'] = (
                '"""Read the current project selection using the installed Method."""\n'
                'from pathlib import Path\nimport os\nimport sys\n\n'
                'project = Path(__file__).resolve().parents[2]\n'
                f'definition = project / {str(definition)!r}\n'
                f'reader = {str(reader)!r}\nmanager = {str(manager)!r}\n'
                'if sys.argv[1:] == ["--manager"]:\n'
                '    print(manager)\n'
                '    sys.exit(0)\n'
                'os.execv(sys.executable, [sys.executable, "-IB", reader, "frame", "--direct",\n'
                '                         *sys.argv[1:], "--stdo", manager, "--definition", str(definition)])\n'
            ).encode()
            body = (
                '\n**Selected manager.** Run `' + command + ' --manager` from the project root '
                'to locate the absolute launcher without reading a role. Use that path as '
                '`"$STDO"` for verification and page checks, even if a different manager '
                'is on PATH. Verify the actual definition and selected basis before use.\n'
            ) + body
            review_read = ['python3.13', '-IB', str(reader), 'read', '--definition',
                           str(definition), '--stdo', str(manager)]
            frame_read = shlex.join(review_read + ['--member', 'standards/EXECUTIVE_BASELINE.md',
                                                   '--heading', 'Derived Reviewer frame'])
            assessment_read = shlex.join(review_read + ['--member', 'standards/EVALUATION.md',
                                                        '--heading', 'Independent assessment'])
            intro = (
                '\n**For the selected software starter.** Direct work needs no issuer. '
                'Check the actual instruction, limits, evidence and return. Record an existing '
                'exact grant without asking for it again. Hold missing authority or a failed check. '
                'Keep an existing alternative on its own route.\n\n'
                '**Independent review is direct.** The issuer has no Reviewer role. '
                'Do not request or wait for a Reviewer packet. Use a separate grant and frozen subject. '
                'Derive expectations first. From the project root use the [verified reader]('
                + reader.as_uri() + '). Put `read` before its options. Run each command separately. '
                'Check the exit and complete result before proceeding. Keep required review holds.\n\n'
                '```sh\n' + frame_read + '\n' + assessment_read + '\n```\n\n'
            )
            if name == 'stdo-review':
                body = (
                    '\n**If assigned to issue an independent assessment**, stay in coordination. '
                    'Under the direct starter use `' + command + ' --role executive` once '
                    'unless already held. On an explicitly supervised step use the supplied '
                    'context and recheck its receipt. Hold a missing or failed check. '
                    'Apply the native Issue procedure. Do not perform the assessment.\n\n'
                    '**If assigned as the assessing Reviewer**, use only your separate grant. '
                    'Do not acquire a construction or coordination frame. The following '
                    'direct review instructions apply to the assessing Reviewer.\n'
                ) + intro + body
            else:
                body = intro + (
                    'Only an explicitly supervised step needs an issued packet. Use it once, '
                    'have the operator recheck its receipt at use and hold if either is missing, stale '
                    'or invalid. Never fall back to direct work on failure.\n\n'
                    '**Direct construction.** Before editing, even for a one-line change, acquire this decision once from the project root. If already held on the verified basis, reuse it. Otherwise run '
                    '`' + command + ' --role worker` once. For coordination substitute '
                    '`--role executive`. For a transition check use only `--role builder`. '
                    'A basis `check` loads no role. When learning from an experiment, include '
                    '`--prototype` with that first read without waiting for a process request. '
                    'Read the full returned sections. Do not clip them or repeat a successful acquisition. '
                    'Use `--prototype --reuse` with the retained `role_sha256` only to add a newly '
                    'relevant cycle on the same basis. Respect `--context-budget` and `--section-budget`. '
                    'For formal adoption use the full reader frame with its common lines. '
                    'Only that mode accepts `--held-common` for still applicable material.\n'
                ) + body

        if name == 'stdo-work':
            body += '\nWhen assigned as Executive, use the [shared delivery procedure](../stdo-executive/references/EXECUTIVE.md) on entry, return and resumption. Bind the mandate and Executive frame before coordinating. Keep the receiving model unless configured. Choose sufficient effort for this assignment and record why.\n'
        files['skills/' + name + '/SKILL.md'] = (header + body).encode()
    return configuration, files, package_sha


def paths(workspace, host, released=False):
    base = Path(workspace).absolute() / ('.agents' if host == 'codex' else '.claude')
    return base, base / (RELEASE_RECEIPT if released else RECEIPT)


def install(args):
    configuration, files, package_sha = prepared(args)
    modular = configuration['kind'] == 'stdo-skills.module-runtime/1'
    released = modular or configuration['kind'] == 'stdo-skills.release-runtime/1'
    bundle = RELEASE_BUNDLE if released else BUNDLE
    base, receipt = paths(args.workspace, args.host, released)
    roots = [bundle] + sorted({'/'.join(x.split('/')[:2]) for x in files if x.startswith('skills/')})
    for target in [receipt, *(base / x for x in roots)]:
        if target.exists() or target.is_symlink() or any(p.is_symlink() for p in target.parents):
            raise ValueError('Installation destination collision or symlink: ' + str(target))
    if args.command == 'plan':
        return {'status': 'planned', 'roots': roots, 'package_sha256': package_sha, 'components': sorted(configuration['components'])}
    for name, raw in files.items():
        target = base / name; target.parent.mkdir(parents=True, exist_ok=True)
        with target.open('xb') as out:
            out.write(raw)
    record = {'kind': 'stdo-skills.release-installation/1' if released else 'stdo-skills.development-installation/1', 'host': args.host, 'package_sha256': package_sha,
              'roots': roots, 'files': {k: sha(v) for k, v in files.items()}}
    if modular:
        record['kind'] = 'stdo-skills.module-installation/1'
    elif released:
        record['release'] = configuration['release']
    with receipt.open('xb') as out:
        out.write(encode(record))
    return {'status': 'installed', 'receipt': str(receipt), 'receipt_sha256': sha(receipt.read_bytes()), 'components': sorted(configuration['components'])}


def owned(args):
    base, _ = paths(args.workspace, args.host)
    matches = [p for p in (base / RECEIPT, base / RELEASE_RECEIPT) if p.is_file() and sha(read(p)) == args.receipt_sha256]
    if len(matches) != 1:
        raise ValueError('Receipt identity differs')
    path = matches[0]; raw = read(path)
    receipt = json.loads(raw)
    modular = receipt.get('kind') == 'stdo-skills.module-installation/1'
    released = modular or receipt.get('kind') == 'stdo-skills.release-installation/1'
    if receipt.get('kind') not in {'stdo-skills.development-installation/1', 'stdo-skills.release-installation/1', 'stdo-skills.module-installation/1'} or receipt.get('host') != args.host:
        raise ValueError('Not this Skills installation')
    if path.name != (RELEASE_RECEIPT if released else RECEIPT):
        raise ValueError('Receipt path and installation kind differ')
    if released and not modular:
        release_identity(receipt['release'])
    bundle = RELEASE_BUNDLE if released else BUNDLE
    required = {bundle, 'skills/stdo-context', 'skills/stdo-executive', *('skills/' + n for n in CORE)}
    if args.host == 'claude':
        required.add('skills/stdo-refresh')
    roots = set(receipt['roots'])
    if roots != required or len(roots) != len(receipt['roots']):
        raise ValueError('Receipt contains unsupported ownership roots')
    if receipt['files'].get(bundle + '/manage_skills.py') != sha(Path(__file__).read_bytes()):
        raise ValueError('Use the original installer for this receipt')
    actual = {root + '/' + n: sha(v) for root in receipt['roots'] for n, v in tree(base / root).items()}
    if actual != receipt['files']:
        raise ValueError('Owned files changed; preserve and reconcile before removal')
    return base, path, receipt


def verify_configuration(path):
    value = json.loads(read(path)); method = value['native_method']
    if str(Path(path).absolute().parents[2].resolve()) != value.get('project_root'):
        raise ValueError('Project binding moved. Reinstall for the current project.')
    if executable(method['manager']['invocation']) != method['manager'] or sha(read(method['definition'])) != method['definition_sha256']:
        raise ValueError('Selected native manager or Product changed')
    observed, _ = native_method(method['definition'], method['method_root'], method['manager']['invocation'])
    if observed != method:
        raise ValueError('Native method/store binding changed')
    if value.get('kind') == 'stdo-skills.release-runtime/1' and release_identity(value['release'])['native_method'] != method['basis']:
        raise ValueError('Runtime release native binding differs')
    base = path.parent.parent
    module = provider(base)
    module.python(value)
    if set(value['components']) != {'purpose_context'}:
        raise ValueError('Expected only the Purpose Context component')
    _, context = module.component(value, 'purpose_context', path)
    if value.get('kind') == 'stdo-skills.module-runtime/1' and context.get('release', {}).get('native_method') != method['basis']:
        raise ValueError('Runtime index basis differs from the selected Method')
    return value


def main():
    parser = argparse.ArgumentParser(description=__doc__); sub = parser.add_subparsers(dest='command', required=True)
    for name in ['plan', 'install']:
        p = sub.add_parser(name)
        for field in ['package', 'workspace', 'definition', 'method-root', 'purpose-context']:
            p.add_argument('--' + field, type=Path, required=True)
        p.add_argument('--host', choices=['codex', 'claude'], required=True)
        p.add_argument('--purpose-context-sha256')
        p.add_argument('--project-root', type=Path, help='Project used for a staged installation receipt')
        p.add_argument('--stdo', default=shutil.which('stdo'));p.add_argument('--python', default=sys.executable)
    for name in ['verify', 'remove']:
        p = sub.add_parser(name);p.add_argument('--workspace', type=Path, required=True)
        p.add_argument('--host', choices=['codex', 'claude'], required=True);p.add_argument('--receipt-sha256', required=True)
    p=sub.add_parser('check-runtime');p.add_argument('--configuration', type=Path, required=True)
    args=parser.parse_args()
    try:
        if args.command in ['plan','install']:
            result=install(args)
        elif args.command=='check-runtime':
            result={'status':'verified','configuration':verify_configuration(args.configuration)}
        else:
            base,path,receipt=owned(args)
            if args.command=='verify':
                bundle = RELEASE_BUNDLE if receipt['kind'] != 'stdo-skills.development-installation/1' else BUNDLE
                configuration = verify_configuration(base/bundle/'CONFIG.json')
                if receipt.get('release') != configuration.get('release'):
                    raise ValueError('Receipt and runtime release identities differ')
            else:
                for root in receipt['roots']:shutil.rmtree(base/root)
                path.unlink()
            result={'status':'verified' if args.command=='verify' else 'removed','owned_roots':receipt['roots']}
        print(json.dumps(result,indent=2));return 0
    except (OSError,ValueError,KeyError,TypeError,subprocess.TimeoutExpired) as exc:
        print(json.dumps({'status':'refused_or_incomplete','error':str(exc),'recovery':'Preserve partial effects and exact receipt; reconcile before retry.'}),file=sys.stderr);return 2


if __name__=='__main__':raise SystemExit(main())
