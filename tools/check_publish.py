"""Refuse publishing files that share text with private course material or name the owner."""
import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
from pathlib import Path

PHRASE_LENGTH = 6
FORBIDDEN_EXTENSIONS = {".pdf", ".zip", ".tex", ".pkl", ".gz"}
PRIVATE_TEXT_EXTENSIONS = {".md", ".txt", ".tex"}


def phrases(text):
    words = re.findall(r"[a-z0-9]+", text.lower())
    return {" ".join(words[i:i + PHRASE_LENGTH]) for i in range(len(words) - PHRASE_LENGTH + 1)}


def find_leaks(published, private_texts, identifiers):
    private_phrases = set().union(*(phrases(text) for text in private_texts))
    problems = []
    for path, text in published.items():
        if Path(path).suffix.lower() in FORBIDDEN_EXTENSIONS:
            problems.append(f"{path}: forbidden file type")
            continue
        shared = phrases(text) & private_phrases
        if shared:
            problems.append(f"{path}: shares private phrases, e.g. {sorted(shared)[:3]}")
        lowered = text.lower()
        for identifier in identifiers:
            if identifier in lowered:
                problems.append(f"{path}: contains identifier '{identifier}'")
    return problems


def pdf_text(pdf, cache):
    digest = hashlib.sha256(pdf.read_bytes()).hexdigest()[:16]
    target = cache / f"{digest}.md"
    if not target.exists():
        cache.mkdir(parents=True, exist_ok=True)
        subprocess.run(["mineru", "parse", str(pdf), "--pages", "all", "--output", str(target), "--wait", "600"],
                       check=True, capture_output=True)
    return target.read_text(errors="ignore")


def notebook_markdown(path):
    # Code cells are skipped for the same reason .py files are: generic boilerplate matches any tool.
    cells = json.loads(path.read_text(errors="ignore")).get("cells", [])
    return "\n".join("".join(cell.get("source", [])) for cell in cells if cell.get("cell_type") == "markdown")


def private_file_texts(paths, cache):
    files = []
    for path in (p.resolve() for p in paths):
        files.extend(sorted(p for p in path.rglob("*") if p.is_file()) if path.is_dir() else [path])
    texts = []
    for file in files:
        if cache in file.parents:
            continue
        suffix = file.suffix.lower()
        if suffix == ".pdf":
            texts.append(pdf_text(file, cache))
        elif suffix == ".ipynb":
            texts.append(notebook_markdown(file))
        elif suffix in PRIVATE_TEXT_EXTENSIONS:
            texts.append(file.read_text(errors="ignore"))
    return texts


def published_files(staged):
    if staged:
        names = git("diff", "--cached", "--name-only", "--diff-filter=ACMR").split()
        return {name: git("show", f":{name}") for name in names}
    return {name: Path(name).read_text(errors="ignore") for name in git("ls-files").split()}


def git(*args):
    return subprocess.run(["git", *args], check=True, capture_output=True, text=True, errors="ignore").stdout


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--private", nargs="+", type=Path, required=True, help="private files or folders")
    parser.add_argument("--cache", type=Path, default=Path("course-src/dlvu/private/cache"))
    parser.add_argument("--staged", action="store_true", help="check staged files instead of tracked files")
    args = parser.parse_args()
    identifiers = [i.strip().lower() for i in os.environ.get("SIGNAL_RUN_IDENTIFIERS", "").split(",") if i.strip()]
    problems = find_leaks(published_files(args.staged), private_file_texts(args.private, args.cache.resolve()), identifiers)
    for problem in problems:
        print(problem, file=sys.stderr)
    print(f"check_publish: {len(problems)} problem(s)")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
