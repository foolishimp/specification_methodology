#!/bin/sh
# Installs STDO Builder from this release into the folder you name:
#
#   sh install.sh <folder>
#
# The program goes into <folder>/lib/stdo-builder/<release>, and the command
# stdo-builder into <folder>/bin. Nothing is written anywhere else, and
# nothing is fetched over the network. Installing the same release again
# replaces what that release installed there.
set -eu

if [ "$#" -ne 1 ] || [ -z "$1" ]; then
  echo "Name the folder to install into: sh install.sh <folder>" >&2
  exit 2
fi
if ! command -v node >/dev/null 2>&1; then
  echo "STDO Builder runs on Node.js 24 or later, and node is not on your PATH. Install Node.js, then run this again." >&2
  exit 3
fi
major=$(node -p 'process.versions.node.split(".")[0]')
if [ "$major" -lt 24 ]; then
  echo "STDO Builder runs on Node.js 24 or later; the node on your PATH is $(node --version). Install a later one, then run this again." >&2
  exit 3
fi

release=$(cd "$(dirname "$0")" && pwd -P)
name=$(basename "$release")
mkdir -p "$1"
place=$(cd "$1" && pwd -P)
case "$place" in
  *\'*) echo "The folder's path holds a quote mark ('), which the command cannot carry. Name another folder." >&2; exit 2 ;;
esac
lib="$place/lib/stdo-builder/$name"

rm -rf "$lib"
mkdir -p "$place/lib/stdo-builder" "$place/bin"
cp -R "$release/lib" "$lib"
cp "$release/INSTRUCTIONS.md" "$release/RELEASE.json" "$lib/"
{
  echo "#!/bin/sh"
  echo "# STDO Builder $name, installed by its install.sh."
  echo "exec node '$lib/src/programs/cli.js' \"\$@\""
} > "$place/bin/stdo-builder"
chmod 755 "$place/bin/stdo-builder"

echo "STDO Builder $name is installed in $place."
echo "The command is $place/bin/stdo-builder. To type stdo-builder alone, put its folder on your PATH:"
echo "  export PATH=\"$place/bin:\$PATH\""
echo "Next: set up a product, stdo-builder setup <folder> --name \"<a name for the product>\". The instructions are in $lib/INSTRUCTIONS.md."
