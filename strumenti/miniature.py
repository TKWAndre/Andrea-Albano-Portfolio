"""Miniature, formati delle foto e immagini per la condivisione (dicembre 2026).

Cosa fa, in un colpo solo:
  1. per ogni foto .webp in assets/img/fotografia, assets/img/blog, assets/img/new,
     assets/img/gaiacoords e assets/img/works crea
     le miniature in assets/mini/ (stesso percorso): "-600.webp" sempre, "-900.webp" se la foto
     è più larga di 1000 px, "-1200.webp" se è più larga di 1300 px (qualità WebP 75). Le miniature nascono dalle foto GIÀ FIRMATE: la scritta
     "© Andrea Albano" resta (rimpicciolita), e anche i dati EXIF del copyright;
  2. scrive _data/foto.yml con larghezza, altezza e formato di ogni foto: il sito lo usa per
     riservare lo spazio giusto prima che la foto arrivi (niente pagina che salta);
  3. per ogni post con "copertina" (e per la pagina Fotografia) crea un JPG 1200x630 in
     assets/og/, usato come anteprima su LinkedIn, WhatsApp e simili, e scrive _data/og.yml.
     Se la pagina ha "og_copertina" usa quella foto al posto della copertina. Dopo il ritaglio
     la firma "© Andrea Albano" viene riscritta (con la funzione di firma.py) e gli EXIF del
     copyright vengono salvati anche nel JPG.

Va rilanciato dopo ogni nuovo lotto di foto, DOPO firma.py:
    python3 strumenti/firma.py
    python3 strumenti/miniature.py
Le miniature già aggiornate vengono saltate, quindi è veloce. Per sapere se una foto è
cambiata lo script confronta un'impronta del contenuto (salvata in _data/foto.yml, chiave k),
non la data del file: dopo un clone di git non rifà niente se le foto sono le stesse.
"""
import os, re, sys, glob, hashlib
from PIL import Image
sys.dont_write_bytecode = True  # niente __pycache__ dentro strumenti/
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from firma import disegna_firma, exif_firma, box_firma

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, 'assets', 'img')
MINI = os.path.join(ROOT, 'assets', 'mini')
OG = os.path.join(ROOT, 'assets', 'og')
DIRS = ['fotografia', 'blog', 'new', 'gaiacoords', 'works']
SIZES = [(600, 0), (900, 1000), (1200, 1300)]  # (larghezza, solo se la foto è più larga di)
QUALITA = 75  # WebP: la firma © resta leggibile anche a 600 px (controllato a dicembre 2026)
CHIAVE = {600: 'm', 900: 'n', 1200: 'l'}


def site_path(p):
    return '/' + os.path.relpath(p, ROOT).replace(os.sep, '/')


def save_like(im, src_im, dst, **kw):
    ex = src_im.getexif()
    e = Image.Exif()
    for k in (0x8298, 0x013B):  # copyright, autore
        if ex.get(k):
            e[k] = ex[k]
    im.save(dst, exif=e.tobytes(), **kw)


def impronta(*parti):
    h = hashlib.md5()
    for x in parti:
        h.update(open(x, 'rb').read() if isinstance(x, str) and os.path.isfile(x) else str(x).encode())
    return h.hexdigest()[:10]


def leggi_impronte(path):
    """Impronte del giro precedente: { chiave: k } lette dal file YAML generato."""
    out = {}
    if os.path.exists(path):
        for line in open(path, encoding='utf-8'):
            m = re.match(r'"([^"]+)": \{.*\bk: "([0-9a-f]+)"', line)
            if m:
                out[m.group(1)] = m.group(2)
    return out


def miniature():
    prima = leggi_impronte(os.path.join(ROOT, '_data', 'foto.yml'))
    data = {}
    for d in DIRS:
        for p in sorted(glob.glob(os.path.join(IMG, d, '**', '*.webp'), recursive=True)):
            src = Image.open(p)
            w, h = src.size
            k = impronta(p, SIZES, QUALITA)
            entry = {'w': w, 'h': h, 'r': round(w / h, 4)}
            rel = os.path.relpath(p, IMG)
            base = os.path.splitext(rel)[0]
            for size, only_if in SIZES:
                if w <= max(size, only_if):
                    continue
                dst = os.path.join(MINI, f'{base}-{size}.webp')
                key = CHIAVE[size]
                entry[key] = site_path(dst)
                if os.path.exists(dst) and (prima.get(site_path(p)) == k or
                        # primo giro senza impronte: vale ancora la data del file
                        (site_path(p) not in prima and os.path.getmtime(dst) >= os.path.getmtime(p))):
                    continue
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                im = src.convert('RGB').resize((size, round(h * size / w)), Image.LANCZOS)
                save_like(im, src, dst, quality=QUALITA, method=6)
            entry['k'] = k
            data[site_path(p)] = entry
    # miniature di foto che non ci sono più: si tolgono
    used = {v for e in data.values() for kk, v in e.items() if kk in CHIAVE.values()}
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
    # la firma della foto non deve restare tagliata a metà: o tutta dentro, o tutta fuori
    sx0, sy0, sx1, sy1 = box_firma(im.width, im.height)
    if x + tw > sx0 and sy0 < y + th < im.height:      # taglia la firma in altezza
        y = sy0 - th if sy0 - th >= 0 else im.height - th
    if y + th > sy0 and sx0 < x + tw < im.width:       # taglia la firma in larghezza
        x = sx0 - tw if sx0 - tw >= 0 else im.width - tw
    intera = x + tw >= im.width and y + th >= im.height
    im = im.crop((x, y, x + tw, y + th))
    # se il ritaglio ha tolto la firma la si riscrive sull'anteprima (in proporzione all'anteprima)
    if not intera:
        im = disegna_firma(im)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im.save(dst, quality=85, optimize=True, progressive=True, exif=exif_firma().tobytes())


OG_VERSIONE = 'firma-3'  # cambiarla rifà tutte le anteprime


def og():
    prima = leggi_impronte(os.path.join(ROOT, '_data', 'og.yml'))
    pages = []
    for p in sorted(glob.glob(os.path.join(ROOT, '_posts', '*.md'))):
        slug = re.sub(r'^\d{4}-\d{2}-\d{2}-', '', os.path.splitext(os.path.basename(p))[0])
        pages.append((p, f'/blog/{slug}/', slug))
    pages.append((os.path.join(ROOT, 'fotografia', 'index.html'), '/fotografia/', 'fotografia'))
    data = {}
    for p, url, name in pages:
        fm = front_matter(p)
        cover = fm.get('og_copertina') or fm.get('copertina')
        if not cover:
            continue
        src = os.path.join(ROOT, cover.lstrip('/'))
        if not os.path.exists(src):
            continue
        dst = os.path.join(OG, name + '.jpg')
        focus = fm.get('og_fuoco') or ('' if fm.get('og_copertina') else fm.get('copertina_fuoco'))
        k = impronta(src, focus, OG_VERSIONE)
        if not os.path.exists(dst) or prima.get(url) != k:
            og_image(src, focus, dst)
            print('anteprima', site_path(dst))
        data[url] = {'img': site_path(dst), 'k': k}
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
               '# Per ogni foto: larghezza (w), altezza (h), formato (r), miniature da 600 (m), 900 (n) e 1200 px (l),\n'
               '# impronta del contenuto (k) per sapere se la foto è cambiata.\n')
    ogd = og()
    write_yaml(os.path.join(ROOT, '_data', 'og.yml'), ogd,
               '# Generato da strumenti/miniature.py: anteprima 1200x630 per la condivisione di ogni pagina\n'
               '# (img) e impronta della foto di partenza (k).\n')
    print(f'{len(foto)} foto, {len(ogd)} anteprime per la condivisione')
