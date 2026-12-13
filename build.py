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
    "url": "https://mine-gules-five.vercel.app",
}

# The three full-screen featured videos, top to bottom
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
    ("food", "Food edit", "food1", "Caprese Croissant", "1g6aYIA-9fxZkRavl9TNpTHOPcfCLTBTH"),
    ("prod", "SaaS launch", "saas2", "CardLedger Launch", "1iRmDT5CPUttWXfeIYoAKJ1Xe5mCdOhOB"),
    ("cine", "Cinematic AI", "gta4", "The Chase", "16R3uvjYXBebFuyndDp8oXgKMtyVH9W3z"),
    ("food", "Food edit", "prev1", "Let's Roll", "1oU4yBrwXb7VgU3CIoIBfydkzrMQroU-n"),
    ("cine", "Cinematic AI", "gta2", "The Yacht Job", "1OOAzTXI6GvhsnBRk2bBTgzEbyIEWOMtU"),
    ("ugc", "UGC ad", "ugc8", "Peptide Product Page", "1GARq4A8KReVBNdfQc_bLYZ-x5SfNYCX0"),
    ("food", "Food edit", "food3", "Freshly Juiced", "13epo37xG_j9npBmPZytQDIl1j7r96Z6A"),
    ("story", "Animated short", "st3", "The Street Cart", "1ThOb3KDjZ3hMHPiQ1kkxKS2xjtKlbR7x"),
]
WIDE = {"wed1"}  # 16:9 videos, opened in a wide player
FILTERS = [("all", "All"), ("ugc", "UGC"), ("prod", "Product"), ("food", "Food"), ("cine", "Cinematic"), ("story", "Animation"), ("sport", "Sports"), ("event", "Events")]
# Featured panels: background colour and one line of copy, keyed by still name
PANELS = {
    "ugc6": ("#1b2018", "The owner talks to camera, then the work speaks."),
    "d3d1": ("#1a1a26", "One sealed box, told in 3D for the CardLedger app."),
    "food4": ("#251b17", "Flame to plate for Madira Social."),
}
# Hero phones: left, centre (swipes through its list), right
PHONES = [["ugc6"], ["d3d1", "gta1", "ugc4", "st1"], ["food4"]]
# (name, text, still shown next to the cursor)
SERVICES = [
    ("UGC ads", "AI creators who talk, demo and react like real customers.", "ugc4"),
    ("Cinematic AI", "Brand films that play like a trailer.", "gta1"),
    ("Product & SaaS", "3D reveals, app demos and launch edits.", "saas2"),
    ("Food & beverage", "Macro shots, pours and sizzle, cut to music.", "food1"),
    ("Animated shorts", "Short stories led by characters.", "st3"),
    ("Events & long-form", "Event films and YouTube edits, graded and scored.", "wed1"),
]
STEPS = [
    ("Brief", "You send the product. I reply with hooks."),
    ("Script & look", "You approve the script and style first."),
    ("Make", "Footage, voice, music and captions, cut together."),
    ("Deliver", "Every format you need, with hook variations."),
]
INFO = {w[2]: w for w in FEATURED + WORK}


def pic(p, sizes, lazy=True, extra=""):
    # The browser picks a size by screen; hovering or opening a card loads the 4K file
    wide = p in WIDE
    f, (a, b, c), (w, h) = (p + "g", (1280, 1920, 3212), (3212, 1606)) if wide else (p, (720, 1080, 2160), (1080, 1920))
    return (f'<img src="posters/{f}-720.jpg" srcset="posters/{f}-720.jpg {a}w, posters/{f}-1080.jpg {b}w, posters/{f}-4k.jpg {c}w" sizes="{sizes}" '
            f'data-hi="posters/{f}-4k.jpg" width="{w}" height="{h}" alt=""{' loading="lazy"' if lazy else ""} decoding="async"{extra}>')


def data(w):
    wide = ' data-wide="1"' if w[2] in WIDE else ""
    return f'data-id="{w[4]}" data-t="{e(w[3])}"{wide}'


def phone(inner):
    return f'<span class="bz"><span class="m">{inner}</span><i class="nt"></i><i class="pb"></i></span>'


def hero_phone(names, cls):
    w = [INFO[n] for n in names]
    feed = "".join(pic(x[2], "(max-width:900px) 60vw, 24vw", False, f' {data(x)}') for x in w)
    return (f'<div class="hp {cls}"><div class="fl"><button class="ph v feed" {data(w[0])} aria-label="Play a video">'
            f'{phone(f"""<span class="strip">{feed}</span>""")}</button></div></div>')


def panel(w):
    colour, text = PANELS[w[2]]
    words = "".join(f"<span class=\"l\"><span>{e(x)}</span></span> " for x in (w[3].rsplit(" ", 1)))
    return (f'<article class="pn" style="--pc:{colour}"><div class="pi"><h3 class="disp">{words}</h3>'
            f'<button class="ph v" {data(w)} aria-label="Play {e(w[3])}">{phone(pic(w[2], "(max-width:900px) 70vw, 380px"))}</button>'
            f'<div class="pc"><p>{e(w[1])}</p><p class="mu">{e(text)}</p><button class="btn gh" aria-label="Play {e(w[3])}"><i></i>Play</button></div><i class="dm"></i></div></article>')


def card(w):
    wide = w[2] in WIDE
    size = "(max-width:900px) 250vw, (min-height:1000px) 1200px, 980px" if wide else "(max-width:900px) 70vw, 340px"
    return (f'<li class="cd{" wd" if wide else ""}" data-c="{w[0]}"><button class="v" {data(w)} aria-label="Play {e(w[3])}">'
            f'<span class="m">{pic(w[2], size)}<i class="pb"></i></span><span class="cap"><b>{e(w[3])}</b><span>{e(w[1])}</span></span></button></li>')


def contacts():
    ext = 'target="_blank" rel="noopener"'
    digits = "".join(c for c in SITE["whatsapp"] if c.isdigit())
    rows = [(f"https://wa.me/{digits}", f'WhatsApp {SITE["whatsapp"]}')]
    if SITE["instagram"]:
        rows.append(("https://instagram.com/" + SITE["instagram"].lstrip("@"), f'Instagram {SITE["instagram"]}'))
    if SITE["booking"]:
        rows.append((SITE["booking"], "Book a call"))
    return "".join(f'<a class="btn mg" href="{e(h)}" {ext}>{e(t)}</a>' for h, t in rows)


html_out = open(os.path.join(D, "template.html")).read()
rep = {
    "__NAME__": e(SITE["name"]), "__ROLE__": e(SITE["role"]), "__EMAIL__": e(SITE["email"]), "__URL__": e(SITE["url"]),
    "__CONTACTS__": contacts(),
    "__PHONES__": hero_phone(PHONES[0], "hl") + hero_phone(PHONES[2], "hr") + hero_phone(PHONES[1], "hm"),
    "__PANELS__": "".join(panel(w) for w in FEATURED),
    "__FILTERS__": "".join(f'<button data-f="{f}" aria-pressed="{str(f == "all").lower()}">{e(n)}</button>' for f, n in FILTERS),
    "__WORK__": "".join(card(w) for w in WORK),
    "__SERVICES__": "".join(f'<li data-k="{k}"><h3 class="disp">{e(a)}</h3><p>{e(b)}</p></li>' for k, (a, b, _) in enumerate(SERVICES)),
    "__PEEK__": "".join(f'<img src="posters/{p}-720.jpg" alt="" width="720" height="1280" loading="lazy" decoding="async">' for _, _, p in SERVICES),
    "__STEPS__": "".join(f'<li><h3>{e(a)}</h3><p>{e(b)}</p></li>' for a, b in STEPS),
}
for k, v in rep.items():
    html_out = html_out.replace(k, v)
assert "__" not in html_out, "unfilled placeholder"
open(os.path.join(D, "index.html"), "w").write(html_out)
print("built", len(html_out))
