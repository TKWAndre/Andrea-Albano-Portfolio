/*
  CONTENUTI DEL SITO
  ------------------
  Qui ci sono i lavori, il percorso e i testi in inglese.
  Per aggiungere un lavoro: copia un blocco dentro WORKS e cambia i testi.
  Ogni testo ha la versione italiana (it) e inglese (en).
  Ruoli possibili: "smm", "video", "content", "live", "web".

  VIDEO IN UN LAVORO (facoltativo): aggiungi al blocco una riga "video".
    Da YouTube:   video: { youtube: "dQw4w9WgXcQ" }          (il codice dopo "v=" o dopo "youtu.be/";
                  va bene anche il link intero, per esempio "https://youtu.be/dQw4w9WgXcQ")
    Short o Reel: video: { youtube: "dQw4w9WgXcQ", vertical: true }
    File nel sito: video: { src: "assets/video/nome.mp4", poster: "assets/img/nome.webp" }
  La copertina del lavoro resta quella di "cover". Il video di YouTube si carica
  solo quando il visitatore preme play, dal dominio senza cookie (youtube-nocookie.com).
  Se c'è un video, la scheda mostra il tasto play e "status" va messo a "live".
*/

window.SITE_DATA = {
  roles: {
    smm: { it: "Social Media", en: "Social Media" },
    video: { it: "Video editing", en: "Video editing" },
    content: { it: "Contenuti", en: "Content" },
    live: { it: "Live", en: "Live" },
    web: { it: "Web", en: "Web" }
  },

  works: [
    {
      id: "gaiacoords",
      roles: ["smm", "content", "web"],
      year: "2026",
      status: "live",
      cover: { type: "image", src: "assets/img/gaiacoords/cover.webp" },
      fit: "contain",
      gallery: [
        "assets/img/gaiacoords/tshirt-japan-serenity.webp",
        "assets/img/gaiacoords/felpa-saint-tropez.webp",
        "assets/img/gaiacoords/tshirt-milano.webp",
        "assets/img/gaiacoords/cappellino-pink-wave.webp",
        "assets/img/gaiacoords/cappellino-logo.webp"
      ],
      title: { it: "GaiaCoords", en: "GaiaCoords" },
      kicker: { it: "Caso studio · un brand costruito da zero", en: "Case study · a brand built from scratch" },
      summary: {
        it: "Nel 2026 ho costruito da solo un brand streetwear online: nome, identità, sito, SEO, social e campagne su Meta. Le vendite sono rimaste sotto le attese, e lo dico chiaramente. In 9 mesi: 18.652 visite al sito e 29 ordini. Dai social sono arrivate 12.290 visite, ma solo 2 ordini. È il progetto che mi ha insegnato di più. L'ho chiuso a dicembre 2026.",
        en: "In 2026 I built an online streetwear brand on my own: name, identity, website, SEO, social media and Meta campaigns. Sales stayed below expectations, and I say so plainly. In 9 months: 18,652 website visits and 29 orders. Social media brought 12,290 visits, but only 2 orders. It is the project that taught me the most. I closed it in December 2026."
      },
      lesson: {
        it: "<b>Cosa ho imparato.</b> Ho creato il brand senza prima fare una strategia e un'analisi di mercato, dando troppo spazio alla fantasia e all'entusiasmo. Anche le campagne Meta, per la maggior parte del tempo, erano impostate male. L'ho capito a mie spese, e poi con un corso: avevo sbagliato il metodo.",
        en: "<b>What I learned.</b> I created the brand without a strategy or a market analysis first, and let imagination and enthusiasm lead too much. The Meta campaigns were also set up badly for most of the time. I found out the hard way, and then through a course: my method was wrong."
      },
      points: {
        it: ["Brand identity e logo", "Sito creato da zero, con SEO", "Contenuti e gestione dei social", "Campagne Meta Ads", "Ordini, clienti e assistenza"],
        en: ["Brand identity and logo", "Website built from scratch, with SEO", "Content and social media management", "Meta Ads campaigns", "Orders, customers and support"]
      },
    },
    {
      id: "personal-brand",
      roles: ["smm", "content"],
      year: "2026",
      status: "live",
      cover: { type: "image", src: "assets/img/new/andrea-duo.webp" },
      gallery: [
        "assets/img/new/andrea-duo.webp",
        "assets/img/new/andrea-bn.webp",
        "assets/img/new/andrea-cover.webp",
        "assets/img/new/andrea-avatar.webp"
      ],
      title: { it: "Carosello personal brand", en: "Personal brand carousel" },
      kicker: { it: "Instagram · grafica e copy", en: "Instagram · design and copy" },
      summary: {
        it: "Un carosello Instagram che presenta i miei quattro ruoli, con un tono professionale ma simpatico. Stesso scatto, quattro look diversi.",
        en: "An Instagram carousel that introduces my four roles, with a tone that is professional but friendly. One shot, four different looks."
      },
      points: {
        it: ["Concept e struttura delle slide", "Trattamento colore coerente", "Copy breve, pensato per lo scroll"],
        en: ["Concept and slide structure", "Consistent colour treatment", "Short copy, made for scrolling"]
      }
    },
    {
      id: "japan",
      roles: ["video", "content"],
      year: "2026",
      status: "soon",
      cover: { type: "japan", label: "日本" },
      // Quando il vlog esce su YouTube: togli le due barre qui sotto, metti il codice
      // (o il link) del video, cambia status da "soon" a "live" e togli "· in montaggio"
      // / "· in the edit" dal kicker qui sotto.
      // video: { youtube: "CODICE-DEL-VIDEO" },
      title: { it: "Giappone in famiglia", en: "Japan with the family" },
      kicker: { it: "Vlog di viaggio · in montaggio", en: "Travel vlog · in the edit" },
      summary: {
        it: "Due settimane in Giappone, dal 23 novembre al 7 dicembre: di giorno con la famiglia, di sera da solo in città. Girato con Olympus OM-D E-M10 Mark IV, iPhone 15 e DJI Mic Mini, montato in DaVinci Resolve.",
        en: "Two weeks in Japan, from 23 November to 7 December: daytime with the family, evenings alone in the city. Shot on an Olympus OM-D E-M10 Mark IV and iPhone 15 with a DJI Mic Mini, edited in DaVinci Resolve."
      },
      points: {
        it: ["Vlog lungo per YouTube", "Short verticali per Reels e TikTok", "Sottotitoli in inglese"],
        en: ["Long-form vlog for YouTube", "Vertical shorts for Reels and TikTok", "English subtitles"]
      }
    },
    {
      id: "live-setup",
      roles: ["live"],
      year: "2026",
      status: "live",
      cover: { type: "live", label: "ON AIR" },
      title: { it: "Setup per le dirette", en: "Live stream setup" },
      kicker: { it: "Audio, video e regia", en: "Audio, video and live production" },
      summary: {
        it: "Preparo il setup per andare in diretta senza sorprese: camere, audio pulito, OBS, overlay, donazioni e test della connessione. Anni di supporto tecnico mi hanno insegnato a risolvere i problemi prima che li veda il pubblico.",
        en: "I set up everything needed to go live without surprises: cameras, clean audio, OBS, overlays, donations and connection tests. Years of tech support taught me to fix problems before the audience sees them."
      },
      points: {
        it: ["Configurazione di OBS: scene, sorgenti ed encoder", "Overlay, alert, donazioni e chat", "Checklist e diretta di prova prima di andare in onda"],
        en: ["OBS configuration: scenes, sources and encoder", "Overlays, alerts, donations and chat", "Checklist and test stream before going live"]
      },
      link: { href: "#setup", it: "Vedi lo schema", en: "See the diagram" }
    },
    {
      id: "this-site",
      roles: ["web"],
      year: "2026",
      status: "live",
      cover: { type: "image", src: "assets/img/works/portfolio.webp" },
      title: { it: "Questo portfolio", en: "This portfolio" },
      kicker: { it: "HTML, CSS e JavaScript", en: "HTML, CSS and JavaScript" },
      summary: {
        it: "Il sito che stai guardando: niente framework, bilingue, interattivo e leggero. Il codice è pubblico su GitHub.",
        en: "The site you are looking at: no frameworks, bilingual, interactive and lightweight. The code is public on GitHub."
      },
      points: {
        it: ["Timeline e color grading interattivi", "Ottimizzato per telefono", "Pubblicato con GitHub Pages"],
        en: ["Interactive timeline and colour grading", "Built for mobile", "Published with GitHub Pages"]
      },
      link: { href: "https://github.com/TKWAndre/Andrea-Albano-Portfolio", it: "Codice su GitHub", en: "Code on GitHub" }
    }
  ],

  /* Percorso: start/end sono anni con decimali (2023.25 = aprile 2023).
     end: null vuol dire "in corso". track: "work", "project" o "study". */
  timeline: [
    {
      track: "study", start: 2013.5, end: 2015.5, clipStart: 2009,
      title: { it: "Diploma tecnico", en: "Technical diploma" },
      org: "ITTL “Caio Duilio”, Messina",
      when: { it: "2009 – 2015", en: "2009 – 2015" },
      text: {
        it: "Istituto Tecnico Trasporti e Logistica. Il primo contatto serio con computer e tecnologie della comunicazione.",
        en: "Technical Institute of Transport and Logistics. My first serious contact with computers and communication technology."
      }
    },
    {
      track: "work", start: 2018.58, end: 2019.58,
      short: "Sales",
      title: { it: "Sales Assistant", en: "Sales Assistant" },
      org: "Fratelli Rossetti, Scalo Milano",
      when: { it: "ago 2018 – lug 2019", en: "Aug 2018 – Jul 2019" },
      text: {
        it: "Vendita, cassa, magazzino e report giornalieri. Qui ho imparato a leggere le persone in pochi secondi.",
        en: "Sales, till, stock and daily reports. This is where I learned to read people in seconds."
      }
    },
    {
      track: "work", start: 2019.8, end: 2023.16,
      title: { it: "Customer Care · Back Office", en: "Customer Care · Back Office" },
      org: { it: "Mooney S.p.A., Milano", en: "Mooney S.p.A., Milan" },
      when: { it: "ott 2019 – feb 2023", en: "Oct 2019 – Feb 2023" },
      text: {
        it: "Back office nazionale: ticket tecnici, configurazione dei terminali, assistenza hardware e software, report sulle prestazioni.",
        en: "Nationwide back office: tech tickets, terminal configuration, hardware and software support, performance reports."
      }
    },
    {
      track: "work", start: 2023.26, end: 2026.57,
      title: { it: "Merchant Support Representative", en: "Merchant Support Representative" },
      org: { it: "Satispay S.p.A., Milano", en: "Satispay S.p.A., Milan" },
      when: { it: "apr 2023 – lug 2026", en: "Apr 2023 – Jul 2026" },
      text: {
        it: "Onboarding e supporto agli esercenti su Freshdesk, attivazioni outbound, controlli di qualità e lavoro con il team prodotto.",
        en: "Merchant onboarding and support on Freshdesk, outbound activations, quality checks and work with the product team."
      }
    },
    {
      track: "study", start: 2024.2, end: 2024.32, cert: "assets/img/certs/english-80h.webp",
      short: "EN",
      title: { it: "Inglese professionale · 80 ore", en: "Professional English · 80 hours" },
      org: { it: "Corso di lingua", en: "Language course" },
      when: { it: "apr 2024", en: "Apr 2024" },
      text: {
        it: "Comunicazione professionale e grammatica per il lavoro.",
        en: "Professional communication and grammar for the workplace."
      }
    },
    {
      track: "study", start: 2025.4, end: 2025.56, cert: "assets/img/certs/learnn-web-development.webp",
      cert2: "assets/img/certs/boolean-fundamentals.webp",
      short: "Web",
      title: { it: "Web development", en: "Web development" },
      org: "Learnn · Boolean",
      when: { it: "lug 2025", en: "Jul 2025" },
      text: {
        it: "Due certificazioni: HTML, CSS, JavaScript, responsive design, Bootstrap e Git.",
        en: "Two certificates: HTML, CSS, JavaScript, responsive design, Bootstrap and Git."
      }
    },
    {
      track: "project", start: 2026.17, end: 2026.93,
      short: "GaiaCoords",
      title: { it: "Fondatore di GaiaCoords", en: "Founder of GaiaCoords" },
      org: { it: "Progetto personale", en: "Personal project" },
      when: { it: "mar – dic 2026", en: "Mar – Dec 2026" },
      text: {
        it: "Brand e-commerce di abbigliamento: sito, brand identity, SEO, social e clienti. Tutto fatto da me. Chiuso a dicembre 2026.",
        en: "E-commerce clothing brand: website, brand identity, SEO, social media and customers. All done by me. Closed in December 2026."
      }
    },
    {
      track: "study", start: 2026.62, end: 2026.88,
      short: "SMM",
      title: { it: "Social Media Manager & Content Creator", en: "Social Media Manager & Content Creator" },
      org: { it: "Corso promosso da MAW S.p.A., Milano", en: "Course promoted by MAW S.p.A., Milan" },
      when: { it: "concluso nov 2026, con attestato", en: "completed Nov 2026, with certificate" },
      text: {
        it: "Strategia social, piano editoriale, creazione di contenuti e analisi dei risultati.",
        en: "Social strategy, editorial planning, content creation and performance analysis."
      }
    }
  ],

  /* Schema del setup: i nodi e le due modalità.
     Ogni nodo ha un testo e una lista di punti (points) mostrati al clic. */
  setup: {
    nodes: {
      cams: {
        icon: "cam",
        title: { it: "Olympus + iPhone 15", en: "Olympus + iPhone 15" },
        role: { it: "Camere", en: "Cameras" },
        text: {
          it: "Due camere, due usi: la mirrorless quando conta la qualità dell'immagine, l'iPhone quando serve essere leggeri e veloci.",
          en: "Two cameras, two jobs: the mirrorless when image quality matters, the iPhone when I need to be light and fast."
        },
        points: {
          it: ["Olympus OM-D E-M10 Mark IV", "Obiettivo 14-42mm per inquadrature larghe e vlog", "Obiettivo 40-150mm per dettagli e soggetti lontani", "iPhone 15 per riprese in 4K in movimento"],
          en: ["Olympus OM-D E-M10 Mark IV", "14-42mm lens for wide shots and vlogs", "40-150mm lens for details and distant subjects", "iPhone 15 for 4K footage on the move"]
        }
      },
      mic: {
        icon: "mic",
        title: { it: "DJI Mic Mini", en: "DJI Mic Mini" },
        role: { it: "Audio", en: "Audio" },
        text: {
          it: "Microfono wireless. Un video si perdona se è mosso, non se si sente male.",
          en: "Wireless mic. Viewers forgive shaky footage, never bad audio."
        },
        points: {
          it: ["Livelli controllati prima di ogni ripresa", "Voce pulita anche all'aperto", "Sincronizzazione tra audio e video"],
          en: ["Levels checked before every take", "Clean voice even outdoors", "Audio and video kept in sync"]
        }
      },
      support: {
        icon: "tripod",
        title: { it: "Cavalletti e supporti", en: "Tripods and supports" },
        role: { it: "Stabilità", en: "Stability" },
        text: {
          it: "Cavalletti e accessori per un'inquadratura ferma e ripetibile, in casa come in viaggio.",
          en: "Tripods and accessories for a steady, repeatable frame, at home and on the road."
        },
        points: {
          it: ["Inquadratura fissa per parlato e dirette", "Riprese da solo, senza operatore", "Attrezzatura che cresce progetto dopo progetto"],
          en: ["Locked-off frame for talking heads and streams", "Solo shooting, no operator needed", "Kit that grows project after project"]
        }
      },
      obs: {
        icon: "layers",
        title: { it: "OBS su Mac mini M4", en: "OBS on Mac mini M4" },
        role: { it: "Regia", en: "Control room" },
        text: {
          it: "Il centro della diretta. Configuro OBS da zero: chi va in onda deve solo premere un tasto.",
          en: "The heart of the stream. I configure OBS from scratch: whoever goes live only has to press one button."
        },
        points: {
          it: ["Scene e transizioni: intro, live, pausa, chiusura", "Sorgenti video, audio e condivisione schermo", "Bitrate, risoluzione ed encoder adatti alla connessione", "Collegamento alla piattaforma e diretta di prova"],
          en: ["Scenes and transitions: intro, live, break, outro", "Video, audio and screen-share sources", "Bitrate, resolution and encoder matched to the connection", "Platform connection and a test stream"]
        }
      },
      overlay: {
        icon: "frame",
        title: { it: "Overlay e alert", en: "Overlays and alerts" },
        role: { it: "Grafica", en: "Graphics" },
        text: {
          it: "La parte che fa sembrare una diretta un programma: grafiche coerenti con il brand e avvisi che compaiono al momento giusto.",
          en: "The part that makes a stream look like a show: on-brand graphics and alerts that appear at the right moment."
        },
        points: {
          it: ["Cornici, sottopancia e schermate di attesa", "Alert per nuovi iscritti e follower", "Colori e font allineati al brand"],
          en: ["Frames, lower thirds and waiting screens", "Alerts for new subscribers and followers", "Colours and fonts aligned with the brand"]
        }
      },
      community: {
        icon: "heart",
        title: { it: "Donazioni e chat", en: "Donations and chat" },
        role: { it: "Community", en: "Community" },
        text: {
          it: "Una diretta funziona se il pubblico partecipa. Preparo gli strumenti perché possa farlo, e sostenere chi trasmette.",
          en: "A stream works when the audience takes part. I set up the tools that let them do it, and support the streamer."
        },
        points: {
          it: ["Configurazione delle donazioni e dei relativi alert", "Obiettivi e barre di avanzamento a schermo", "Chat in sovrimpressione e regole di moderazione"],
          en: ["Donation setup with matching alerts", "On-screen goals and progress bars", "On-screen chat and moderation rules"]
        }
      },
      onair: {
        icon: "out",
        title: { it: "In onda", en: "On air" },
        role: { it: "Diretta", en: "Live" },
        text: {
          it: "Checklist prima di partire e supporto tecnico durante la diretta, per risolvere i problemi prima che li veda il pubblico.",
          en: "A pre-show checklist and tech support during the stream, to fix problems before the audience sees them."
        },
        points: {
          it: ["Test di connessione, audio e scene", "Titolo, copertina e descrizione della diretta", "Clip e short ricavati dalla registrazione"],
          en: ["Connection, audio and scene tests", "Stream title, thumbnail and description", "Clips and shorts cut from the recording"]
        }
      },
      resolve: {
        icon: "cut",
        title: { it: "DaVinci Resolve", en: "DaVinci Resolve" },
        role: { it: "Montaggio", en: "Editing" },
        text: {
          it: "Taglio, color, audio e sottotitoli. Lo stesso girato diventa un video lungo e più short verticali.",
          en: "Cutting, colour, audio and subtitles. The same footage becomes a long video and several vertical shorts."
        },
        points: {
          it: ["Montaggio e ritmo", "Color grading e pulizia dell'audio", "Sottotitoli in italiano e inglese"],
          en: ["Editing and pacing", "Colour grading and audio clean-up", "Italian and English subtitles"]
        }
      },
      out: {
        icon: "out",
        title: { it: "YouTube · Instagram · TikTok", en: "YouTube · Instagram · TikTok" },
        role: { it: "Pubblicazione", en: "Publishing" },
        text: {
          it: "Formato, copertina, titolo e orario giusti per ogni piattaforma.",
          en: "The right format, thumbnail, title and timing for each platform."
        },
        points: {
          it: ["Versione orizzontale e verticale", "Copertine e titoli", "Pubblicazione programmata"],
          en: ["Horizontal and vertical versions", "Thumbnails and titles", "Scheduled publishing"]
        }
      }
    },
    modes: {
      live: ["cams", "mic", "obs", "overlay", "community", "onair"],
      rec: ["cams", "mic", "support", "resolve", "out"]
    }
  }
};
