#!/bin/sh
# Starts the dubbing studio. The first time, it also installs what it needs into the .venv folder.
set -e
cd "$(dirname "$0")"
[ -x .venv/bin/python ] || { echo "Preparing for the first time, this takes a minute..."; python3 -m venv .venv; }
.venv/bin/python -m pip install -q --disable-pip-version-check -r voice/requirements.txt
exec .venv/bin/python voice/bridge.py "$@"
