#!/usr/bin/env bash
# Installs the Rive CLI and what it needs to run headless in a Parlance cloud session (Linux x86_64).
# Idempotent: run it as often as you like. Then, in every shell that uses the CLI:
#
#   source ~/.rive/env.sh
#
# Network: the installer and the CLI come from releases.rive.app (the parlance environment allows it);
# the GL libraries come from the Ubuntu archive (package managers allowed). No Rive login is needed or made:
# --verify, --screenshot, inspect, schema and docs all work signed out. Only --publish (writing a .riv)
# needs `rive login` (see design/rig/v3/RML-NOTES.md).
#
# Proven in Stage B on 2026-11-19..23 with rive 1.10.0 on Ubuntu 24.04 (noble).
set -euo pipefail

RIVE_HOME="${RIVE_HOME:-$HOME/.rive}"
GL="$RIVE_HOME/gl"                      # local GL libraries, when apt can't install them system-wide
ENV="$RIVE_HOME/env.sh"

# 1. The CLI: the Linux installer from https://rive.app/docs/cli/getting-started . It checks the tarball's
#    SHA-256 against the release manifest and installs to ~/.rive/bin/rive.
if [ ! -x "$RIVE_HOME/bin/rive" ]; then
  tmp="$(mktemp -d)"
  curl -fsSL https://releases.rive.app/cli/install.sh -o "$tmp/install.sh"
  bash "$tmp/install.sh"
  rm -rf "$tmp"
fi

# 2. GL: the binary links libEGL.so.1 and libGLESv2.so.2 even for --version, and --screenshot renders through
#    Mesa's EGL (llvmpipe, software). Try a normal apt install first.
have_egl() { ldconfig -p | grep -q 'libEGL_mesa.so.0' && ldconfig -p | grep -q 'libGLESv2.so.2'; }
if ! have_egl && [ ! -e "$GL/usr/lib/x86_64-linux-gnu/libEGL_mesa.so.0" ]; then
  export DEBIAN_FRONTEND=noninteractive
  if ! { apt-get update -qq || true; apt-get install -y -qq libegl1 libgles2 libx11-6; }; then
    # Fallback (needed in Stage B: the archive's noble-updates index failed with 503s, so apt could not match
    # libegl-mesa0 to the Mesa already installed). Unpack, without installing, glvnd's dispatchers and one
    # Mesa build (EGL + gallium + gbm, all the same build, since gallium's soname carries the build number)
    # into ~/.rive/gl. The pool keeps only the newest builds, so pick the newest one of the installed upstream.
    up="$(dpkg-query -W -f='${Version}' libgbm1 | sed 's/-.*//')"      # e.g. 25.2.8
    pool=http://archive.ubuntu.com/ubuntu/pool/main
    build="$(curl -fsS "$pool/m/mesa/" | grep -oE "libegl-mesa0_${up}-[^_\"<]*ubuntu0\.24\.04\.[0-9]+_amd64\.deb" \
      | sed -E 's/^libegl-mesa0_(.*)_amd64\.deb$/\1/' | sort -V | tail -1)"
    [ -n "$build" ] || { echo "setup-rive: no Mesa $up build for noble in the pool" >&2; exit 1; }
    d="$(mktemp -d)"
    for f in "l/libglvnd/libglvnd0_1.7.0-1build1_amd64.deb" "l/libglvnd/libegl1_1.7.0-1build1_amd64.deb" \
             "l/libglvnd/libgles2_1.7.0-1build1_amd64.deb" "m/mesa/libegl-mesa0_${build}_amd64.deb" \
             "m/mesa/mesa-libgallium_${build}_amd64.deb" "m/mesa/libgbm1_${build}_amd64.deb"; do
      curl -fsS --retry 4 -o "$d/$(basename "$f")" "$pool/$f"
      dpkg -x "$d/$(basename "$f")" "$GL"
    done
    rm -rf "$d"
  fi
fi

# 3. The environment the CLI runs in: PATH, the local GL libraries if used, software rendering with no display,
#    and no analytics.
{
  echo '# written by design/rig/v3/tools/setup-rive.sh'
  echo "export PATH=\"$RIVE_HOME/bin:\$PATH\""
  echo 'export RIVE_ANALYTICS=off LIBGL_ALWAYS_SOFTWARE=1 EGL_PLATFORM=surfaceless'
  if [ -e "$GL/usr/lib/x86_64-linux-gnu/libEGL_mesa.so.0" ]; then
    echo "export LD_LIBRARY_PATH=\"$GL/usr/lib/x86_64-linux-gnu\${LD_LIBRARY_PATH:+:\$LD_LIBRARY_PATH}\""
    echo "export __EGL_VENDOR_LIBRARY_DIRS=\"$GL/usr/share/glvnd/egl_vendor.d\""
    echo "export GBM_BACKENDS_PATH=\"$GL/usr/lib/x86_64-linux-gnu/gbm\""
  fi
} > "$ENV"

# 4. Check: version, doctor (a "Not logged in" warning is expected and fine).
# shellcheck disable=SC1090
source "$ENV"
rive --version
rive doctor || true
echo "Rive CLI ready. In each new shell: source $ENV"
