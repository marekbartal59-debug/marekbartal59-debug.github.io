/* Marek Bartal — lokálny sprievodca JARVIS a filter kníh.
   100 % lokálne: žiadne API, žiadne sledovanie, žiadne sieťové požiadavky. */
(function () {
  "use strict";

  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var LANG = (document.documentElement.lang || "sk").slice(0, 2).toLowerCase();
  if (LANG !== "de" && LANG !== "en") LANG = "sk";

  function scrollBehavior() { return reduceMotion ? "auto" : "smooth"; }

  /* ---------- 1. Filter kníh ---------- */
  function initFilter() {
    var bar = document.querySelector(".shop-filter");
    var cards = Array.prototype.slice.call(document.querySelectorAll(".book-card[data-category]"));
    if (!bar || !cards.length) return;
    var buttons = Array.prototype.slice.call(bar.querySelectorAll(".shop-filter-btn"));
    var timers = [];

    function setCard(card, index, show) {
      window.clearTimeout(timers[index]);
      if (show) {
        card.hidden = false;
        if (reduceMotion) { card.classList.remove("is-filtered-out"); return; }
        void card.offsetWidth;
        card.classList.remove("is-filtered-out");
      } else {
        card.classList.add("is-filtered-out");
        if (reduceMotion) { card.hidden = true; return; }
        timers[index] = window.setTimeout(function () { card.hidden = true; }, 200);
      }
    }

    function apply(filter) {
      buttons.forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-filter") === filter ? "true" : "false");
      });
      cards.forEach(function (card, i) {
        setCard(card, i, filter === "all" || card.getAttribute("data-category") === filter);
      });
    }

    buttons.forEach(function (b) {
      b.addEventListener("click", function () { apply(b.getAttribute("data-filter") || "all"); });
    });
    bar.hidden = false;
  }

  /* ---------- 2. JARVIS ---------- */
  var URL_TEEMILL = "https://marek-bartal.teemill.com";
  var URL_SPREAD = "https://marek-bartal.myspreadshop.net/all";
  var URL_SPREAD_ACC = "https://marek-bartal.myspreadshop.net/accessories";
  var URL_THREADLESS = "https://marekbartal.threadless.com/";
  var URL_PAYHIP = "https://payhip.com/u1795625803336839106032";
  var URL_YT = "https://www.youtube.com/@marekbartal";
  var URL_FB = "https://www.facebook.com/valusekvidovany";
  var URL_IG = "https://www.instagram.com/vidovanyduboovce/";

  var UI = {
    sk: {
      launcher: "JARVIS", launcherLabel: "Otvoriť sprievodcu JARVIS", title: "JARVIS — sprievodca stránkou",
      close: "Zavrieť sprievodcu", placeholder: "Napíšte napr. dubko, tričko, youtube…", send: "Opýtať sa",
      inputLabel: "Čo hľadáte na stránke?", topics: "Rýchle témy",
      greeting: "Ahoj! Som JARVIS, jednoduchý sprievodca po stránke Mareka. Pracujem len v tvojom prehliadači — nič neodosielam na internet a nesledujem ťa. Vyber tému alebo napíš, čo hľadáš.",
      fallback: "Tomu celkom nerozumiem. Skús napísať jedno slovo, napríklad: kniha, ukážka, tričko, youtube, 3D, kontakt.",
      you: "Ty", bot: "JARVIS", ext: "(otvorí sa v novom okne)"
    },
    de: {
      launcher: "JARVIS", launcherLabel: "JARVIS-Guide öffnen", title: "JARVIS — Seitenführer",
      close: "Guide schließen", placeholder: "Schreiben Sie z. B. Dubko, T-Shirt, YouTube…", send: "Fragen",
      inputLabel: "Was suchen Sie auf der Seite?", topics: "Schnellthemen",
      greeting: "Hallo! Ich bin JARVIS, der einfache Seitenführer auf Mareks Website. Ich arbeite nur in Ihrem Browser — ich sende nichts ins Internet und verfolge Sie nicht. Wählen Sie ein Thema oder schreiben Sie, was Sie suchen.",
      fallback: "Das habe ich nicht ganz verstanden. Versuchen Sie ein Wort, zum Beispiel: Buch, Vorschau, T-Shirt, YouTube, 3D, Kontakt.",
      you: "Sie", bot: "JARVIS", ext: "(öffnet in neuem Fenster)"
    },
    en: {
      launcher: "JARVIS", launcherLabel: "Open the JARVIS guide", title: "JARVIS — site guide",
      close: "Close the guide", placeholder: "Type e.g. dubko, t-shirt, youtube…", send: "Ask",
      inputLabel: "What are you looking for on this site?", topics: "Quick topics",
      greeting: "Hi! I am JARVIS, a simple guide to Marek's website. I work only in your browser — I send nothing to the internet and I do not track you. Pick a topic or type what you are looking for.",
      fallback: "I did not quite get that. Try one word, for example: book, preview, t-shirt, youtube, 3D, contact.",
      you: "You", bot: "JARVIS", ext: "(opens in a new window)"
    }
  }[LANG];

  /* Každá téma: kw = kľúčové slová (bez diakritiky, malými), t = texty podľa jazyka.
     Akcie: {to: "#id" | ".trieda"} = posun na sekciu, {href: "..."} = externý odkaz,
            {click: ".selektor"} = posun na sekciu a kliknutie na tlačidlo (napr. ukážka). */
  var TOPICS = [
    {
      id: "books",
      kw: ["kniha", "knihy", "knih", "knizk", "kniznic", "dubko", "oblacik", "obla", "bibi", "skalica", "holic", "rozpravk", "ebook", "e kn", "ekn", "kindle", "amazon", "payhip", "book", "books", "buch", "bucher", "buecher", "wolkchen", "woelkchen", "marchen", "maerchen", "fairy", "tale", "tales", "cloud", "read", "lesen", "citat"],
      sk: { quick: "Knihy a ukážky", text: "Moje knižky nájdeš v sekcii Knihy. E-knihy sú na Payhipe a pri každej knižke je tlačidlo Ukážka — môžeš si zadarmo prelistovať niekoľko strán. Hore môžeš knihy aj filtrovať podľa kategórie.",
        actions: [{ l: "Prejsť na knihy", to: "#knihy" }, { l: "Otvoriť ukážku", click: "#knihy .js-preview" }, { l: "E-knihy na Payhipe", href: URL_PAYHIP }] },
      de: { quick: "Bücher & Vorschau", text: "Meine Bücher finden Sie im Bereich Bücher. Die E-Books gibt es auf Payhip, und bei jedem Buch gibt es eine Vorschau — ein paar Seiten zum kostenlosen Blättern. Oben können Sie die Bücher auch nach Kategorie filtern.",
        actions: [{ l: "Zu den Büchern", to: "#knihy" }, { l: "Vorschau öffnen", click: "#knihy .js-preview" }, { l: "E-Books auf Payhip", href: URL_PAYHIP }] },
      en: { quick: "Books & previews", text: "You can find my books in the Books section. The e-books are on Payhip, and every book has a Preview button so you can flip through a few pages for free. You can also filter the books by category at the top.",
        actions: [{ l: "Go to the books", to: "#knihy" }, { l: "Open a preview", click: "#knihy .js-preview" }, { l: "E-books on Payhip", href: URL_PAYHIP }] }
    },
    {
      id: "preview",
      kw: ["ukazka", "ukazky", "ukaz", "nahlad", "prelist", "prelistovat", "preview", "previews", "sample", "peek", "vorschau", "leseprobe", "blattern", "blaettern", "stranky"],
      sk: { text: "Pri každej knižke je tlačidlo Ukážka — otvorí sa okno so štyrmi stranami na prelistovanie, zadarmo.",
        actions: [{ l: "Otvoriť ukážku", click: "#knihy .js-preview" }, { l: "Prejsť na knihy", to: "#knihy" }] },
      de: { text: "Bei jedem Buch gibt es eine Vorschau — es öffnet sich ein Fenster mit vier Seiten zum kostenlosen Blättern.",
        actions: [{ l: "Vorschau öffnen", click: "#knihy .js-preview" }, { l: "Zu den Büchern", to: "#knihy" }] },
      en: { text: "Every book has a Preview button — a window opens with four pages you can flip through for free.",
        actions: [{ l: "Open a preview", click: "#knihy .js-preview" }, { l: "Go to the books", to: "#knihy" }] }
    },
    {
      id: "print",
      kw: ["tlacen", "tlacena", "tlacene", "tlacenu", "tlacenych", "lulu", "hardcover", "pevna", "pevnou", "viazba", "papier", "papierov", "gedruckt", "gedruckte", "hardcover", "printed", "paperback", "print book", "printed book"],
      sk: { quick: "Tlačené knihy (Lulu)", text: "Tlačené knihy s pevnou väzbou sú v obchode Lulu. Odkaz na Lulu nájdeš pri každej knižke v sekcii Knihy (tlačidlo Tlačená kniha).",
        actions: [{ l: "Prejsť na knihy", to: "#knihy" }, { l: "Ako nakupovať", to: ".shop-guide" }] },
      de: { quick: "Gedruckte Bücher (Lulu)", text: "Gedruckte Bücher mit festem Einband gibt es bei Lulu. Den Lulu-Link finden Sie bei jedem Buch im Bereich Bücher (Button für das gedruckte Buch).",
        actions: [{ l: "Zu den Büchern", to: "#knihy" }, { l: "So funktioniert der Einkauf", to: ".shop-guide" }] },
      en: { quick: "Printed books (Lulu)", text: "Hardcover printed books are available on Lulu. You will find the Lulu link on each book in the Books section (the printed book button).",
        actions: [{ l: "Go to the books", to: "#knihy" }, { l: "How to shop", to: ".shop-guide" }] }
    },
    {
      id: "gifts",
      kw: ["tricko", "tricka", "tric", "mikina", "mikin", "hrncek", "hrnc", "taska", "tasky", "darcek", "darcekov", "darceky", "eshop", "e shop", "shop", "obchod", "obchode", "kupit", "nakup", "nakupit", "nakupovat", "teemill", "spreadshirt", "spreadshop", "plys", "medvedik", "vankus", "oblecenie", "merch", "tshirt", "t shirt", "shirt", "hoodie", "mug", "mugs", "gift", "gifts", "buy", "bag", "clothing", "geschenk", "geschenke", "kleidung", "tasse", "tassen", "kaufen", "einkauf", "pullover", "201", "ponozka", "ponozky", "ponoziek", "ponozkach", "socks", "sock", "socken", "threadless", "doplnky", "doplnok", "klobuk", "klobuky", "siltovka", "siltovky", "batoh", "batohy", "accessories", "hut", "cap", "rucksack", "dubovce", "zahorie", "holic", "skalica", "slapky", "slapka", "slapiek", "slapkach", "sliders", "slider", "pool", "badelatschen", "latschen", "pantoffeln"],
      sk: { quick: "E-shop / 201 darčekov", text: "Tričká, mikiny, tašky a hrnčeky sú v obchode na Teemille a na Spreadshirte je 201 produktov (tričká, hrnčeky, plyšové medvedíky, vankúše…). Ponožky s mojimi 9 dizajnmi (pánske a dámske, veľkosti S/M/L) – Dubko a Obláčik, Záhorácky traktorista, Marek z Duboviec, Sila – Nikdy sa nevzdať, Obec Dubovce, Záhorie, Mesto Holíč, Mesto Skalica a Bibi a stratená hviezdička – sú v obchode na Threadless. Na Spreadshirte sú aj šľapky (Pool Sliders) pre pánov, dámy aj deti za 22,99 € s 5 dizajnmi: Marek z Duboviec, Sila – Nikdy sa nevzdať, Záhorácky traktorista, Dubko a Obláčik a Bibi a stratená hviezdička. Doplnky zo Spreadshirtu (klobúky, šiltovky, šľapky, batohy, tašky) nájdete v sekcii doplnkov. Tlačí sa na objednávku a platba aj doručenie prebiehajú u predajcu.",
        actions: [{ l: "Spreadshirt (201)", href: URL_SPREAD }, { l: "Accessoires (Spreadshirt)", href: URL_SPREAD_ACC }, { l: "Teemill", href: URL_TEEMILL }, { l: "Ponožky (Threadless)", href: URL_THREADLESS }, { l: "Šľapky (Spreadshirt)", to: "#slapky" }, { l: "Ako nakupovať", to: ".shop-guide" }, { l: "Sekcia e-shop", to: "#tricka" }] },
      de: { quick: "Shop / 201 Geschenke", text: "T-Shirts, Hoodies, Taschen und Tassen gibt es im Shop auf Teemill, und bei Spreadshirt sind es 201 Produkte (T-Shirts, Tassen, Plüschbären, Kissen …). Socken mit meinen 9 Designs (Herren und Damen, Größen S/M/L) – Dubko a Obláčik, Záhorácky traktorista, Marek z Duboviec, Sila – Nikdy sa nevzdať, Obec Dubovce, Záhorie, Mesto Holíč, Mesto Skalica und Bibi a stratená hviezdička – gibt es im Shop auf Threadless. Bei Spreadshirt gibt es auch Badelatschen (Pool Sliders) für Herren, Damen und Kinder für 22,99 € mit 5 Designs: Marek z Duboviec, Sila – Nikdy sa nevzdať, Záhorácky traktorista, Dubko a Obláčik und Bibi a stratená hviezdička. Spreadshirt-Accessoires (Hüte, Caps, Badelatschen, Rucksäcke, Taschen) finden Sie im Bereich Accessoires. Gedruckt wird auf Bestellung; Bezahlung und Versand erfolgen beim Anbieter.",
        actions: [{ l: "Spreadshirt (201)", href: URL_SPREAD }, { l: "Accessories (Spreadshirt)", href: URL_SPREAD_ACC }, { l: "Teemill", href: URL_TEEMILL }, { l: "Socken (Threadless)", href: URL_THREADLESS }, { l: "Badelatschen (Spreadshirt)", to: "#slapky" }, { l: "So funktioniert der Einkauf", to: ".shop-guide" }, { l: "Shop-Bereich", to: "#tricka" }] },
      en: { quick: "Shop / 201 gifts", text: "T-shirts, hoodies, bags and mugs are in the Teemill shop, and Spreadshirt has 201 products (t-shirts, mugs, teddy bears, pillows …). Socks with my 9 designs (men's and women's, sizes S/M/L) – Dubko a Obláčik, Záhorácky traktorista, Marek z Duboviec, Sila – Nikdy sa nevzdať, Obec Dubovce, Záhorie, Mesto Holíč, Mesto Skalica and Bibi a stratená hviezdička – are in the Threadless shop. Spreadshirt also has pool sliders for men, women and kids for €22.99 with 5 designs: Marek z Duboviec, Sila – Nikdy sa nevzdať, Záhorácky traktorista, Dubko a Obláčik and Bibi a stratená hviezdička. Spreadshirt accessories (hats, caps, pool sliders, backpacks, bags) are in the accessories section. Items are printed on demand; payment and delivery are handled by the seller.",
        actions: [{ l: "Spreadshirt (201)", href: URL_SPREAD }, { l: "Doplnky (Spreadshirt)", href: URL_SPREAD_ACC }, { l: "Teemill", href: URL_TEEMILL }, { l: "Socks (Threadless)", href: URL_THREADLESS }, { l: "Pool Sliders (Spreadshirt)", to: "#slapky" }, { l: "How to shop", to: ".shop-guide" }, { l: "Shop section", to: "#tricka" }] }
    },
    {
      id: "youtube",
      kw: ["youtube", "yt", "video", "videa", "videe", "kanal", "film", "filmy", "videos", "channel", "kanal", "clip"],
      sk: { quick: "YouTube a videá", text: "Videá z Duboviec a zo Záhoria nájdeš v sekcii YouTube a na mojom kanáli @marekbartal.",
        actions: [{ l: "Prejsť na videá", to: "#youtube" }, { l: "Kanál @marekbartal", href: URL_YT }] },
      de: { quick: "YouTube & Videos", text: "Videos aus Dubovce und dem Záhorie finden Sie im Bereich YouTube und auf meinem Kanal @marekbartal.",
        actions: [{ l: "Zu den Videos", to: "#youtube" }, { l: "Kanal @marekbartal", href: URL_YT }] },
      en: { quick: "YouTube & videos", text: "You can find videos from Dubovce and Záhorie in the YouTube section and on my channel @marekbartal.",
        actions: [{ l: "Go to the videos", to: "#youtube" }, { l: "Channel @marekbartal", href: URL_YT }] }
    },
    {
      id: "print3d",
      kw: ["3d", "3dtlac", "tlaciaren", "tlaciarne", "tlacim", "skener", "skenujem", "scan", "scanner", "scanning", "elegoo", "dielna", "printing", "printer", "3d print", "drucker", "scannen", "werkstatt", "workshop"],
      sk: { quick: "3D tlač", text: "V sekcii 3D tlač ukazujem, čo tlačím a skenujem v dielni. Ukážky z galérie nie sú na predaj.",
        actions: [{ l: "Prejsť na 3D tlač", to: "#3d-tlac" }, { l: "3D v e-shope", to: "#eshop-3d" }] },
      de: { quick: "3D-Druck", text: "Im Bereich 3D-Druck zeige ich, was ich in der Werkstatt drucke und scanne. Die Beispiele aus der Galerie stehen nicht zum Verkauf.",
        actions: [{ l: "Zum 3D-Druck", to: "#3d-tlac" }, { l: "3D im Shop", to: "#eshop-3d" }] },
      en: { quick: "3D printing", text: "In the 3D printing section I show what I print and scan in my workshop. The gallery examples are not for sale.",
        actions: [{ l: "Go to 3D printing", to: "#3d-tlac" }, { l: "3D in the shop", to: "#eshop-3d" }] }
    },
    {
      id: "contact",
      kw: ["kontakt", "kontaktny", "formular", "napisat", "napis", "napiste", "sprava", "spravu", "mail", "email", "e mail", "ozvat", "ozvi", "odpis", "contact", "message", "write", "form", "nachricht", "schreiben", "kontaktformular", "melden"],
      sk: { quick: "Kontaktný formulár", text: "Napísať mi môžeš cez kontaktný formulár v sekcii Kontakt alebo e-mailom. Rád odpíšem.",
        actions: [{ l: "Prejsť na formulár", to: "#kontaktny-formular" }, { l: "Sekcia Kontakt", to: "#kontakt" }] },
      de: { quick: "Kontaktformular", text: "Sie können mir über das Kontaktformular im Bereich Kontakt oder per E-Mail schreiben. Ich antworte gern.",
        actions: [{ l: "Zum Formular", to: "#kontaktny-formular" }, { l: "Bereich Kontakt", to: "#kontakt" }] },
      en: { quick: "Contact form", text: "You can write to me with the contact form in the Contact section or by email. I am happy to reply.",
        actions: [{ l: "Go to the form", to: "#kontaktny-formular" }, { l: "Contact section", to: "#kontakt" }] }
    },
    {
      id: "social",
      kw: ["facebook", "fb", "instagram", "insta", "ig", "social", "siete", "socialne", "sociale", "twitter", "sledovat", "follow", "folgen"],
      sk: { text: "Nájdeš ma na Facebooku, Instagrame aj na YouTube. Odkazy sú aj v sekcii Kontakt.",
        actions: [{ l: "Facebook", href: URL_FB }, { l: "Instagram", href: URL_IG }, { l: "YouTube", href: URL_YT }, { l: "Sekcia Kontakt", to: "#kontakt" }] },
      de: { text: "Sie finden mich auf Facebook, Instagram und YouTube. Die Links stehen auch im Bereich Kontakt.",
        actions: [{ l: "Facebook", href: URL_FB }, { l: "Instagram", href: URL_IG }, { l: "YouTube", href: URL_YT }, { l: "Bereich Kontakt", to: "#kontakt" }] },
      en: { text: "You can find me on Facebook, Instagram and YouTube. The links are also in the Contact section.",
        actions: [{ l: "Facebook", href: URL_FB }, { l: "Instagram", href: URL_IG }, { l: "YouTube", href: URL_YT }, { l: "Contact section", to: "#kontakt" }] }
    },
    {
      id: "planes",
      kw: ["lietadlo", "lietadla", "lietadl", "letec", "lietanie", "pilot", "plane", "planes", "flying", "aviation", "flug", "flugzeug", "flugzeuge", "fliegen"],
      sk: { text: "Lietadlá nájdeš v samostatnej sekcii.", actions: [{ l: "Prejsť na lietadlá", to: "#lietadla" }] },
      de: { text: "Die Flugzeuge finden Sie in einem eigenen Bereich.", actions: [{ l: "Zu den Flugzeugen", to: "#lietadla" }] },
      en: { text: "The aeroplanes have their own section.", actions: [{ l: "Go to the planes", to: "#lietadla" }] }
    },
    {
      id: "horses",
      kw: ["kon", "kone", "koni", "konik", "kone", "horse", "horses", "pferd", "pferde", "pony"],
      sk: { text: "Kone majú vlastnú sekciu.", actions: [{ l: "Prejsť na kone", to: "#kone" }] },
      de: { text: "Die Pferde haben einen eigenen Bereich.", actions: [{ l: "Zu den Pferden", to: "#kone" }] },
      en: { text: "The horses have their own section.", actions: [{ l: "Go to the horses", to: "#kone" }] }
    },
    {
      id: "tractors",
      kw: ["traktor", "traktory", "traktora", "pole", "tractor", "tractors", "field", "fields", "traktoren", "feld"],
      sk: { text: "Traktory a pole nájdeš v samostatnej sekcii.", actions: [{ l: "Prejsť na traktory", to: "#traktory" }] },
      de: { text: "Traktoren und Feld finden Sie in einem eigenen Bereich.", actions: [{ l: "Zu den Traktoren", to: "#traktory" }] },
      en: { text: "Tractors and the fields have their own section.", actions: [{ l: "Go to the tractors", to: "#traktory" }] }
    },
    {
      id: "drone",
      kw: ["dron", "drona", "drone", "drohne", "vyska", "vysky", "above", "oben"],
      sk: { text: "Dubovce z výšky — pohľad z dronu.", actions: [{ l: "Prejsť na dron", to: "#dron" }] },
      de: { text: "Dubovce von oben — der Blick aus der Drohne.", actions: [{ l: "Zur Drohne", to: "#dron" }] },
      en: { text: "Dubovce from above — the view from the drone.", actions: [{ l: "Go to the drone", to: "#dron" }] }
    },
    {
      id: "about",
      kw: ["marek", "o mne", "autor", "author", "about", "uber mich", "ueber mich", "dubovce", "dubov", "zahorie"],
      sk: { text: "Kto som, nájdeš v sekcii O mne.", actions: [{ l: "Prejsť na O mne", to: "#o-mne" }] },
      de: { text: "Wer ich bin, steht im Bereich Über mich.", actions: [{ l: "Zu Über mich", to: "#o-mne" }] },
      en: { text: "You can read who I am in the About section.", actions: [{ l: "Go to About me", to: "#o-mne" }] }
    },
    {
      id: "help",
      kw: ["ahoj", "cau", "caute", "dobry", "hello", "hi", "hey", "hallo", "servus", "pomoc", "pomoz", "help", "hilfe"],
      sk: { text: "Ahoj! Vyber si tému nižšie alebo napíš, čo hľadáš.", actions: [] },
      de: { text: "Hallo! Wählen Sie unten ein Thema oder schreiben Sie, was Sie suchen.", actions: [] },
      en: { text: "Hi! Pick a topic below or type what you are looking for.", actions: [] }
    }
  ];
  var QUICK = ["books", "print", "gifts", "youtube", "print3d", "contact"];

  function norm(s) {
    s = String(s || "").toLowerCase();
    try { s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) {}
    return s.replace(/[^a-z0-9]+/g, " ").replace(/^ | $/g, "");
  }

  function findTopic(query) {
    var q = norm(query);
    if (!q) return null;
    var tokens = q.split(" ");
    var best = null, bestScore = 0;
    TOPICS.forEach(function (topic) {
      var score = 0;
      topic.kw.forEach(function (kw) {
        var k = norm(kw);
        if (!k) return;
        if (k.indexOf(" ") !== -1) {
          if ((" " + q + " ").indexOf(" " + k + " ") !== -1) score = Math.max(score, k.length + 1);
          return;
        }
        for (var i = 0; i < tokens.length; i++) {
          var t = tokens[i];
          if (t === k) { score = Math.max(score, k.length + 1); break; }
          if (k.length >= 4 && t.indexOf(k) === 0) { score = Math.max(score, k.length); break; }
        }
      });
      if (score > bestScore) { best = topic; bestScore = score; }
    });
    return best;
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function initGuide() {
    var launcher = el("button", "jarvis-launcher", null);
    launcher.type = "button";
    launcher.id = "jarvis-launcher";
    launcher.setAttribute("aria-haspopup", "dialog");
    launcher.setAttribute("aria-expanded", "false");
    launcher.setAttribute("aria-controls", "jarvis-panel");
    launcher.setAttribute("aria-label", UI.launcherLabel);
    var icon = el("span", "jarvis-launcher-icon", "✦");
    icon.setAttribute("aria-hidden", "true");
    launcher.appendChild(icon);
    launcher.appendChild(el("span", "jarvis-launcher-text", UI.launcher));

    var panel = el("div", "jarvis-panel", null);
    panel.id = "jarvis-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "false");
    panel.setAttribute("aria-labelledby", "jarvis-title");
    panel.lang = LANG;
    panel.hidden = true;

    var head = el("div", "jarvis-head", null);
    var title = el("h2", "jarvis-title", UI.title);
    title.id = "jarvis-title";
    var closeBtn = el("button", "jarvis-close", "×");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", UI.close);
    head.appendChild(title);
    head.appendChild(closeBtn);

    var log = el("div", "jarvis-log", null);
    log.setAttribute("role", "log");
    log.setAttribute("aria-live", "polite");
    log.setAttribute("aria-relevant", "additions");

    var quick = el("div", "jarvis-quick", null);
    quick.setAttribute("role", "group");
    quick.setAttribute("aria-label", UI.topics);

    var form = el("form", "jarvis-form", null);
    form.setAttribute("role", "search");
    form.noValidate = true;
    var label = el("label", "jarvis-sr", UI.inputLabel);
    label.setAttribute("for", "jarvis-input");
    var input = el("input", "jarvis-input", null);
    input.type = "text";
    input.id = "jarvis-input";
    input.name = "jarvis-q";
    input.maxLength = 80;
    input.autocomplete = "off";
    input.placeholder = UI.placeholder;
    var send = el("button", "jarvis-send", UI.send);
    send.type = "submit";
    form.appendChild(label);
    form.appendChild(input);
    form.appendChild(send);

    panel.appendChild(head);
    panel.appendChild(log);
    panel.appendChild(quick);
    panel.appendChild(form);
    document.body.appendChild(launcher);
    document.body.appendChild(panel);

    var formVisible = false;
    function isOpen() { return !panel.hidden; }
    function updateAway() { launcher.classList.toggle("is-away", formVisible && !isOpen()); }
    function scrollLog() { log.scrollTop = log.scrollHeight; }

    function setOpen(open, focusBack) {
      panel.hidden = !open;
      launcher.setAttribute("aria-expanded", open ? "true" : "false");
      launcher.classList.toggle("is-open", open);
      updateAway();
      if (open) {
        if (!log.childNodes.length) say(UI.greeting, []);
        window.setTimeout(function () { input.focus(); scrollLog(); }, 0);
      } else if (focusBack) {
        launcher.focus();
      }
    }

    function targetOf(sel) {
      if (/^#[^\s.#\[:>+~]+$/.test(sel)) return document.getElementById(sel.slice(1));
      try { return document.querySelector(sel); } catch (e) { return null; }
    }

    function goTo(sel, thenClick) {
      var t = targetOf(sel);
      if (!t) return;
      if (window.matchMedia("(max-width: 699px)").matches) setOpen(false, false);
      var scrollTarget = thenClick ? (document.getElementById("knihy") || t) : t;
      if (thenClick) {
        var all = document.querySelector('.shop-filter-btn[data-filter="all"]');
        if (all && all.getAttribute("aria-pressed") !== "true") all.click();
      }
      scrollTarget.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
      if (thenClick) {
        window.setTimeout(function () { t.click(); }, reduceMotion ? 0 : 450);
      } else {
        if (!scrollTarget.hasAttribute("tabindex")) scrollTarget.setAttribute("tabindex", "-1");
        try { scrollTarget.focus({ preventScroll: true }); } catch (e) {}
      }
    }

    function buildAction(a) {
      if (a.href) {
        var link = el("a", "jarvis-action jarvis-action-ext", a.l + " ↗");
        link.href = a.href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.setAttribute("aria-label", a.l + " " + UI.ext);
        return link;
      }
      var sel = a.to || a.click;
      if (!targetOf(sel)) return null;
      var b = el("button", "jarvis-action", a.l);
      b.type = "button";
      b.addEventListener("click", function () { goTo(sel, !!a.click); });
      return b;
    }

    function say(text, actions, fromUser) {
      var msg = el("div", "jarvis-msg " + (fromUser ? "is-user" : "is-bot"), null);
      var who = el("span", "jarvis-who", fromUser ? UI.you : UI.bot);
      msg.appendChild(who);
      msg.appendChild(el("p", "jarvis-text", text));
      if (actions && actions.length) {
        var row = el("div", "jarvis-actions", null);
        actions.forEach(function (a) {
          var node = buildAction(a);
          if (node) row.appendChild(node);
        });
        if (row.childNodes.length) msg.appendChild(row);
      }
      log.appendChild(msg);
      scrollLog();
    }

    function answer(topic) {
      var t = topic[LANG];
      say(t.text, t.actions);
    }

    QUICK.forEach(function (id) {
      var topic = TOPICS.filter(function (x) { return x.id === id; })[0];
      var b = el("button", "jarvis-chip", topic[LANG].quick);
      b.type = "button";
      b.setAttribute("data-topic", id);
      b.addEventListener("click", function () {
        say(topic[LANG].quick, [], true);
        answer(topic);
      });
      quick.appendChild(b);
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = input.value.trim();
      if (!q) { input.focus(); return; }
      input.value = "";
      say(q, [], true);
      var topic = findTopic(q);
      if (topic) answer(topic);
      else say(UI.fallback, []);
      input.focus();
    });

    launcher.addEventListener("click", function () { setOpen(!isOpen(), true); });
    closeBtn.addEventListener("click", function () { setOpen(false, true); });
    document.addEventListener("keydown", function (e) {
      if ((e.key === "Escape" || e.key === "Esc") && isOpen()) {
        if (document.querySelector("dialog[open]")) return;
        setOpen(false, true);
      }
    });

    /* Keď je na mobile vidieť kontaktný formulár, plávajúce tlačidlo ustúpi,
       aby nezakrývalo tlačidlo Odoslať. */
    var contactForm = document.getElementById("kontaktny-formular");
    if (contactForm && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        formVisible = entries[0].isIntersecting;
        updateAway();
      }, { threshold: 0.01 }).observe(contactForm);
    }
  }

  function init() {
    initFilter();
    initGuide();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
