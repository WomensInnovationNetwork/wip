"""Turn a folder of event photos into a web gallery.

    python tools/make-event-gallery.py PLAN.json

PLAN.json says where the originals are and how they group. It stays OUTSIDE
the repo, because it holds local paths (a OneDrive folder, a username) that
have no business in a public repository. Its shape:

    {
      "out": "networking/ppcc-2026/photos",           # relative to the repo
      "groups": [
        { "id": "photo-wall", "title": "The photo wall",
          "alt": "At the Women in Power photo wall, PPCC 2026 luncheon",
          "files": [ { "src": "C:/.../WIP-INCITE-1.jpg",
                       "copyright": "Akash Maru Photography" }, ... ] },
        ...
      ]
    }

For every photo, in order, it writes:

    <out>/t/NNN.jpg   thumbnail, 600 px on the long edge   (about 30 KB)
    <out>/f/NNN.jpg   view and download size, 2048 px      (about 420 KB)

and one <out>/photos.json describing all of them. NNN is the photo's number
on the gallery page, counted across every group in order, so "photo 47" means
the same thing in the gallery, in a takedown email and in a shared link.

Taking one down: delete its two files and its row in photos.json, run
--grid-only, and mark its entry in the plan "removed": "<date, reason>"
rather than deleting it, so a full rebuild leaves the same gap.

Adding photos later: append new groups to the END of the plan, reusing an
existing id to add to that group. They are numbered after every photo
already there, so no number changes, and the grid puts them in their group.

If <out>/index.html exists and holds the two markers

    <!-- GRID:START -->  ...  <!-- GRID:END -->

everything between them is replaced with the photo grid: one section per
group, every photo a link to its full size, so the page works with
JavaScript off. Run with --grid-only to rebuild just that, from photos.json,
without touching a single image.

What happens to each photo:
  * Rotated upright, converted to RGB, colour profile kept.
  * Every piece of embedded metadata dropped (camera serials, editing
    software, any location), EXCEPT the photographer's credit, which is
    written back in so it travels with the file when someone downloads it.
  * Never upscaled: a phone photo smaller than 2048 px stays its size.

Re-running is safe: it rebuilds the output folder from the plan.
"""
import html
import json
import os
import shutil
import sys

from PIL import Image, ImageOps

THUMB, FULL = 600, 2048
Q_THUMB, Q_FULL = 70, 82


def save(im, path, edge, quality, icc, credit):
    c = im.copy()
    if max(c.size) > edge:
        c.thumbnail((edge, edge), Image.LANCZOS)
    exif = Image.Exif()
    if credit:
        exif[315] = credit                # Artist
        exif[33432] = credit              # Copyright
    kw = dict(quality=quality, optimize=True, progressive=True, exif=exif.tobytes())
    if icc:
        kw["icc_profile"] = icc
    c.save(path, "JPEG", **kw)
    return c.size


def main(plan_path):
    repo = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    plan = json.load(open(plan_path, encoding="utf-8"))
    out = os.path.join(repo, plan["out"])
    for sub in ("t", "f"):
        shutil.rmtree(os.path.join(out, sub), ignore_errors=True)
        os.makedirs(os.path.join(out, sub))

    photos, n = [], 0
    for g in plan["groups"]:
        for item in g["files"]:
            n += 1
            num = f"{n:03d}"
            if item.get("removed"):
                # Taken down. The number stays used, so nothing after it moves.
                print(f"  {num}  removed", flush=True)
                continue
            im = Image.open(item["src"])
            icc = im.info.get("icc_profile")
            im = ImageOps.exif_transpose(im).convert("RGB")
            credit = item.get("copyright")
            w, h = save(im, os.path.join(out, "f", num + ".jpg"), FULL, Q_FULL, icc, credit)
            tw, th = save(im, os.path.join(out, "t", num + ".jpg"), THUMB, Q_THUMB, icc, credit)
            photos.append({"n": n, "file": num + ".jpg", "group": g["id"], "w": w, "h": h,
                           "tw": tw, "th": th, "credit": credit or ""})
            print(f"  {num}  {g['id']:12} {w}x{h}", flush=True)

    # A group may appear more than once in the plan: photos that arrive later
    # go at the end, so every number already given out stays the same, and
    # the grid still shows them in their group.
    groups = {}
    for g in plan["groups"]:
        kept = len([f for f in g["files"] if not f.get("removed")])
        if g["id"] in groups:
            groups[g["id"]]["count"] += kept
        else:
            groups[g["id"]] = {"id": g["id"], "title": g["title"], "alt": g["alt"],
                               "count": kept}
    manifest = {"groups": list(groups.values()), "photos": photos}
    json.dump(manifest, open(os.path.join(out, "photos.json"), "w", encoding="utf-8"), indent=1)
    print(f"{len(photos)} photos written to {plan['out']}")
    write_grid(out, manifest)


def write_grid(out, manifest):
    page = os.path.join(out, "index.html")
    if not os.path.exists(page):
        return
    t = open(page, encoding="utf-8", newline="").read()
    a, b = "<!-- GRID:START -->", "<!-- GRID:END -->"
    if a not in t or b not in t:
        print("  index.html has no GRID markers; grid not written")
        return
    nl = "\r\n" if "\r\n" in t else "\n"
    rows = []
    for g in manifest["groups"]:
        gid, title = g["id"], html.escape(g["title"])
        alt = html.escape(g["alt"])
        ps = [p for p in manifest["photos"] if p["group"] == gid]
        rows.append(f'  <section class="gal-group" id="{gid}" data-group="{gid}" aria-labelledby="h-{gid}">')
        rows.append(f'    <h2 id="h-{gid}">{title} <span class="gal-count">{len(ps)} photos</span></h2>')
        rows.append('    <ul class="gal">')
        for p in ps:
            n, f = p["n"], p["file"]
            # No per-photo credit in the page: one credit line on the page is
            # enough, and the credit stays inside each downloaded file.
            rows.append(f'      <li id="p{n}"><a href="f/{f}" data-n="{n}"><img src="t/{f}" width="{p["tw"]}" height="{p["th"]}" '
                        f'loading="lazy" alt="{alt}. Photo {n}."></a><span class="gal-n" aria-hidden="true">{n}</span></li>')
        rows.append('    </ul>')
        rows.append('  </section>')
    grid = nl.join(rows)
    i, j = t.index(a) + len(a), t.index(b)
    t = t[:i] + nl + grid + nl + "  " + t[j:]
    open(page, "w", encoding="utf-8", newline="").write(t)
    print(f"  grid written into {os.path.relpath(page)}")


if __name__ == "__main__":
    args = sys.argv[1:]
    if args[:1] == ["--grid-only"] and len(args) == 2:
        repo = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        out = os.path.join(repo, json.load(open(args[1], encoding="utf-8"))["out"])
        write_grid(out, json.load(open(os.path.join(out, "photos.json"), encoding="utf-8")))
    elif len(args) == 1:
        main(args[0])
    else:
        sys.exit(__doc__)
