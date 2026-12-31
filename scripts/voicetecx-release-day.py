#!/usr/bin/env python3
"""Puts the real date where the 1.0.12 draft says [release day], then makes lib/voicetecx-legal.ts again.
  python3 scripts/voicetecx-release-day.py 2027-01-05
Used once, on the day; delete it in the same change."""
import datetime, pathlib, subprocess, sys
root = pathlib.Path(__file__).resolve().parent.parent
d = datetime.date.fromisoformat(sys.argv[1])
en, zh = f"{d.day} {d:%B} {d.year}", f"{d.year} 年 {d.month} 月 {d.day} 日"
files = [*sorted((root / "content/voicetecx-legal").glob("*.md")), root / "content/news/introducing-skytecx.json", root / "components/skytecx-whats-new.tsx"]
for f in files:
    lines = f.read_text(encoding="utf8").splitlines(keepends=True)
    lines = [x for x in lines if not x.lstrip().startswith("// Draft: the PM completes it")]
    f.write_text("".join(lines).replace("[release day]", en).replace("［發布日］", zh), encoding="utf8")
subprocess.run([sys.executable, str(root / "scripts/gen-voicetecx-legal.py"), str(root)], check=True)
left = subprocess.run(["git", "grep", "-nF", "-e", "[release day]", "-e", "［發布日］", "--", "content", "lib", "components"], cwd=root, capture_output=True, text=True).stdout
print(left or f"done: {en} / {zh}")
