"""Builds timeline.json and captions.json from an edit.json + its Whisper transcript.

Usage: python3 scripts/build_data.py [path/to/edit.json]   (default: scripts/edit.json, "video 1")
An edit.json may set "transcript", "data_dir", "clips_prefix" and "transcript_txt" (repo-relative);
each A-roll clip may set "tx" (which transcript entry it uses) when two clips share one source take.

Word timestamps from Whisper are relative to each raw clip; they are corrected,
shifted by the trim point and laid onto the final edit timeline.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EDIT_PATH = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else f"{ROOT}/scripts/edit.json"
edit = json.load(open(EDIT_PATH))
raw = json.load(open(os.path.join(ROOT, edit.get("transcript", "scripts/transcript.raw.json"))))
DATA_DIR = os.path.join(ROOT, edit.get("data_dir", "src/data"))
CLIPS_PREFIX = edit.get("clips_prefix", "clips/")
TXT = os.path.join(ROOT, edit.get("transcript_txt", "transcript.txt"))
FPS = edit["fps"]

# Words rendered in the accent colour in captions
KEYWORDS = {"three", "3", "numbers", "hdb", "equity", "condo", "cpf", "refund", "monthly",
            "buffer", "exit", "worthwhile", "upgrade", "upgrading", "harder", "home", "properties",
            "first", "second", "third", "comfortable", "growth", "job", "usable"} | set(edit.get("keywords", []))

timeline, words_out = [], []
t = 0
for clip in edit["aroll"]:
    cid = str(clip.get("tx", clip["id"]))
    cuts = [c for c in clip.get("cuts", [])]
    removed = sum(b - a for a, b in cuts)

    def to_clip(t):  # source time -> time inside the trimmed clip (with internal cuts removed)
        t = min(max(t, clip["in"]), clip["out"])
        for a, b in cuts:
            if t >= b:
                t -= b - a
            elif t > a:
                t = a
        return t - clip["in"]

    dur_f = round((clip["out"] - clip["in"] - removed) * FPS)
    start_f = t
    timeline.append({"id": clip["id"], "src": f"{CLIPS_PREFIX}a{clip['id']}.mp4", "from": start_f,
                     "dur": dur_f, "zoom": clip["zoom"], "voiceover": clip.get("voiceover", False)})
    words = [dict(w) for w in raw[cid]["words"]]
    for w, (ws, we) in zip(words, edit.get("word_times", {}).get(cid, [])):
        w["s"], w["e"] = ws, we
    corr = edit.get("corrections", {}).get(cid, {})
    fixed = []
    for i, w in enumerate(words):
        txt = corr.get(str(i), w["w"])
        if txt == "":
            fixed[-1]["e"] = w["e"]
            continue
        parts = txt.split()
        span = (w["e"] - w["s"]) / len(parts)
        for k, p in enumerate(parts):
            fixed.append({"w": p, "s": w["s"] + k * span, "e": w["s"] + (k + 1) * span})
    fixed = [w for w in fixed if w["e"] > clip["in"] + 0.02 and w["s"] < clip["out"] - 0.02]  # words in this trim only
    for i, w in enumerate(fixed):
        s = to_clip(w["s"])
        e = to_clip(w["e"])
        bare = re.sub(r"[^a-z0-9]", "", w["w"].lower())
        words_out.append({"clip": clip["id"], "i": i, "text": w["w"],
                          "start": round(start_f + s * FPS), "end": max(round(start_f + e * FPS), round(start_f + s * FPS) + 3),
                          "key": bare in KEYWORDS})
    t += dur_f

# B-roll laid over the voiceover clip
vo = next((c for c in timeline if c["voiceover"]), {"from": 0})
bt, broll = vo["from"], []
for b in edit.get("broll", []):
    d = round(b["dur"] * FPS)
    d = min(d, vo["from"] + vo["dur"] - bt)
    broll.append({"src": f"{CLIPS_PREFIX}{b['id']}.mp4", "from": bt, "dur": d})
    bt += d

# Group words into short caption pages (max 3 words, break on punctuation / clip change)
pages, cur = [], []
for w in words_out:
    if cur and (len(cur) == 3 or cur[-1]["clip"] != w["clip"] or re.search(r"[.,?!]$", cur[-1]["text"])
                or sum(len(x["text"]) for x in cur) + len(w["text"]) > 18):
        pages.append(cur); cur = []
    cur.append(w)
pages.append(cur)
cap_pages = []
for k, p in enumerate(pages):
    nxt = pages[k + 1][0]["start"] if k + 1 < len(pages) else p[-1]["end"] + 10
    end = min(nxt, p[-1]["end"] + 12)
    cap_pages.append({"start": p[0]["start"], "end": end, "words": p})

os.makedirs(DATA_DIR, exist_ok=True)
json.dump({"fps": FPS, "total": t, "aroll": timeline, "broll": broll}, open(f"{DATA_DIR}/timeline.json", "w"), indent=1)
json.dump({"words": words_out, "pages": cap_pages}, open(f"{DATA_DIR}/captions.json", "w"), indent=1)
open(TXT, "w").write(
    "\n".join(" ".join(w["text"] for w in words_out if w["clip"] == c["id"]) for c in timeline) + "\n")
print("total frames", t, "=", t / FPS, "s;", len(cap_pages), "caption pages")
