"""Convert a pinned checkout of the MIT-licensed community SAA study guide.

Usage: python3 scripts/import-saa-community.py /path/to/source-checkout
The checkout must be at d122a769a45d789e5daed54de959132b78184adb.
"""

from __future__ import annotations

import html
import json
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

REVISION = "d122a769a45d789e5daed54de959132b78184adb"
SOURCE_REPO = "https://github.com/ChathurangaVKD/AWS-Certified-Solutions-Architect-Associate-SAA-C03"
OUT = Path(__file__).resolve().parents[1] / "src/lib/certification/saa/community-questions.json"
FOLDERS = {
    "01-AWS-Fundamentals": (2, "cloud"),
    "02-IAM": (1, "iam"),
    "03-Compute": (3, "ec2"),
    "04-Storage": (3, "s3"),
    "05-Database": (3, "databases"),
    "06-Networking": (1, "vpc"),
    "07-Security": (1, "security"),
    "08-Application-Integration": (2, "messaging"),
    "09-Monitoring": (1, "observability"),
    "10-Migration": (3, "migration"),
    "11-Analytics": (3, "analytics"),
    "12-Architecture-Patterns": (2, "architecture"),
    "13-Cost-Optimization": (4, "cost"),
}


def plain(value: str) -> str:
    value = re.sub(r"<[^>]+>", " ", value)
    value = re.sub(r"\[([^]]+)\]\([^)]+\)", r"\1", value)
    value = re.sub(r"(?m)^\s*[-*]\s*", "", value)
    value = value.replace("**", "").replace("`", "")
    return re.sub(r"\s+", " ", html.unescape(value)).strip()


def markdown(value: str) -> str:
    """Retain authored Markdown instead of flattening educational structure.

    GitHub's answer disclosure tags are presentation wrappers, not lesson text.
    Remove those wrappers while keeping paragraphs, indentation, fenced code,
    links, emphasis, and tables intact. The app renders Markdown without raw HTML.
    """
    value = value.replace("\r\n", "\n").replace("\r", "\n")
    # Work outside fenced code so examples containing markup are not rewritten.
    parts = re.split(r"(?ms)(^```[^\n]*\n.*?^```[^\n]*$|^~~~[^\n]*\n.*?^~~~[^\n]*$)", value)
    for index in range(0, len(parts), 2):
        text = re.sub(r"<summary\b[^>]*>.*?</summary\s*>", "", parts[index], flags=re.I | re.S)
        text = re.sub(r"</?details\b[^>]*>", "", text, flags=re.I)
        text = re.sub(r"<br\s*/?>", "\n", text, flags=re.I)
        parts[index] = text
    return "".join(parts).strip()


def main() -> None:
    root = Path(sys.argv[1]).resolve()
    revision = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip()
    if revision != REVISION:
        raise SystemExit(f"Expected source revision {REVISION}; got {revision}")
    questions = []
    skipped = []
    for folder, (domain, lesson) in FOLDERS.items():
        path = root / folder / "PRACTICE-QUESTIONS.md"
        blocks = re.split(r"(?m)^### Question\s+\d+\s*$", path.read_text(encoding="utf-8"))[1:]
        for number, block in enumerate(blocks, 1):
            front = block.split("<details>", 1)[0]
            options = re.findall(r"(?m)^([A-G])\.\s+(.+?)\s*$", front)
            answer = re.search(r"\*\*Answer:\s*([A-G,\s]+)\*\*", block)
            explanation = re.search(r"\*\*Explanation:\*\*(.*?)(?:\*\*References:|</details>)", block, re.S)
            prompt = plain(re.split(r"(?m)^A\.\s+", front, maxsplit=1)[0])
            if not answer or not explanation or len(options) < 4 or "```" in front:
                skipped.append(f"{folder} question {number}: unsupported or incomplete formatting")
                continue
            labels = [label for label, _ in options]
            chosen = re.findall(r"[A-G]", answer.group(1))
            if not chosen or any(label not in labels for label in chosen):
                skipped.append(f"{folder} question {number}: invalid answer key")
                continue
            choices = [plain(text) for _, text in options]
            detail = markdown(explanation.group(1))
            if not prompt or len(detail) < 30 or len(set(choices)) != len(choices):
                skipped.append(f"{folder} question {number}: empty or duplicate content")
                continue
            questions.append({
                "id": f"saa-guide-{folder[:2]}-{number:03}",
                "domain": domain,
                "prompt": prompt,
                "options": choices,
                "correct": [labels.index(label) for label in chosen],
                "explanation": detail,
                "lesson": lesson,
                "kind": "single" if len(chosen) == 1 else "multiple",
                "source": "saa-community-guide",
                "sourceId": f"{folder}/PRACTICE-QUESTIONS.md#question-{number}",
                "sourceUrl": f"{SOURCE_REPO}/blob/{REVISION}/{folder}/PRACTICE-QUESTIONS.md#question-{number}",
                "difficulty": "community",
                "shuffleOptions": True,
            })
    OUT.write_text(json.dumps(questions, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(questions)} questions to {OUT}")
    print("Domains:", dict(sorted(Counter(item["domain"] for item in questions).items())))
    for reason in skipped:
        print("Skipped:", reason)


if __name__ == "__main__":
    main()
