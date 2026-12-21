"""Check public files. Optionally compare them to the private reference corpus."""
import argparse
import re
import subprocess
from pathlib import Path
from build_index import ROOT

BLOCKED = re.compile(
    r'(?:podbean|acast)\.com\b|[<]audio\b|new\s+Audio\s*\(|\.(?:mp3|m4a|ogg|wav|aac|flac)\b'
    r'|data[:]audio/|"(?:audio|transcript|segments|enclosure)"\s*:|(?:\[\d\d:\d\d:\d\d\].*?\n){3}',
    re.I,
)
BAD_FILE = re.compile(r'(?:transcript|segments\.json|public-feed|\.srt$|\.vtt$|\.mp3$|\.m4a$|\.wav$|\.ogg$|\.flac$|\.aac$|\.xml$|رونوشت)', re.I)


def letters(text):
    return re.sub(r"[^آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیء]", "",
                  text.translate(str.maketrans("يكةأإؤئ", "یکهااوی")))


def check(corpus=None):
    names = subprocess.check_output(["git", "ls-files", "-z", "--cached", "--others",
                                     "--exclude-standard"], cwd=ROOT).decode().split("\0")
    texts = {}
    for name in names:
        path = ROOT / name
        if not path.is_file() or name == ".gitignore":
            continue
        if BAD_FILE.search(name):
            raise ValueError(f"Forbidden file: {name}")
        if path.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp", ".woff2", ".ico"}:
            if path.read_bytes()[:4] not in (b"RIFF", b"wOF2", b"\x89PNG", b"\x00\x00\x01\x00") and not path.read_bytes().startswith(b"\xff\xd8"):
                raise ValueError(name)
            continue
        text = path.read_text("utf8")
        if BLOCKED.search(text) and path.resolve() != Path(__file__).resolve():
            raise ValueError(f"Possible media or transcript in {name}")
        if path.suffix in {".js", ".html", ".md", ".txt", ".json"}:
            texts[name] = letters(text)
    if corpus:
        files = sorted(corpus.glob("ep-*/transcript.txt"))
        if len(files) < 36:
            raise ValueError("Reference corpus incomplete")
        # A match is a review flag, not a legal threshold.
        size = 40
        windows = {s[i:i+size]: name for name, s in texts.items() for i in range(len(s)-size+1)}
        for path in files:
            s = letters(path.read_text("utf8"))
            for i in range(len(s)-size+1):
                name = windows.get(s[i:i+size])
                if name:
                    raise ValueError(f"Review overlap in {name} with {path.parent.name}")
        print("Checked", len(files), "private transcripts")
    print("Publication checks passed")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--corpus", type=Path)
    check(parser.parse_args().corpus)
