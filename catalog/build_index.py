"""Build the public podcast index from editorial records and local transcripts."""
import argparse
import json
import re
import unicodedata
from pathlib import Path
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
TRANSLATE = str.maketrans("يىكأإة۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "ییکااه01234567890123456789")
SEGMENT = re.compile(r"^\[(\d\d:\d\d:\d\d)\]\s+(.+)$", re.MULTILINE)


def normalized(text):
    text = unicodedata.normalize("NFKC", text).translate(TRANSLATE)
    text = re.sub(r"[\u064b-\u065f\u0640]", "", text)
    return re.sub(r"[^\w]+", "", text)


def fields(path, size):
    for line_number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if line.startswith("@"):
            yield int(line[1:])
        elif line.strip():
            values = line.split("|")
            if len(values) != size or not all(values):
                raise ValueError(f"{path}:{line_number}: expected {size} populated fields")
            yield values


def seconds(timestamp):
    hour, minute, second = map(int, timestamp.split(":"))
    return hour * 3600 + minute * 60 + second


def oral_sources(path):
    sources = {}
    if path is None:
        return sources
    for line in path.read_text(encoding="utf-8").splitlines():
        if not line.startswith("| ["):
            continue
        columns = [column.strip() for column in line.split("|")]
        episode = re.search(r"/ep-(\d{3})/transcript\.md", columns[1])
        time = re.search(r"\d\d:\d\d:\d\d", columns[2])
        if episode and time:
            title = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", columns[3])
            public_urls = re.findall(r"\[([^\]]+)\]\((https://[^ )]+)\)", columns[4])
            sources.setdefault(int(episode[1]), []).append(
                dict(title=title, time=time[0], links=[dict(label=label, url=url) for label, url in public_urls])
            )
    return sources


def make_index(transcript_dir, feed_path, source_path):
    items = list(reversed(ElementTree.parse(feed_path).findall("channel/item")))
    episodes = []
    windows = {}
    sources = oral_sources(source_path)
    for number, item in enumerate(items, 1):
        text = (transcript_dir / f"ep-{number:03d}" / "transcript.md").read_text(encoding="utf-8")
        rows = [(time, normalized(spoken)) for time, spoken in SEGMENT.findall(text)]
        if not rows:
            raise ValueError(f"No timed segments in episode file {number}")
        windows[number] = [(time, spoken, spoken + rows[i + 1][1] if i + 1 < len(rows) else spoken)
                           for i, (time, spoken) in enumerate(rows) if seconds(time) >= 125]
        enclosure = item.find("enclosure")
        audio = enclosure.get("url", "") if enclosure is not None else ""
        episodes.append(dict(number=number, title=item.findtext("title"), url=item.findtext("link"),
                             audio=audio if audio.startswith("https://") else "",
                             duration=rows[-1][0], segments=len(rows), sources=sources.get(number, [])))

    def matches(number, terms, limit=3, spacing=240):
        terms = sorted({normalized(term) for term in terms if len(normalized(term)) >= 3},
                       key=len, reverse=True)
        results = []
        last = -spacing
        for time, spoken, adjacent in windows[number]:
            stamp = seconds(time)
            if stamp - last < spacing:
                continue
            if any(term in spoken or (term in adjacent and term not in adjacent[len(spoken):]) for term in terms):
                results.append(time)
                last = stamp
                if len(results) >= limit:
                    break
        return results

    people = []
    for name, group, description, aliases, relevant in fields(ROOT / "catalog/people.txt", 5):
        focus = list(map(int, relevant.split(",")))
        terms = [term.strip() for term in aliases.split("،") if term.strip()]
        provenance = []
        # Narrow ambiguous titles to the editor-selected episodes.
        for number in dict.fromkeys(focus):
            stamps = matches(number, terms)
            provenance.append(dict(episode=number, times=stamps))
        people.append(dict(id=f"person-{len(people) + 1}", name=name, group=group,
                           description=description, aliases=terms, refs=provenance))

    records = []
    episode = None
    local_number = 0
    for row in fields(ROOT / "catalog/records.txt", 5):
        if isinstance(row, int):
            episode, local_number = row, 0
            continue
        local_number += 1
        title, period, kind, anchor, description = row
        exact_time = re.fullmatch(r"\d\d:\d\d:\d\d", anchor)
        times = [anchor] if exact_time else matches(episode, anchor.split("،"), limit=1)
        content = normalized(title + " " + description)
        related = [person["id"] for person in people
                   if any(ref["episode"] == episode for ref in person["refs"])
                   and any(normalized(name) in content for name in [person["name"], *person["aliases"]]
                           if len(normalized(name)) >= 5)]
        records.append(dict(id=f"ep-{episode:02d}-{local_number:02d}", episode=episode,
                            title=title, period=period, kind=kind, description=description,
                            times=times, people=related))

    assert {record["episode"] for record in records} == set(windows), "Episode coverage mismatch"
    assert len({person["name"] for person in people}) == len(people), "Duplicate person"
    assert all(episode["url"].startswith("https://") for episode in episodes)
    return dict(episodes=episodes, records=records, people=people)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("transcripts", type=Path)
    parser.add_argument("feed", type=Path)
    parser.add_argument("--references", type=Path)
    args = parser.parse_args()
    index = make_index(args.transcripts, args.feed, args.references)
    public = ROOT / "docs" / "podcast-index.js"
    public.write_text("const podcastIndex = " + json.dumps(index, ensure_ascii=False, separators=(",", ":")) + ";\n",
                      encoding="utf-8")
    print(f"{len(index['episodes'])} episode files, {len(index['records'])} records, "
          f"{len(index['people'])} people, {sum(bool(r['times']) for r in index['records'])} record timestamps")


if __name__ == "__main__":
    main()
