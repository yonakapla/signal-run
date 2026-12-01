"""Match every question to the lecture slide that best covers it and write the slide map."""
import argparse
import hashlib
import json
import math
import re
import subprocess
import sys
import urllib.request
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path

STOPWORDS = set("""a an and are as at be by can do does each for from has have how if in into is it its of on one or
that the their then there these this to two was what when where which while who why will with without you your
than more most same only also must should would could used uses using use""".split())


class SlideSections(HTMLParser):
    def __init__(self):
        super().__init__()
        self.slides, self.current = [], None

    def handle_starttag(self, tag, attrs):
        match = re.fullmatch(r"slide-(\d+)", dict(attrs).get("id") or "")
        if tag == "section" and match:
            self.current = [int(match[1]), []]
            self.slides.append(self.current)

    def handle_data(self, data):
        if self.current:
            self.current[1].append(data)


def slides_from_html(html):
    parser = SlideSections()
    parser.feed(html)
    return [(number, " ".join(parts).replace("link here", " ")) for number, parts in parser.slides]


def slides_from_parsed_pdf(markdown):
    pages = re.split(r"<!-- page (\d+) of \d+ -->", markdown)
    return [(int(pages[i]), pages[i + 1]) for i in range(1, len(pages) - 1, 2)]


def tokens(text):
    return [w for w in re.findall(r"[a-z][a-z0-9]+", text.lower()) if w not in STOPWORDS]


def top_slides(question_text, slides, count):
    slide_words = [set(tokens(text)) for _, text in slides]
    document_frequency = Counter(w for words in slide_words for w in words)
    weight = {w: math.log((1 + len(slides)) / (1 + document_frequency[w])) + 1 for w in document_frequency}
    asked = set(tokens(question_text)) & set(weight)
    total = sum(weight[w] for w in asked) or 1
    scored = [(number, sum(weight[w] for w in asked & words) / total) for (number, _), words in zip(slides, slide_words)]
    return sorted(scored, key=lambda pair: -pair[1])[:count]


def best_slide(question_text, slides):
    return top_slides(question_text, slides, 1)[0]


def anchor(kind, number):
    return f"#slide-{number:03d}" if kind == "html" else f"#page={number}"


def build_map(questions, sources, overrides, threshold):
    slide_map = {}
    for question in questions:
        kind, slides = sources[question["source"]]
        number, score = best_slide(question["text"], slides)
        if score >= threshold:
            slide_map[question["id"]] = anchor(kind, number)
    slide_map.update(overrides)
    return slide_map


def fetch(url):
    with urllib.request.urlopen(url, timeout=60) as response:
        return response.read()


def load_source(url, cache):
    if not url.endswith(".pdf"):
        slides = slides_from_html(fetch(url).decode("utf-8", "ignore"))
        if not slides:
            sys.exit(f"match_slides: {url} has no slide anchors")
        return "html", slides
    cache.mkdir(parents=True, exist_ok=True)
    name = hashlib.sha256(url.encode()).hexdigest()[:12]
    pdf, parsed = cache / f"{name}.pdf", cache / f"{name}.md"
    if not pdf.exists():
        pdf.write_bytes(fetch(url))
    if not parsed.exists():
        subprocess.run(["mineru", "parse", str(pdf), "--pages", "all", "--output", str(parsed), "--wait", "900"],
                       check=True, capture_output=True)
    return "pdf", slides_from_parsed_pdf(parsed.read_text(errors="ignore"))


def write_candidates(questions, sources, path):
    entries = []
    for question in questions:
        kind, slides = sources[question["source"]]
        text_of = dict(slides)
        entries.append({"id": question["id"], "source": question["source"], "question": question["text"],
                        "candidates": [{"anchor": anchor(kind, n), "score": round(score, 2), "text": " ".join(text_of[n].split())[:700]}
                                       for n, score in top_slides(question["text"], slides, 6)]})
    path.write_text(json.dumps(entries, indent=1, ensure_ascii=False))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bank-dump", type=Path, required=True)
    parser.add_argument("--out-json", type=Path, required=True)
    parser.add_argument("--out-js", type=Path, required=True)
    parser.add_argument("--overrides", type=Path, required=True)
    parser.add_argument("--cache", type=Path, required=True)
    parser.add_argument("--threshold", type=float, default=0.35)
    parser.add_argument("--candidates", type=Path, help="also write the top slides per question for manual picking")
    args = parser.parse_args()
    bank = json.loads(args.bank_dump.read_text())
    questions = [{"id": q["id"], "source": q["source"].split("#")[0],
                  "text": " ".join([q["skill"], q["prompt"], q["answer"], q["explanation"]])} for q in bank]
    sources = {url: load_source(url, args.cache) for url in sorted({q["source"] for q in questions})}
    overrides = json.loads(args.overrides.read_text())
    slide_map = build_map(questions, sources, overrides, args.threshold)
    for question in questions:
        if question["id"] not in slide_map:
            kind, slides = sources[question["source"]]
            number, score = best_slide(question["text"], slides)
            print(f"unmatched {question['id']} best {anchor(kind, number)} score {score:.2f} {question['source']}")
    if args.candidates:
        write_candidates(questions, sources, args.candidates)
    ordered = dict(sorted(slide_map.items()))
    args.out_json.write_text(json.dumps(ordered, indent=1) + "\n")
    args.out_js.write_text("globalThis.slideMap = " + json.dumps(ordered, indent=1) + ";\n")
    print(f"match_slides: {len(ordered)} of {len(questions)} questions linked to a slide")


if __name__ == "__main__":
    main()
