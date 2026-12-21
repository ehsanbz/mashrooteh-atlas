"""Build the public historical index from curated text and citation metadata."""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CAT = ROOT / "catalog"
DOCS = ROOT / "docs"
BASE = "https://majera.xyz/podcasts/mashruteh/episodes/"


def rows(name, width):
    seen = set()
    for i, line in enumerate((CAT / name).read_text("utf8").splitlines(), 1):
        if not line.strip():
            continue
        row = line.split("|")
        if len(row) != width or not row[0] or row[0] in seen:
            raise ValueError(f"{name}:{i} invalid or duplicate row")
        seen.add(row[0])
        yield row


def check_times(times):
    if not isinstance(times, list) or any(not re.fullmatch(r"\d\d:[0-5]\d:[0-5]\d", t) for t in times):
        raise ValueError("Invalid citation time")
    return times


def build():
    raw = (DOCS / "episodes.js").read_text("utf8")
    items = json.loads(raw.removeprefix("const podcastEpisodes = ").strip().removesuffix(";"))
    episodes = []
    for i, item in enumerate(items, 1):
        slug = i if i < 13 else "special" if i == 13 else i - 1
        if set(item) != {"title", "url", "date"} or item["url"] != f"{BASE}{slug}/":
            raise ValueError(f"Invalid official page for file {i}")
        episodes.append(dict(number=i, title=item["title"], url=item["url"]))

    locations = json.loads((CAT / "locations.json").read_text("utf8"))
    numbers = set(range(1, len(episodes) + 1))
    people = []
    for i, (name, group, description, aliases, relevant) in enumerate(rows("people.txt", 5), 1):
        key = f"person-{i}"
        refs = locations.pop(key)
        if set(map(int, relevant.split(","))) != {ref["episode"] for ref in refs}:
            raise ValueError(key)
        for ref in refs:
            if set(ref) != {"episode", "times"} or ref["episode"] not in numbers:
                raise ValueError(key)
            check_times(ref["times"])
        people.append(dict(id=key, name=name, group=group, description=description,
                           aliases=[s.strip() for s in aliases.split("،") if s.strip()], refs=refs))

    sources = {key: dict(title=title, locator=loc, url="" if url == "-" else url)
               for key, title, loc, url in rows("sources-review.txt", 4)}
    links = dict(rows("record-source-links.txt", 2))
    notes = dict(rows("historical-notes.txt", 2))
    comparisons = {key: dict(times=check_times(times.split(",")), text=text)
                   for key, times, text in rows("record-comparisons.txt", 3)}
    records = []
    person_ids = {p["id"] for p in people}
    for key, title, period, kind, description in rows("records.txt", 5):
        number = int(key.split("-")[1])
        loc = locations.pop(key)
        if set(loc) != {"times", "people"} or not check_times(loc["times"]) or set(loc["people"]) - person_ids:
            raise ValueError(key)
        record = dict(id=key, episode=number, title=title, period=period, kind=kind,
                      description=description, **loc)
        if key in links:
            record["references"] = [sources[k] for k in links.pop(key).split(",")]
            if key in notes:
                record["account"] = notes.pop(key)
            if key in comparisons:
                record["comparison"] = comparisons.pop(key)
        elif description:
            raise ValueError(f"{key} needs an independent source")
        records.append(record)
    if locations or links or notes or comparisons or {r["episode"] for r in records} != numbers:
        raise ValueError("Unmatched citations or missing episodes")
    return dict(episodes=episodes, records=records, people=people)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    index = build()
    output = "const podcastIndex = " + json.dumps(index, ensure_ascii=False, separators=(",", ":")) + ";\n"
    target = DOCS / "podcast-index.js"
    if args.check:
        if target.read_text("utf8") != output:
            raise SystemExit("Rebuild the public index")
    else:
        target.write_text(output, encoding="utf8", newline="\n")
    print({name: len(items) for name, items in index.items()})
