#!/usr/bin/env python3
"""Bir .enorpa.json paylaşım dosyasını yerleşik projeye çevirir.

Kullanım:
    python3 tools/import-builtin.py dosya.enorpa.json [--id yeni-kimlik] [--force]

Ne yapar:
  1. projects/<id>/ klasörünü açar.
  2. Paketteki görselleri ve PDF'leri (data URL) bu klasöre dosya olarak çıkarır.
  3. Proje içindeki "idb:<anahtar>" referanslarını dosya adlarıyla değiştirir.
  4. projects/<id>/project.json dosyasını yazar ve projects/index.json listesine ekler.

Kimlik verilmezse paketteki proje kimliği kullanılır. Böylece ekipteki QR etiketleri
(#p-<id>) çalışmaya devam eder. Kimlikte "--" kullanılamaz (router ayırıcısı).
Yayından önce sw.js içindeki VERSION değerini ve ana sayfadaki sürüm yazısını artır.
"""
import argparse
import base64
import json
import mimetypes
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROJECTS = ROOT / "projects"
EXT = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "application/pdf": ".pdf"}


def dump_project(p: dict) -> str:
    """Okunur JSON: üst düzey alanlar ayrı satırda, dizilerdeki her nesne tek satırda."""
    one = lambda v: json.dumps(v, ensure_ascii=False, separators=(",", ":"))
    lines = []
    for k, v in p.items():
        if isinstance(v, list) and v and all(isinstance(x, dict) for x in v):
            body = ",\n".join("  " + one(x) for x in v)
            lines.append(f' {json.dumps(k)}: [\n{body}\n ]')
        else:
            lines.append(f' {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}')
    return "{\n" + ",\n".join(lines) + "\n}\n"


def write_index(ids):
    (PROJECTS / "index.json").write_text(json.dumps({"projects": ids}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def read_index():
    f = PROJECTS / "index.json"
    return json.loads(f.read_text(encoding="utf-8"))["projects"] if f.exists() else []


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("paket", type=Path)
    ap.add_argument("--id", help="yerleşik proje kimliği (varsayılan: paketteki kimlik)")
    ap.add_argument("--force", action="store_true", help="aynı kimlikli yerleşik projenin üzerine yaz")
    a = ap.parse_args()

    pack = json.loads(a.paket.read_text(encoding="utf-8"))
    if pack.get("format") != "enorpa-pano" or not pack.get("project", {}).get("id"):
        sys.exit("Bu bir Servis-Saha Kılavuzu dosyası değil (format: enorpa-pano bekleniyor).")
    p = pack["project"]
    pid = a.id or p["id"]
    if "--" in pid or not re.fullmatch(r"[\w-]+", pid):
        sys.exit(f"Geçersiz kimlik: {pid!r} (harf, rakam, - ve _ kullan; '--' kullanma)")
    out = PROJECTS / pid
    ids = read_index()
    if (pid in ids or out.exists()) and not a.force:
        sys.exit(f"projects/{pid} zaten var. Üzerine yazmak için --force ekle.")
    out.mkdir(parents=True, exist_ok=True)

    names = {}
    for i, (key, data) in enumerate(sorted(pack.get("blobs", {}).items()), 1):
        m = re.match(r"data:([^;,]+)?(;base64)?,(.*)", data, re.S)
        if not m:
            print(f"uyarı: {key} okunamadı, atlandı", file=sys.stderr)
            continue
        mime = m.group(1) or "application/octet-stream"
        raw = base64.b64decode(m.group(3)) if m.group(2) else m.group(3).encode()
        ext = EXT.get(mime) or mimetypes.guess_extension(mime) or ".bin"
        name = f"dosya-{i:02d}{ext}"
        (out / name).write_bytes(raw)
        names["idb:" + key] = name

    def fix(v):
        if isinstance(v, str) and v.startswith("idb:"):
            if v not in names:
                print(f"uyarı: {v} pakette yok, boş bırakıldı", file=sys.stderr)
            return names.get(v, "")
        if isinstance(v, list):
            return [fix(x) for x in v]
        if isinstance(v, dict):
            return {k: fix(x) for k, x in v.items()}
        return v

    p = fix(p)
    for k in ("builtin", "base", "created", "updated"):
        p.pop(k, None)
    p["id"] = pid
    (out / "project.json").write_text(dump_project(p), encoding="utf-8")
    if pid not in ids:
        ids.append(pid)
        write_index(ids)
    print(f"projects/{pid}/project.json yazıldı · {len(names)} dosya çıkarıldı.")
    print("Şimdi sw.js VERSION ve ana sayfadaki 'Sürüm x.y' yazısını artır.")


if __name__ == "__main__":
    main()
