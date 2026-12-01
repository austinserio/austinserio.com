#!/usr/bin/env python3
"""Rebuild this public repo from the private portfolio repo, leaving the Glass UI out.

Usage (from this repo's root):
    python3 scripts/sync-from-private.py ~/Downloads/portfolio-handoff

What it does:
  1. Copies every tracked file from the private repo, except the paths in EXCLUDE.
  2. Never overwrites the files in KEEP_PUBLIC (this repo's own stubs, README, CI).
  3. Swaps the `glass` CSS utility in app/globals.css for a plain blur.
Review `git diff` before committing.
"""
import re
import shutil
import subprocess
import sys
from fnmatch import fnmatch
from pathlib import Path

# Proprietary Glass UI and internal working files: never published.
EXCLUDE = [
    "public/glass-gallery/*",          # web export of the ShockTalk app
    "public/prototype-2020/*",         # 2020 InVision prototype export
    "data/glass.ts",                   # Glass UI recipes
    "public/videos/glass-ocean-*",     # backgrounds for the live specimens
    "public/screens/glass-avatar-*",
    "tools/import_glass_gallery.sh",
    "design/case-studies/glass-ui/*",
    "design/case-studies/PROMPT.md",
    "design/case-studies/PLAYBOOK.md",
    "design/case-studies/ASSETS-NEEDED.md",
    "design/case-studies/*.draft.ts",
    "HANDOFF.md",
    "Claude outputs/*",
    ".claude/*",
    ".github/workflows/pages.yml",     # deploys run from the private repo only
    "wrangler.toml",
]

# Files that belong to this public repo and must survive a sync.
KEEP_PUBLIC = [
    "README.md",
    "components/case/GlassSpecimen.tsx",
    ".github/workflows/ci.yml",
    "scripts/sync-from-private.py",
    "LICENSE",
    ".gitattributes",  # keeps GitHub from labeling the repo HTML because of design boards
]

PLAIN_GLASS = """@utility glass {
  /* Placeholder: the real Glass UI material is proprietary. */
  background: rgba(6, 8, 20, 0.7);
  backdrop-filter: blur(16px);
}"""


def matches(path: str, patterns: list[str]) -> bool:
    return any(fnmatch(path, p) for p in patterns)


def replace_glass_utility(css: str) -> str:
    start = css.find("@utility glass {")
    if start == -1:
        return css
    depth, i = 0, start
    while i < len(css):
        if css[i] == "{":
            depth += 1
        elif css[i] == "}":
            depth -= 1
            if depth == 0:
                return css[:start] + PLAIN_GLASS + css[i + 1 :]
        i += 1
    raise SystemExit("Couldn't find the end of the glass utility in app/globals.css")


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    src = Path(sys.argv[1]).expanduser().resolve()
    dst = Path(__file__).resolve().parent.parent
    files = subprocess.run(["git", "-C", str(src), "ls-files"], capture_output=True, text=True, check=True).stdout.splitlines()

    # Remove files previously synced that are gone or now excluded.
    public_files = subprocess.run(["git", "-C", str(dst), "ls-files"], capture_output=True, text=True, check=True).stdout.splitlines()
    wanted = {f for f in files if not matches(f, EXCLUDE)}
    for f in public_files:
        if f not in wanted and not matches(f, KEEP_PUBLIC) and (dst / f).exists():
            (dst / f).unlink()

    copied = 0
    for f in sorted(wanted):
        if matches(f, KEEP_PUBLIC):
            continue
        target = dst / f
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src / f, target)
        copied += 1

    # The glass gallery and 2020 prototype aren't in this repo: point their buttons at the live site.
    cs = dst / "data/caseStudies.ts"
    cs.write_text(re.sub(r'href: "/(glass-gallery|prototype-2020)/', r'href: "https://austinserio.com/\1/', cs.read_text()))

    css = dst / "app/globals.css"
    css.write_text(replace_glass_utility(css.read_text()))

    leaks = [f for f in wanted if re.search(r"glass-gallery|data/glass\.ts", f)]
    if leaks:
        raise SystemExit(f"Refusing: excluded Glass files slipped through: {leaks}")
    print(f"Synced {copied} files from {src}. Review with `git diff` before committing.")


if __name__ == "__main__":
    main()
