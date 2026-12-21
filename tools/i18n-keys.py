#!/usr/bin/env python3
"""Arayüz çeviri anahtarlarını toplar ve i18n dosyalarını eşitler.

Kullanım:
    python3 tools/i18n-keys.py          # i18n/tr.json yazılır, en/ru'da eksik anahtarlar listelenir
    python3 tools/i18n-keys.py --check  # yalnızca eksikleri listele (dosya yazmaz)

Anahtarlar app.js içindeki T('…') çağrılarından, toast()/ask()/setTop() metinlerinden,
index.html data-i18n değerlerinden ve data.js katalog başlıklarından toplanır.
tr.json kaynak listedir (anahtar = değer). en.json ve ru.json aynı anahtarları çevirir.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LIT = r"""'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)\""""


def lits(text, prefix):
    out = []
    for m in re.finditer(prefix + r"\s*(?:" + LIT + r")", text):
        v = m.group(1) if m.group(1) is not None else m.group(2)
        out.append(v.replace("\\'", "'").replace('\\"', '"'))
    return out


def collect():
    js = (ROOT / "app.js").read_text(encoding="utf-8")
    keys = []
    keys += lits(js, r"\bT\(")
    keys += lits(js, r"\btoast\(")
    keys += lits(js, r"\bask\(")
    keys += lits(js, r"\bsetTop\(")
    keys += lits(js, r"\bsetTop\([^,]+,")                  # alt başlık
    keys += lits(js, r"\btoast\([^\[]*\[")                # toast düğmesi
    keys += lits(js, r"\bask\([^,]+,")                    # ask "Tamam" düğmesi
    keys += lits(js, r"\bask\([^,]+,\s*'[^']*',")         # ask "Vazgeç" düğmesi
    keys += lits(js, r"hint:\s*(?:parts\.length\s*\?\s*)?")
    keys += lits(js, r"hint:\s*parts\.length\s*\?\s*'[^']*'\s*:")
    keys += lits(js, r"T\(p\.builtin \? ")
    keys += lits(js, r"T\(p\.builtin \? '[^']*' :")
    keys += lits(js, r"T\(navigator\.onLine \? ")
    keys += lits(js, r"T\(navigator\.onLine \? '[^']*' :")
    keys += lits(js, r"T\(manuals\.get\(mkey\(p, t\)\) \? ")
    keys += lits(js, r"T\(manuals\.get\(mkey\(p, t\)\) \? '[^']*' :")
    keys += ["Kazan kartı", "Parça kartı", "Değiştir"]
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    keys += re.findall(r'data-i18n(?:-label)?="([^"]+)"', html)
    data = (ROOT / "data.js").read_text(encoding="utf-8")
    keys += re.findall(r'title:\s*"([^"]+)"', data)
    keys += re.findall(r'type:\s*"([^"]+)"', data)
    keys += re.findall(r'\{\s*id:\s*"[^"]+",\s*name:\s*"([^"]+)"', data)
    for p in (ROOT / "projects").glob("*/project.json"):   # parça kartındaki "go" düğmeleri
        pj = json.loads(p.read_text(encoding="utf-8"))
        keys += [g[1] for t in pj.get("parts", []) for g in t.get("go", [])]
    seen, out = set(), []
    for k in keys:
        if k and k not in seen and re.search(r"[A-Za-zÇĞİÖŞÜçğıöşü]", k) and not re.fullmatch(r"[a-z_]+", k):
            seen.add(k); out.append(k)
    return out


def main():
    keys = collect()
    d = ROOT / "i18n"
    if "--check" not in sys.argv:
        (d / "tr.json").write_text(json.dumps({k: k for k in keys}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    bad = 0
    for lang in ("en", "ru"):
        f = d / f"{lang}.json"
        tr = json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}
        miss = [k for k in keys if k not in tr]
        extra = [k for k in tr if k not in keys]
        print(f"{lang}: {len(keys) - len(miss)}/{len(keys)} çevrili, {len(miss)} eksik, {len(extra)} fazla")
        for k in miss:
            print("  eksik:", k)
        bad += len(miss)
    sys.exit(1 if bad and "--check" in sys.argv else 0)


if __name__ == "__main__":
    main()
