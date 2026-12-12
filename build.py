import html, json, os
e = html.escape
D = os.path.dirname(os.path.abspath(__file__))

# Edit these. Leave instagram or booking empty ("") to hide it on the site.
SITE = {
    "name": "Abdullah",
    "role": "AI video editor & filmmaker",
    "email": "abdullahfida645@gmail.com",
    "whatsapp": "+92 307 4972166",
    "instagram": "",
    "booking": "",
}

# The three big cards in the first video section, left to right
FEATURED = [
    ("ugc", "UGC ad", "ugc6", "Prentiss Services", "1b0F6Srcmoi70NJP5YGTbk0rJqS_yGVrl"),
    ("prod", "3D product launch", "d3d1", "Card Box Reveal", "1rJmZgo9IVyzcRc1JRPmGPsnDZLq7iHRm"),
    ("food", "Food edit", "food4", "Fire Chicken", "1Nk3K0C9B8kyN6kUk3Ejjczks29BUUpvL"),
]
WORK = [
    ("event", "Event film", "wed1", "The Gold Night", "1ZEKVx2QPe2EW1SB-Lrsnh1gSivHqoS4F"),
    ("sport", "Sports edit", "sport1", "5v2 Rondo", "1XWLpLTINI446x1Gc7_hiO-1yirS7u9kw"),
    ("sport", "Viral clip", "clip1", "Speed vs Bolt", "1fkOMp6HlYjwBBLaqYcLXNYCPJbc_17AY"),
    ("ugc", "UGC ad", "ugc4", "Street Interview", "1QmWD4DI38_s8iMABhe5yQTuMUzu2KdFp"),
    ("cine", "Cinematic AI", "gta1", "Vice Heist", "1nktR7i-IB6-YsfNhQiKFW7EWtBqNgei-"),
    ("story", "Animated short", "st1", "The Proposal", "169y5rsYbHK6vcF1ddHExMtsiGVby69Hs"),
    ("ugc", "UGC ad", "ugc1", "Creator App Demo", "1qMG9PP6dsIjxVYsqy50yjTFV0cGDwwtY"),
    ("food", "Food & beverage", "food1", "Caprese Croissant", "1g6aYIA-9fxZkRavl9TNpTHOPcfCLTBTH"),
    ("prod", "SaaS launch", "saas2", "CardLedger Launch", "1iRmDT5CPUttWXfeIYoAKJ1Xe5mCdOhOB"),
    ("cine", "Cinematic AI", "gta4", "The Chase", "16R3uvjYXBebFuyndDp8oXgKMtyVH9W3z"),
    ("food", "Food & beverage", "prev1", "Let's Roll", "1oU4yBrwXb7VgU3CIoIBfydkzrMQroU-n"),
    ("cine", "Cinematic AI", "gta2", "The Yacht Job", "1OOAzTXI6GvhsnBRk2bBTgzEbyIEWOMtU"),
    ("ugc", "UGC ad", "ugc8", "Peptide Product Page", "1GARq4A8KReVBNdfQc_bLYZ-x5SfNYCX0"),
    ("food", "Food & beverage", "food3", "Freshly Juiced", "13epo37xG_j9npBmPZytQDIl1j7r96Z6A"),
    ("story", "Animated short", "st3", "The Street Cart", "1ThOb3KDjZ3hMHPiQ1kkxKS2xjtKlbR7x"),
]
WIDE = {"wed1"}  # 16:9 videos, opened in a wide player
STRIP = ["gta1", "ugc4", "food3", "d3d1", "st1", "gta4", "ugc6", "food1", "prev1", "st3", "ugc1", "food4", "saas2", "ugc8", "gta2"]
FILTERS = [("all", "All"), ("ugc", "UGC ads"), ("prod", "Product & SaaS"), ("food", "Food"), ("cine", "Cinematic AI"), ("story", "Animation"), ("sport", "Sports & clips"), ("event", "Events")]
SERVICES = [
    ("UGC ads", "AI creators who talk, demo and react like real customers. Strong first-second hooks, burned-in captions, cut for Meta and TikTok."),
    ("Cinematic AI", "Story-led sequences with real camera language. Brand films that play like a trailer."),
    ("Product & SaaS launches", "3D product reveals, app demos and launch edits that make a release feel like an event."),
    ("Food & beverage", "Macro shots, pours and sizzle, cut tight to music for menus, launches and delivery apps."),
    ("Animated shorts", "Character-driven stories built for retention and shares."),
    ("Long-form", "Weddings, events and YouTube edits with grading, sound design and pacing that holds."),
]
STEPS = [
    ("Brief", "Product, audience, platform. I reply with hooks and angles within a day."),
    ("Script & look", "Script, shot list and visual style signed off before anything is generated."),
    ("Make", "AI footage, voice, music, captions and motion graphics, edited for retention."),
    ("Deliver", "9:16, 1:1 and 16:9 exports, plus hook variations to test."),
]


def pic(p, sizes, lazy=True):
    # 720 / 1080 / 4K stills: the browser picks by screen size, hovering or opening a card loads the 4K file
    return (f'<img src="posters/{p}-720.jpg" srcset="posters/{p}-720.jpg 720w, posters/{p}-1080.jpg 1080w, posters/{p}-4k.jpg 2160w" sizes="{sizes}" '
            f'data-hi="posters/{p}-4k.jpg" width="1080" height="1920" alt=""{' loading="lazy"' if lazy else ""} decoding="async">')

CARD = "(max-width:640px) 50vw, (max-width:1000px) 34vw, 420px"

def card(cat, tag, p, t, i, cls="w"):
    return (f'<li class="{cls}" data-c="{cat}"><button class="v" data-id="{i}" data-t="{e(t)}"{' data-wide="1"' if p in WIDE else ""} aria-label="Play {e(t)}">'
            f'<span class="m">{pic(p, CARD)}<span class="pl">Play</span></span>'
            f'<span class="cap"><span>{e(t)}</span><span class="mu">{e(tag)}</span></span></button></li>')

def contacts():
    ext = 'target="_blank" rel="noopener"'
    digits = "".join(c for c in SITE["whatsapp"] if c.isdigit())
    rows = [("Email", f'mailto:{SITE["email"]}', SITE["email"], ""), ("WhatsApp", f"https://wa.me/{digits}", SITE["whatsapp"], ext)]
    if SITE["instagram"]:
        rows.append(("Instagram", "https://instagram.com/" + SITE["instagram"].lstrip("@"), SITE["instagram"], ext))
    if SITE["booking"]:
        rows.append(("Book a call", SITE["booking"], "15-minute intro", ext))
    return "".join(f'<div><span>{a}</span><a class="u" href="{e(h)}" {x}>{e(t)}</a></div>' for a, h, t, x in rows)

counts = {f: (len(WORK) if f == "all" else sum(1 for w in WORK if w[0] == f)) for f, _ in FILTERS}
html_out = open(os.path.join(D, "template.html")).read()
rep = {
    "__NAME__": e(SITE["name"]), "__ROLE__": e(SITE["role"]), "__EMAIL__": e(SITE["email"]),
    "__CONTACTS__": contacts(),
    "__WALL__": "".join('<div class="col">' + "".join(pic(p, "250px", False) for p in (STRIP[c*3:] + STRIP[:c*3])[:6] * 2) + '</div>' for c in range(5)),
    "__MQ__": "".join(f'<span class="disp">{x}</span>' for x in ["UGC ads", "Cinematic AI", "Product launches", "Food reels", "Animated shorts"] * 2),
    "__SERIES__": "".join(card(*w, "w s") for w in FEATURED),
    "__FILTERS__": "".join(f'<button data-f="{f}" aria-pressed="{str(f == "all").lower()}">{e(n)}<sup>{counts[f]}</sup></button>' for f, n in FILTERS),
    "__WORK__": "".join(card(*w) for w in WORK),
    "__SERVICES__": "".join(f'<li><h3>{e(a)}</h3><p>{e(b)}</p></li>' for a, b in SERVICES),
    "__STEPS__": "".join(f'<li><span class="mu">{n}</span><h3>{e(a)}</h3><p>{e(b)}</p></li>' for n, (a, b) in enumerate(STEPS, 1)),
}
for k, v in rep.items():
    html_out = html_out.replace(k, v)
assert "__" not in html_out.replace("__proto__", ""), "unfilled placeholder"
open(os.path.join(D, "index.html"), "w").write(html_out)
print("built", len(html_out))
