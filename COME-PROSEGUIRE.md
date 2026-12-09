# Come proseguire il lavoro su portfolio, blog e foto

Questo file basta per riprendere il lavoro da zero, anche con un altro account o un'altra persona (o un'altra sessione di Claude). Leggilo tutto prima di toccare qualcosa.

Ultimo aggiornamento: 9 dicembre 2026.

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
- `esempio-lotto-*.py`: un esempio per ogni lotto già pubblicato. `esempio-lotto-nara-2.py` rigenera le 23 foto del portfolio di Nara e quelle del post (la 24, doppione della copertina, è stata tolta anche dallo script): per un lotto nuovo si copia e si adatta.
- `firma.py`: **va lanciato su ogni foto nuova prima di pubblicarla.** Lato lungo massimo 1600 px, scritta discreta "© Andrea Albano" in basso a destra in Inter, copyright e autore nei dati EXIF. Salta i file già firmati. La funzione che disegna la firma la usa anche `miniature.py`.
- `miniature.py`: **va lanciato dopo `firma.py`, ogni volta che si aggiungono, cambiano o tolgono foto** (`python3 strumenti/miniature.py`). Dalle foto già firmate crea le miniature in `assets/mini/` (600 px; 900 px per le foto più larghe di 1000 px; 1200 px per quelle più larghe di 1300 px; WebP qualità 75; anche per le copertine dei lavori in `assets/img/works` e `assets/img/gaiacoords`), così telefono e computer scaricano solo la misura che serve; la foto intera si apre solo nel visore. Scrive anche `_data/foto.yml` (larghezza, altezza e formato di ogni foto: la pagina riserva lo spazio prima che la foto arrivi e non salta) e, per ogni post con `copertina` e per la pagina Fotografia, un'anteprima 1200×630 in `assets/og/` con l'elenco in `_data/og.yml` (è l'immagine che compare quando il link si condivide su WhatsApp o LinkedIn). Le anteprime sono firmate anche loro: se il ritaglio 1200×630 toglie la firma della foto, lo script la riscrive, e salva copyright e autore negli EXIF. Per usare un'altra foto come anteprima di una pagina si aggiungono al front matter `og_copertina:` (e se serve `og_fuoco: "50% 40%"`), come in `fotografia/index.html`. Salta quello che è già aggiornato (confronta un'impronta del contenuto, non la data del file: dopo un clone non rifà niente) e toglie le miniature delle foto che non ci sono più. Se una foto manca da `_data/foto.yml` il sito la mostra lo stesso, solo senza miniature.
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

## 5. Stato al 9 dicembre 2026

Online e funzionante:

- home con lavori, percorso, setup e sezione "Dal blog", in italiano e inglese; il percorso si legge anche come elenco sotto la timeline;
- il negozio online raccontato come caso studio, con i numeri reali approvati da Andrea (visite e ordini) e la lezione imparata; il fatturato non è pubblicato;
- blog con il post di apertura, il diario del Giappone, quattro racconti (il posto vuoto, il signore dei manga, la lavatrice, il caffè a Kinshicho) e "I cervi di Nara" con il Todai-ji;
- pagina Fotografia con 23 foto di Nara, tutte firmate (tolto un doppione della copertina);
- protezione delle foto (firma, EXIF, `LICENSE.md`, blocco del tasto destro);
- contatti: LinkedIn, Instagram, TikTok, Twitch, GitHub. Facebook no, perché non lo usa. GaiaCoords non è fra i contatti: è un lavoro, sta nei Lavori.

Cambiato con la pull request #15 (8 dicembre):

- **nessun indirizzo email nel sito**, nemmeno nella privacy: i contatti passano dal modulo; se l'invio fallisce, il messaggio rimanda a LinkedIn;
- **video nelle schede dei Lavori**: in `assets/js/data.js` si aggiunge al lavoro una riga `video: { youtube: "CODICE o link" }` (vanno bene anche il link intero di YouTube o di youtu.be), `video: { youtube: "CODICE", vertical: true }` per uno Short o un Reel, oppure `video: { src: "assets/video/nome.mp4", poster: "assets/img/nome.webp" }` per un file nel sito. Con il video si mette `status: "live"`. Il video si ferma quando si chiude la scheda;
- rivisti stile e animazioni dopo tre giri di revisione (codice, estetica, animazioni, usabilità): durate uguali in tutto il sito, scheda dei lavori che entra ed esce senza far saltare la pagina, ruoli e timeline più fluidi, copertina vera per "Questo portfolio", tasto EN anche nel blog (i post restano in italiano). Con "riduci movimento" attivo le animazioni si spengono.

Cambiato dopo (questo giro):

- miniature, formati e anteprime per la condivisione generate da `strumenti/miniature.py` (sezione 3): pagine molto più leggere, la pagina Fotografia non salta più mentre carica;
- la home, la scheda di Nara e la testata del blog usano foto diverse (prima era sempre lo stesso cervo);
- `?lang=en` nel link resta valido anche cambiando lingua; carte dei lavori con il titolo leggibile come intestazione dagli screen reader;
- descrizioni del blog fedeli a quello che c'è (diario e racconti del Giappone); Meta Ads al posto di Facebook fra gli strumenti, perché è citato nel caso studio;
- tolta dalla hero la riga con la macchina da scrivere ("Sono il tuo ..."): ripeteva i ruoli della riga sopra. Resta la riga fissa con i quattro ruoli; l'etichetta è "Live Setup" ovunque;
- anteprime per la condivisione firmate; la pagina Fotografia ha un'anteprima sua (l'acero rosso);
- nell'elenco del percorso ogni voce dice se è lavoro, formazione o progetto; in inglese le sedi dicono "Milan".

Pull request #17 e #18 (8 e 9 dicembre), audit, collaudo e un settimo giro di revisione:

- menu del telefono rifatto, scelta EN che resta anche nel blog, pagina 404 in italiano e inglese; axe 0 violazioni su tutte le pagine, Lighthouse home 97/100/96/100;
- in fondo a ogni post i link a tutti i post e alle foto; nel visore delle foto la pagina sotto resta ferma e Indietro chiude il visore;
- i contatori della home hanno il numero finale già nell'HTML (il conteggio è solo animazione);
- schermi molto larghi (da 1900 px) con contenuti più ampi e menu allineato; telefono in orizzontale più arioso.

Il sito è rifinito: i prossimi passi utili dipendono dal materiale e dalle risposte di Andrea (sezione 6). Per i giri di revisione: revisori su un modello leggero, solo quando c'è qualcosa di nuovo da controllare.

## 6. Cosa resta da fare

In ordine di utilità per chi cerca lavoro:

1. **Un video finito** da mostrare nella sezione Lavori: è la mancanza più grave del portfolio. Il primo video del Giappone è il candidato naturale; quando c'è, basta la riga `video:` in `data.js` (sezione 5).
2. **YouTube**: il canale giusto è @AndreAlbano.mp4 ma non ha ancora video. Si collega al sito il giorno in cui esce il primo.
3. **Contenuti migliori con un numero vero**: chiedere ad Andrea i due o tre post o video di cui è più fiero, da mettere nei Lavori con il risultato (per esempio le visualizzazioni su TikTok).
4. **Setup live**: uno screenshot di una diretta con overlay e avvisi ben visibili, per la scheda del setup.
5. **Copertine dei tre racconti** del blog: servono gli originali ad alta risoluzione. Oggi tre carte del blog ("Il posto vuoto", "La lavatrice", "Il signore dei manga") mostrano solo il nome del luogo e sembrano incomplete.
6. **Domande aperte su Nara**: cos'è la colonna dorata, se sono entrati nel Todai-ji, se hanno dato i biscotti ai cervi.
7. **Gestione dei social**: Andrea vuole che Claude scriva e pubblichi per lui. Serve collegare i suoi profili personali a Metricool come nuovo brand (oggi c'è solo il negozio). Le bio non si possono cambiare dall'esterno: si scrivono e le incolla lui. Da riprendere a Milano.
8. Le versioni non firmate delle foto restano nella cronologia pubblica di GitHub: per toglierle bisognerebbe riscriverla, cosa da decidere con Andrea.
9. **Miniature con la firma**: nelle carte del blog il ritaglio può tagliare la scritta "© Andrea Albano" della miniatura. Per ora va bene; se serve, `miniature.py` può ripetere la firma sulla miniatura.
10. **Foto più varie**: oggi il portfolio fotografico è tutto Nara. Un lotto di Tokyo (senza la figlia e senza il volto della moglie) darebbe alla home e alla pagina Fotografia più respiro.
11. **Da chiedere ad Andrea** (domande nate dalle revisioni, ancora senza risposta):
    - che lavoro cerca (dipendente o freelance, sede, da quando), per la riga in alto nella home;
    - se approva la frase finale del caso studio GaiaCoords;
    - se nel post "Perché apro questo blog" si possono togliere "lavorando come Social Media Manager" (oggi non lavora come SMM), "costi" e "mutuo" (regola: niente soldi nel blog). I testi dei post non si toccano senza il suo sì;
    - se la foto `asakusa-noi-due` (si vede il volto della moglie) resta nel diario;
    - se vuole un CV scaricabile (senza email né telefono) o il rimando a LinkedIn;
    - se MAW organizzava o finanziava il corso di Social Media Manager (oggi: "Corso promosso da MAW S.p.A."; in inglese è un calco);
    - le slide vere del carosello e il link al post;
    - se Twitch è attivo, e uno screenshot di OBS;
    - come raccontare il suo ruolo nella card "Questo portfolio";
    - se riscrivere la cronologia di git per togliere il vecchio indirizzo email (oltre alle foto non firmate del punto 8).
12. **Copertina del diario firmata due volte**: in `assets/img/blog/giappone/copertina.webp` la scritta "© Andrea Albano" è sovrapposta a una seconda firma spostata. Va rifatta dall'originale (lotto Asakusa) e rifirmata una volta sola, poi si rilancia `miniature.py`.
