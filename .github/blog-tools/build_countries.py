#!/usr/bin/env python3
"""Lig dillerinin ortak verisi (countries.json) ve hreflang kümesi.

Sayfaların kendisini build_locales.py ana sayfa şablonundan üretir.
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", ".."))
SITE = "https://pomifocus.com/"
APP_ID = "6784132034"
PLAY = "https://play.google.com/store/apps/details?id=com.yakupselimucar.pomi"
DATA = json.load(open(os.path.join(HERE, "countries.json"), encoding="utf-8"))

# Ana sayfa dil kümesi: (hreflang, yol, görünen ad). Hepsi birbirine bağlanır.
HOMES = [("tr", "", "Türkçe"), ("en", "en/", "English"), ("pt-BR", "pt/", "Português")]
HOMES += [(code, code + "/", d["name"]) for code, d in DATA.items()]


def alternates():
    lines = [f'  <link rel="alternate" hreflang="{c}" href="{SITE}{p}" />' for c, p, _ in HOMES]
    lines.append(f'  <link rel="alternate" hreflang="x-default" href="{SITE}" />')
    return "\n".join(lines)
