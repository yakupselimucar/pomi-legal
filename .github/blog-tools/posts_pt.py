# -*- coding: utf-8 -*-
"""Brezilya Portekizcesi (pt-BR) yazıları: alt modüllerin toplayıcısı.

Bunlar İngilizce yazıların birebir çevirisi değil, yerelleştirmesidir (Enem/vestibular/
concurso, TCC, TDAH, Brezilya mağazaları, 27 eyaletli fetih haritası). Her yazının `pair`
alanı Türkçe yazının slug'ıdır; hreflang üçlüsü (tr/en/pt-BR) buradan kurulur.
"""
import posts_pt_basics, posts_pt_technique, posts_pt_students, posts_pt_product, posts_pt_apps

POSTS = (posts_pt_basics.POSTS + posts_pt_technique.POSTS + posts_pt_students.POSTS
         + posts_pt_product.POSTS + posts_pt_apps.POSTS)
