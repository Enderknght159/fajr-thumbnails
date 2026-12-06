"""Regenerate the embedded offline assets used by index.html.

Outputs:
  assets/js/thumbs-data.js     lossless plates + clean base (data URLs)
  assets/css/fonts.css         Hacen Algeria HD / Bd / Regular (data URLs)
  assets/js/schedule-default.js default schedule from assets/schedule-default.json
"""
import base64
import json
import os

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ASSETS = os.path.join(ROOT, 'assets')
KEYS = ['tafsir', 'term', 'fikh', 'hadith', 'sufi', 'nahw']


def b64(path):
    with open(path, 'rb') as fh:
        return base64.b64encode(fh.read()).decode()


def build_thumbs_data():
    parts = ['// Embedded lossless plates + clean base (generated from the master PSD).', 'window.FAJR_THUMBS = {']
    for key in KEYS:
        path = os.path.join(ASSETS, 'thumbs', key + '.webp')
        parts.append('  %s: "data:image/webp;base64,%s",' % (key, b64(path)))
    bg = Image.open(os.path.join(ASSETS, 'bg.png')).convert('RGB')
    bg_path = os.path.join(ASSETS, 'bg.webp')
    bg.save(bg_path, 'WEBP', lossless=True, method=6, quality=100)
    parts.append('  __base: "data:image/webp;base64,%s",' % b64(bg_path))
    parts.append('};')
    with open(os.path.join(ASSETS, 'js', 'thumbs-data.js'), 'w', encoding='utf-8') as fh:
        fh.write('\n'.join(parts))


def build_fonts():
    fonts = [
        ('Hacen Algeria HD', 'HacenAlgeriaHD.ttf', 400),
        ('Hacen Algeria Bd', 'HacenAlgeria-Bold.ttf', 700),
        ('Hacen Algeria', 'HacenAlgeria.ttf', 400),
    ]
    css = ['/* Embedded fonts: Hacen Algeria family (offline-safe). */']
    for family, filename, weight in fonts:
        css.append(
            '@font-face{font-family:"%s";font-style:normal;font-weight:%d;font-display:block;'
            'src:url(data:font/ttf;base64,%s) format("truetype")}'
            % (family, weight, b64(os.path.join(ASSETS, 'fonts', filename)))
        )
    with open(os.path.join(ASSETS, 'css', 'fonts.css'), 'w', encoding='utf-8') as fh:
        fh.write('\n'.join(css))


def build_schedule():
    data = json.load(open(os.path.join(ASSETS, 'schedule-default.json'), encoding='utf-8'))
    meta = {
        'count': len(data),
        'from': data[0]['date'],
        'to': data[-1]['date'],
        'source': 'Google Sheets (نسخة مضمّنة)',
        'remoteId': '1ri8oWplcFZR_-DQxa0idv3DOBlYcPS7-aP7HfpK2xkM',
        'sheet': 'الورقة العلمية - درس الفجر',
    }
    with open(os.path.join(ASSETS, 'js', 'schedule-default.js'), 'w', encoding='utf-8') as fh:
        fh.write('// Generated from the shared Google Sheets schedule (snapshot)\n')
        fh.write('window.FAJR_DEFAULT_SCHEDULE = ' + json.dumps(data, ensure_ascii=False) + ';\n')
        fh.write('window.FAJR_DEFAULT_META = ' + json.dumps(meta, ensure_ascii=False) + ';\n')


if __name__ == '__main__':
    build_thumbs_data()
    build_fonts()
    build_schedule()
    print('embedded assets rebuilt')
