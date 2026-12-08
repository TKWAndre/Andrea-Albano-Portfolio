# Come proseguire il lavoro su portfolio, blog e foto

Questo file basta per riprendere il lavoro da zero, anche con un altro account o un'altra persona (o un'altra sessione di Claude). Leggilo tutto prima di toccare qualcosa.

Ultimo aggiornamento: 8 dicembre 2026.

## 1. Dove sta tutto

| Cosa | Dove |
| --- | --- |
| Sito (portfolio, blog, foto) | Questo repository, ramo `main`. Online su https://tkwandre.github.io/Andrea-Albano-Portfolio/ |
| Pubblicazione | Automatica: GitHub Pages ricostruisce il sito a ogni modifica di `main` (un paio di minuti) |
| Testi della home (lavori, percorso, setup) | `assets/js/data.js`, traduzioni inglesi in `assets/js/i18n.js` |
| Post del blog | `_posts/`, guida in [COME-SCRIVERE-UN-POST.md](COME-SCRIVERE-UN-POST.md) |
| Foto del portfolio fotografico | `assets/img/fotografia/`, nome `NN-luogo-soggetto.webp`: la pagina `/fotografia/` le mostra da sola in ordine di nome |
| Foto del blog | `assets/img/blog/<nome-post>/` |
| Script per le foto | `strumenti/` (copia di sicurezza, vedi sezione 3) |
| Diritti sulle foto | `LICENSE.md` |

Fuori dal repository, nella cartella condivisa del progetto Claude (`/mnt/project-files/andrea-albano/`):

| Cosa | Dove |
| --- | --- |
| Foto e video originali ricevuti in chat | `originali/` (nomi come `884f8609-image.jpg`) |
| Script per le foto, versione di lavoro | `blog-strumenti/` |
| Foto pronte per Instagram e TikTok | `social/nara/instagram/` e `social/nara/tiktok/` |
| Bozze dei testi del blog | `blog-bozze/` |
| Anteprime e screenshot | `blog-anteprima/`, `portfolio-anteprima/` |
| Strumenti per il montaggio video | `strumenti-video/` (ha il suo `LEGGIMI.md`) |

Se la cartella del progetto non fosse più raggiungibile, il repository resta comunque completo: le foto pubblicate sono già dentro, e gli script sono in `strumenti/`. Mancherebbero solo gli originali ad alta risoluzione, che Andrea ha anche sul telefono e sulla fotocamera.

## 2. Come si fa una modifica

1. Parti sempre da `main` aggiornato: `git fetch origin main && git checkout -B <ramo> origin/main`.
2. Modifica i file.
3. Prova il sito in locale (vedi sotto) e controlla le pagine toccate, anche da telefono.
4. Commit, push del ramo, pull request verso `main`.
5. Andrea ha autorizzato Claude a unire da solo le proprie pull request su questo repository e a dirgli dopo cosa è andato online. Per contenuti delicati (per esempio una foto in cui compare sua moglie) si chiede prima.

**Prova in locale.** Serve Ruby. Copia `strumenti/Gemfile-prova-locale` come `Gemfile` in una cartella fuori dal repository, poi:

```
bundle install
bundle exec jekyll build -s <cartella-del-repository> -d <uscita>/Andrea-Albano-Portfolio
python3 -m http.server 8124 --directory <uscita>
```

e apri http://localhost:8124/Andrea-Albano-Portfolio/. Attenzione: dentro una stringa Liquid non scrivere mai `{%` letterale, il build si rompe.

## 3. Come si lavorano le foto

Gli script sono in Python con Pillow e numpy.

- `grade.py`: ritocco leggero del sito (apre le ombre, curva a S, ombre fredde e luci calde). Si usa solo se la foto ne ha bisogno.
- `esempio-lotto-*.py`: un esempio per ogni lotto già pubblicato. `esempio-lotto-nara-2.py` rigenera le 24 foto del portfolio di Nara e quelle del post: per un lotto nuovo si copia e si adatta.
- `firma.py`: **va lanciato su ogni foto nuova prima di pubblicarla.** Lato lungo massimo 1600 px, scritta discreta "© Andrea Albano" in basso a destra in Inter, copyright e autore nei dati EXIF. Salta i file già firmati.
- `look_social.py` e `social-nara.py`: versione per i social, con un look più deciso (contrasto, colori d'autunno caldi, vignettatura leggera). Esce in 1080×1350 con cornice crema per Instagram e 1080×1920 con sfondo sfocato per TikTok.

Andrea lavora da iPhone e non apre i file zip: le foto per i social vanno mandate una per una.

Controlli su ogni foto, sempre:

- foto scattate solo da Andrea;
- volti riconoscibili di estranei tagliati o evitati, targhe sfocate;
- dei doppioni o delle foto troppo simili si tiene la più bella (per trovarli si confronta un'impronta 16×16 delle immagini);
- foto iPhone: girarle con `ImageOps.exif_transpose`; video iPhone in HDR: convertirli con tonemap a 1080p, senza audio.

## 4. Regole da rispettare sempre

Sono scelte esplicite di Andrea, non gusti.

- Rispondere e scrivere in **italiano**. Essere critici ma costruttivi, con una soluzione pratica.
- **Sua figlia non compare mai**: controllare ogni foto e ogni fotogramma. Si può dire che c'è una figlia o un passeggino, senza mostrarla e senza dettagli personali. Lo stesso riserbo vale per la moglie.
- **Mai inventare fatti o ricordi** nei testi in prima persona. Si scrive solo ciò che si vede nelle foto e ciò che Andrea ha raccontato. Le domande per lui vanno in commenti nascosti `{% comment %} ANDREA: ... {% endcomment %}`.
- Nel blog **nessun nome di azienda** (datori di lavoro compresi), niente soldi né questioni di lavoro private. Le piattaforme social si possono nominare.
- **Mai il font Bricolage Grotesque**, né qui né altrove.
- Le grafiche devono essere veri disegni (Canva), non composizioni di sole forme geometriche.
- Niente piani, calendari o liste di riprese se non li chiede lui.
- Nessun indirizzo email nei file del repository: per i contatti si rimanda al modulo del sito.

## 5. Stato al 8 dicembre 2026

Online e funzionante:

- home con lavori, percorso, setup e sezione "Dal blog", in italiano e inglese;
- il negozio online raccontato come caso studio, con i numeri reali approvati da Andrea (visite e ordini) e la lezione imparata; il fatturato non è pubblicato;
- blog con il diario del Giappone, tre racconti, "I cervi di Nara" e il Todai-ji;
- pagina Fotografia con 24 foto di Nara, tutte firmate;
- protezione delle foto (firma, EXIF, `LICENSE.md`, blocco del tasto destro);
- contatti: Instagram, TikTok, Twitch, LinkedIn, GitHub. Facebook no, perché non lo usa.

## 6. Cosa resta da fare

In ordine di utilità per chi cerca lavoro:

1. **Un video finito** da mostrare nella sezione Lavori: è la mancanza più grave del portfolio. Il primo video del Giappone è il candidato naturale.
2. **YouTube**: il canale giusto è @AndreAlbano.mp4 ma non ha ancora video. Si collega al sito il giorno in cui esce il primo.
3. **Contenuti migliori con un numero vero**: chiedere ad Andrea i due o tre post o video di cui è più fiero, da mettere nei Lavori con il risultato (per esempio le visualizzazioni su TikTok).
4. **Setup live**: uno screenshot di una diretta con overlay e avvisi ben visibili, per la scheda del setup.
5. **Copertine dei tre racconti** del blog: servono gli originali ad alta risoluzione.
6. **Domande aperte su Nara**: cos'è la colonna dorata, se sono entrati nel Todai-ji, se hanno dato i biscotti ai cervi.
7. **Gestione dei social**: Andrea vuole che Claude scriva e pubblichi per lui. Serve collegare i suoi profili personali a Metricool come nuovo brand (oggi c'è solo il negozio). Le bio non si possono cambiare dall'esterno: si scrivono e le incolla lui. Da riprendere a Milano.
8. Le versioni non firmate delle foto restano nella cronologia pubblica di GitHub: per toglierle bisognerebbe riscriverla, cosa da decidere con Andrea.
