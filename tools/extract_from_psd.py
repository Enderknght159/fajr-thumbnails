"""Rebuild the clean thumbnail plates from the master PSD.

Usage (from anywhere):
    python tools/extract_from_psd.py          # plates + background
    python tools/extract_from_psd.py bg       # background only

Requires: psd-tools[composite] (scipy, aggdraw).
The master PSD is expected at:
    ../../مونتاج دروس الفجر/عناصر درس الفجر/ثمبينلات دروس الفجر.psd
relative to this file's parent folder.
"""
import os
import sys
import time

from psd_tools import PSDImage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
PSD = os.path.join(ROOT, '..', 'مونتاج دروس الفجر', 'عناصر درس الفجر', 'ثمبينلات دروس الفجر.psd')
OUT_THUMBS = os.path.join(ROOT, 'assets', 'thumbs')
OUT_BG = os.path.join(ROOT, 'assets', 'bg.png')

SUBJECTS = {
    'tafsir': 'ثمبنيل التفسير',
    'term': 'ثمبنيل المصطلح',
    'fikh': 'ثمبنيل الفقه',
    'hadith': 'ثمبنيل الحديث',
    'sufi': 'ثمبنيل التصوف',
    'nahw': 'ثمبنيل النحو',
}

# Only the date and lesson-number text are dynamic; everything else is baked.
DYNAMIC = {
    '29-7-2026', '26-7-2026', '2025-10-16',
    'الدرس : (135)', 'الدرس : (98)', 'الدرس : (66)', 'الدرس : الأول', ' ^',
}


def plate(psd, name, out_path, hide_all_dynamic=True, hide_shapes=False, hide_all_text=False):
    art = next((l for l in psd if l.name == name), None)
    if art is None:
        raise SystemExit(f'Artboard not found: {name}')
    hidden = []
    shape_names = {'Group 3', 'Shape 1', 'Rectangle 2', 'Rectangle 2 copy 2', 'Shape 1 copy'}
    for layer in art:
        if hide_all_text and layer.kind == 'type':
            layer.visible = False
            hidden.append(layer.name)
        elif hide_all_dynamic and layer.kind == 'type' and layer.name in DYNAMIC:
            layer.visible = False
            hidden.append(layer.name)
        if hide_shapes and layer.kind in ('shape', 'group') and layer.name in shape_names:
            layer.visible = False
            hidden.append(layer.name)
    start = time.time()
    image = art.composite()
    image.save(out_path, optimize=True)
    print(f'{os.path.basename(out_path)}: {image.size} in {time.time() - start:.1f}s, hidden={hidden}', flush=True)


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else 'all'
    os.makedirs(OUT_THUMBS, exist_ok=True)
    psd = PSDImage.open(PSD)
    if mode in ('all', 'bg'):
        plate(psd, 'ثمبنيل التفسير', OUT_BG, hide_shapes=True, hide_all_text=True)
    if mode in ('all', 'thumbs'):
        for key, name in SUBJECTS.items():
            plate(psd, name, os.path.join(OUT_THUMBS, key + '.png'))
            # Restore visibility for the next pass.
            art = next((l for l in psd if l.name == name), None)
            for layer in art:
                if layer.kind == 'type' and layer.name in DYNAMIC:
                    layer.visible = True


if __name__ == '__main__':
    main()
