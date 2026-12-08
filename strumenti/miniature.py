"""Miniature, formati delle foto e immagini per la condivisione (dicembre 2026).

Cosa fa, in un colpo solo:
  1. per ogni foto .webp in assets/img/fotografia, assets/img/blog e assets/img/new crea
     le miniature in assets/mini/ (stesso percorso): "-600.webp" sempre, "-1200.webp" solo se
     la foto è più larga di 1300 px. Le miniature nascono dalle foto GIÀ FIRMATE: la scritta
     "© Andrea Albano" resta (rimpicciolita), e anche i dati EXIF del copyright;
  2. scrive _data/foto.yml con larghezza, altezza e formato di ogni foto: il sito lo usa per
     riservare lo spazio giusto prima che la foto arrivi (niente pagina che salta);
  3. per ogni post con "copertina" (e per la pagina Fotografia) crea un JPG 1200x630 in
     assets/og/, usato come anteprima su LinkedIn, WhatsApp e simili, e scrive _data/og.yml.

Va rilanciato dopo ogni nuovo lotto di foto, DOPO firma.py:
    python3 strumenti/firma.py
    python3 strumenti/miniature.py
Le miniature già aggiornate vengono saltate, quindi è veloce.
"""
import os, re, glob
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, 'assets', 'img')
MINI = os.path.join(ROOT, 'assets', 'mini')
OG = os.path.join(ROOT, 'assets', 'og')
DIRS = ['fotografia', 'blog', 'new']
SIZES = [(600, 0), (1200, 1300)]  # (larghezza, solo se la foto è più larga di)


def site_path(p):
    return '/' + os.path.relpath(p, ROOT).replace(os.sep, '/')


def save_like(im, src_im, dst, **kw):
    ex = src_im.getexif()
    e = Image.Exif()
    for k in (0x8298, 0x013B):  # copyright, autore
        if ex.get(k):
            e[k] = ex[k]
    im.save(dst, exif=e.tobytes(), **kw)


def fresh(dst, src):
    return os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src)


def miniature():
    data = {}
    for d in DIRS:
        for p in sorted(glob.glob(os.path.join(IMG, d, '**', '*.webp'), recursive=True)):
            src = Image.open(p)
            w, h = src.size
            entry = {'w': w, 'h': h, 'r': round(w / h, 4)}
            rel = os.path.relpath(p, IMG)
            base = os.path.splitext(rel)[0]
            for size, only_if in SIZES:
                if w <= max(size, only_if):
                    continue
                dst = os.path.join(MINI, f'{base}-{size}.webp')
                key = 'm' if size == 600 else 'l'
                entry[key] = site_path(dst)
                if fresh(dst, p):
                    continue
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                im = src.convert('RGB').resize((size, round(h * size / w)), Image.LANCZOS)
                save_like(im, src, dst, quality=78, method=6)
            data[site_path(p)] = entry
    # miniature di foto che non ci sono più: si tolgono
    used = {v for e in data.values() for k, v in e.items() if k in ('m', 'l')}
    for f in glob.glob(os.path.join(MINI, '**', '*.webp'), recursive=True):
        if site_path(f) not in used:
            os.remove(f)
            print('tolta', site_path(f))
    return data


def front_matter(path):
    txt = open(path, encoding='utf-8').read()
    m = re.match(r'---\n(.*?)\n---', txt, re.S)
    fm = {}
    if m:
        for line in m.group(1).splitlines():
            mm = re.match(r'(\w+):\s*"?(.*?)"?\s*$', line)
            if mm:
                fm[mm.group(1)] = mm.group(2)
    return fm


def og_image(src_path, focus, dst):
    im = Image.open(src_path).convert('RGB')
    w, h = im.size
    tw, th = 1200, 630
    scale = max(tw / w, th / h)
    im = im.resize((round(w * scale), round(h * scale)), Image.LANCZOS)
    fx, fy = 0.5, 0.5
    if focus:
        nums = re.findall(r'([\d.]+)%', focus)
        if len(nums) == 2:
            fx, fy = float(nums[0]) / 100, float(nums[1]) / 100
    x = round((im.width - tw) * fx)
    y = round((im.height - th) * fy)
    im = im.crop((x, y, x + tw, y + th))
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im.save(dst, quality=85, optimize=True, progressive=True)


def og():
    pages = []
    for p in sorted(glob.glob(os.path.join(ROOT, '_posts', '*.md'))):
        slug = re.sub(r'^\d{4}-\d{2}-\d{2}-', '', os.path.splitext(os.path.basename(p))[0])
        pages.append((p, f'/blog/{slug}/', slug))
    pages.append((os.path.join(ROOT, 'fotografia', 'index.html'), '/fotografia/', 'fotografia'))
    data = {}
    for p, url, name in pages:
        fm = front_matter(p)
        cover = fm.get('copertina')
        if not cover:
            continue
        src = os.path.join(ROOT, cover.lstrip('/'))
        if not os.path.exists(src):
            continue
        dst = os.path.join(OG, name + '.jpg')
        if not fresh(dst, src) or not fresh(dst, p):
            og_image(src, fm.get('copertina_fuoco'), dst)
        data[url] = site_path(dst)
    return data


def write_yaml(path, data, header):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(header)
        for k in sorted(data):
            v = data[k]
            if isinstance(v, dict):
                f.write(f'"{k}": {{ ' + ', '.join(f'{a}: {json(b)}' for a, b in v.items()) + ' }\n')
            else:
                f.write(f'"{k}": "{v}"\n')


def json(v):
    return f'"{v}"' if isinstance(v, str) else str(v)


if __name__ == '__main__':
    foto = miniature()
    write_yaml(os.path.join(ROOT, '_data', 'foto.yml'), foto,
               '# Generato da strumenti/miniature.py: non modificarlo a mano.\n'
               '# Per ogni foto: larghezza (w), altezza (h), formato (r), miniatura 600 px (m), 1200 px (l).\n')
    ogd = og()
    write_yaml(os.path.join(ROOT, '_data', 'og.yml'), ogd,
               '# Generato da strumenti/miniature.py: anteprima 1200x630 per la condivisione di ogni pagina.\n')
    print(f'{len(foto)} foto, {len(ogd)} anteprime per la condivisione')
