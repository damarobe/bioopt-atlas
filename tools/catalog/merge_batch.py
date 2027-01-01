"""Merge a batch module's ENTRIES into data/algorithms.json, js/data.js and the BibTeX file.
Usage: python3 tools/catalog/merge_batch.py batch1_insects"""
import importlib, json, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools/catalog"))
mod = importlib.import_module(sys.argv[1])
p = ROOT / "data/algorithms.json"
d = json.loads(p.read_text())
ids = {a["id"] for a in d["algorithms"]}
for e in mod.ENTRIES:
    if e["id"] in ids:
        d["algorithms"] = [e if a["id"] == e["id"] else a for a in d["algorithms"]]
    else:
        d["algorithms"].append(e)
for a in d["algorithms"]:
    a.setdefault("group", None)
d["count"] = len(d["algorithms"])
ys = [a["year"] for a in d["algorithms"]]
d["yearRange"] = f"{min(ys)}-{max(ys)}"
d["version"] = "3.0.0"
d["scope"] = "Recent (2024–2026) bio-inspired algorithms plus classic insect-inspired algorithms, added in batches"
p.write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n")
(ROOT / "js/data.js").write_text("// BioOpt Atlas — Verified Algorithm Catalog\nwindow.BIOOPT_DATA = " + json.dumps(d, ensure_ascii=False, indent=2) + ";\n")
bib = ROOT / "references/bioopt_atlas.bib"
txt = bib.read_text()
txt = txt.replace("Recent Bio-Inspired Optimization Algorithms (2024-2026)", "Bio-Inspired Optimization Algorithms (recent 2024-2026 and classic)")
for e in mod.ENTRIES:
    r = e["reference"]
    if "{" + r["bibKey"] + "," in txt: continue
    authors = " and ".join(a.strip() for a in r["authors"].split(","))
    inproc = "Lecture Notes" in r["journal"]
    lines = [f"@{'inproceedings' if inproc else 'article'}{{{r['bibKey']}",
             f"  author  = {{{authors}}}", f"  title   = {{{r['title']}}}",
             f"  {'booktitle' if inproc else 'journal  '} = {{{r['journal']}}}".replace("journal   =", "journal =").replace("journal  =", "journal ="),
             f"  year    = {{{r['year']}}}"]
    if r.get("volume"): lines.append(f"  volume  = {{{r['volume']}}}")
    if r.get("issue"): lines.append(f"  number  = {{{r['issue']}}}")
    if r.get("pages"): lines.append(f"  pages   = {{{r['pages'].replace('–','--')}}}")
    lines.append(f"  doi     = {{{r['doi']}}}")
    txt = txt.rstrip() + "\n\n" + ",\n".join(lines) + "\n}\n"
bib.write_text(txt)
print(d["count"], d["yearRange"])
