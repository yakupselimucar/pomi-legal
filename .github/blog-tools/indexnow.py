#!/usr/bin/env python3
"""IndexNow: yeni/değişen URL'leri Bing, Yandex vb. arama motorlarına anında bildirir.

Anahtar dosyası site kökünde durur (`<anahtar>.txt`, içeriği anahtarın kendisi);
protokol, bildirimin bu siteden geldiğini bu dosyayla doğrular. Anahtar gizli
değildir, herkese açık olması protokolün gereğidir.

Kullanım:
  python3 indexnow.py                 # sitemap.xml'deki tüm URL'ler
  python3 indexnow.py URL [URL ...]   # yalnız verilen URL'ler
  python3 indexnow.py --dry-run       # göndermeden ne gideceğini göster

Yalnızca herkese açık site URL'leri gider; başka veri gönderilmez.
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

HOST = "pomifocus.com"
ENDPOINT = "https://api.indexnow.org/indexnow"
ROOT = Path(__file__).resolve().parents[2]
KEY_RE = re.compile(r"^[0-9a-f]{32}\.txt$")


def find_key() -> str:
    keys = [p for p in ROOT.iterdir() if KEY_RE.match(p.name)]
    if len(keys) != 1:
        sys.exit(f"Kökte tam 1 anahtar dosyası beklenirdi, {len(keys)} bulundu.")
    key = keys[0].stem
    if keys[0].read_text(encoding="utf-8").strip() != key:
        sys.exit("Anahtar dosyasının içeriği dosya adıyla aynı olmalı.")
    return key


def sitemap_urls() -> list[str]:
    xml = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    return re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", xml)


def main(argv: list[str]) -> int:
    dry = "--dry-run" in argv
    urls = [a for a in argv if not a.startswith("--")] or sitemap_urls()
    urls = [u for u in urls if u.startswith(f"https://{HOST}/")]
    if not urls:
        sys.exit("Gönderilecek URL yok.")
    key = find_key()
    payload = {
        "host": HOST,
        "key": key,
        "keyLocation": f"https://{HOST}/{key}.txt",
        "urlList": urls[:10000],
    }
    if dry:
        print(f"[dry-run] {len(urls)} URL, anahtar {key[:6]}…")
        return 0
    # macOS'taki Python'un kendi sertifika deposu olmadığından TLS doğrulaması
    # başarısız olur; doğrulamayı kapatmak yerine sistemin curl'ünü kullanırız.
    proc = subprocess.run(
        ["curl", "-sS", "-o", "/dev/null", "-w", "%{http_code}", "-X", "POST",
         "-H", "Content-Type: application/json; charset=utf-8",
         "--data-binary", "@-", "--max-time", "30", ENDPOINT],
        input=json.dumps(payload), capture_output=True, text=True,
    )
    code = int(proc.stdout) if proc.stdout.strip().isdigit() else 0
    if code == 0:
        print(proc.stderr.strip(), file=sys.stderr)
    # 200 = alındı, 202 = alındı (anahtar doğrulaması bekliyor). Diğerleri hata.
    ok = code in (200, 202)
    print(f"IndexNow: {len(urls)} URL → HTTP {code} {'✓' if ok else '✗'}")
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
