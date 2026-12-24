// Générateur du site AUDICCOM (maquette). Usage : node build.mjs  -> écrit dans ./site
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync, readFileSync, copyFileSync, cpSync, existsSync, rmSync } from "node:fs";

// ---- À CONFIRMER AVEC LE CABINET (valeurs provisoires) ----
const C = {
  nom: "AUDICCOM",
  slogan: "La clef pour votre performance",
  // Pages de réseaux sociaux : coller l'adresse complète (https://…). Vide = icône non cliquable en maquette, masquée en ligne.
  facebook: "",
  linkedin: "",
  // Mentions affichées sous le logo du pied de page. Vide = libellé seul en maquette, ligne masquée en ligne.
  ifu: "",
  rccm: "",
  agrement: "", // numéro d'accréditation / habilitation FDFP
  horaires: "",
  tel: "+225 00 00 00 00 00",
  email: "contact@audiccom.com",
  adresse: "Immeuble Saphir Center, Cocody, Abidjan",
  bp: "01 BP 5536 Abidjan 01",
  whatsapp: "+225 00 00 00 00 00", // numéro WhatsApp Business du cabinet (PLACEHOLDER)
  url: "https://audiccom.com", // domaine définitif (indiqué par l'utilisateur ; pas encore branché sur le site)
  analytics: { ga4: "" }, // Google Analytics 4 : coller l'ID de mesure "G-XXXXXXXXXX" ici (vide = aucune mesure, aucune bannière)
  enLigne: false, // false = maquette : noindex + robots.txt "Disallow". Passer à true à la mise en production.
};
const PLACEHOLDER = /0 00 00 00 00/;
const telOk = !PLACEHOLDER.test(C.tel);
const digits = (t) => t.replace(/\D/g, "");

// ---------- Internationalisation : le français est la source, l'anglais vient d'un dictionnaire ----------
// Les pages sont générées deux fois (fr à la racine, en dans /en/). En anglais, chaque texte du HTML final est
// remplacé par sa traduction dans src/i18n-en.json (clé = texte français exact). Les textes sans traduction
// restent en français et sont listés à la fin du build.
let LANG = "fr";
const DICT_EN = JSON.parse(readFileSync("src/i18n-en.json", "utf8"));
const MISSING = new Set();
const dec = (x) => x.replace(/&amp;/g, "&");
const enc = (x) => x.replace(/&(?!amp;|#?\w+;)/g, "&amp;");
function trText(raw) {
  const m = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
  const core = m[2];
  if (!core || !/[A-Za-zÀ-ÿ]/.test(core)) return raw;
  const year = (core.match(/\b20\d\d\b/) || [""])[0];
  const out = core.split(" | ").map((p) => {
    const k = dec(p).replace(/\s+/g, " ").replace(/\b20\d\d\b/g, "{Y}");
    if (k in DICT_EN) return enc(DICT_EN[k]).replace(/\{Y\}/g, year);
    MISSING.add(k);
    return p;
  });
  return m[1] + out.join(" | ") + m[3];
}
function trTag(tag) {
  if (tag.startsWith("<!")) return tag;
  let t = tag.replace(/\b(aria-label|alt|title|aria-roledescription)="([^"]*)"/g, (_, a, v) => `${a}="${trText(v)}"`);
  if (/name="description"|property="og:(title|description)"/.test(t)) t = t.replace(/\bcontent="([^"]*)"/, (_, v) => `content="${trText(v)}"`);
  t = t.replace(/href="(contact\.html\?service=)([^"#]*)(#[^"]*)?"/, (_, p, v, h) => `href="${p}${encodeURIComponent(trText(decodeURIComponent(v)))}${h || ""}"`);
  return t;
}
const translateHtml = (html) => html.replace(/<(script|style)\b[\s\S]*?<\/\1>|<[^>]+>|[^<]+/g, (tok) => (/^<(script|style)\b/.test(tok) ? tok : tok[0] === "<" ? trTag(tok) : trText(tok)));

const OUT = "site";
mkdirSync(`${OUT}/assets`, { recursive: true });

// Menu principal : [page, libellé, sous-menu facultatif].
const NAV = [
  ["index.html", "Accueil"],
  ["index.html#services", "Services", [
    ["formation.html", "Formation"],
    ["audit.html", "Audit"],
    ["conseil-organisation.html", "Conseil & organisation"],
    ["commerce.html", "Commerce"],
    ["catalogue.html", "Catalogue des formations"],
  ]],
  ["financement-fdfp.html", "Financement FDFP"],
  ["partenaires-evenements.html", "Événements"],
  ["a-propos.html", "À propos", [
    ["a-propos.html", "Le cabinet"],
    ["mot-du-gerant.html", "Mot du Gérant"],
    ["faq.html", "Questions fréquentes"],
  ]],
];

// Icônes 3D : images de la bibliothèque 3dicons.co (licence CC0), détourées dans src/icones/.
const icone = (nom) => `<img class="i3d" src="assets/icones/${nom}.webp" alt="" width="400" height="400">`;
// Rôle dans le site -> fichier image
const ICONS = Object.fromEntries(Object.entries({
  audit: "audit", conseil: "conseil", formation: "formation", commerce: "commerce",
  check: "coche", fdfp: "financement", users: "personnes", project: "projet",
  calendar: "agenda", web: "ordinateur", handshake: "drapeau", cible: "cible",
  megaphone: "annonce", mic: "micro", lieu: "lieu",
}).map(([cle, fichier]) => [cle, icone(fichier)]));

const esc = (s) => s;
// ---------- Briques HTML réutilisées par les pages ----------
// Liste à coches.
const ul = (a) => `<ul class="check">${a.map((x) => `<li>${x}</li>`).join("")}</ul>`;
// Grille de cartes : [titre, texte, lien facultatif, icône].
const cards = (items, cols = 3) =>
  `<div class="grid g${cols}">${items
    .map(
      ([t, d, href, ico]) => `<${href ? "a href=\"" + href + "\"" : "div"} class="card${href ? " k-" + (href.match(/^(audit|conseil|formation|commerce)/) || [, ""])[1] : ""}">
      ${ico ? `<span class="ico">${ICONS[ico] || ico}</span>` : ""}<h3>${t}</h3><p>${d}</p>${href ? `<span class="more">En savoir plus →</span>` : ""}</${href ? "a" : "div"}>`
    )
    .join("")}</div>`;
// Carrousel de l'accueil : une diapositive d'introduction puis une par service.
const heroCarousel = () => {
  const slides = [
    ["formation", "formation", "Formation", "Formez vos équipes, en inter ou en intra-entreprise", "Qualité, ressources humaines, gestion de projet : des sessions concrètes, animées par des consultants-formateurs.", "formation.html", "Découvrir les formations"],
    ["audit", "audit", "Audit", "Un regard indépendant sur votre organisation", "Évaluation de vos processus et de vos pratiques, avec un plan d'actions priorisé.", "audit.html", "Voir l'offre d'audit"],
    ["conseil", "conseil", "Conseil & organisation", "Structurer pour mieux piloter", "Diagnostic, procédures, tableaux de bord : un accompagnement jusqu'à la mise en œuvre.", "conseil-organisation.html", "Voir l'accompagnement"],
    ["commerce", "commerce", "Commerce", "Développer votre activité commerciale", "Structuration de l'offre, outils de vente et suivi des résultats.", "commerce.html", "Voir l'appui commercial"],
    ["fdfp", "fdfp", "Financement", "Des formations finançables via le FDFP", "Cabinet habilité : nous vous aidons à vérifier votre situation avant l'inscription.", "financement-fdfp.html", "Comprendre le financement"],
    ["agenda", "calendar", "Agenda", "Séances de formation et événements", "Calendrier des sessions, partenaires et rendez-vous du cabinet.", "partenaires-evenements.html", "Voir l'agenda"],
  ];
  const n = slides.length + 1;
  // Photos de fond, une par diapositive, dans le même ordre (sources : src/fonds/SOURCES.txt).
  const fonds = `<div class="car-fonds" aria-hidden="true">${["accueil", "formation", "audit", "conseil", "commerce", "accueil", "agenda"].map((f, i) => `<img src="assets/fonds/${f}.jpg" alt=""${i ? "" : ' class="on"'}>`).join("")}</div>`;
  const first = `<div class="car-slide" data-acc="" role="group" aria-roledescription="diapositive" aria-label="1 sur ${n}"><div class="cs-text"><p class="kicker">Abidjan · Côte d'Ivoire</p>
<h1>La clef pour votre <em>performance</em>.</h1>
<p class="lead">Audit, conseil, formation et commerce : nous aidons les entreprises et les institutions à structurer leurs équipes et leurs méthodes.</p>
<div class="actions"><a class="btn btn-gold" href="contact.html">Demander un devis</a><a class="btn btn-ghost" href="formation.html">Voir les formations</a></div></div></div>`;
  const rest = slides.map(([acc, ico, k, t, d, href, lab], i) => `<div class="car-slide" data-acc="${acc}" role="group" aria-roledescription="diapositive" aria-label="${i + 2} sur ${n}"><div class="cs-text"><p class="kicker">${k}</p><h2 class="h1">${t}</h2><p class="lead">${d}</p><div class="actions"><a class="btn btn-gold" href="${href}">${lab}</a><a class="btn btn-ghost" href="contact.html">Demander un devis</a></div></div><span class="bigico" aria-hidden="true">${ICONS[ico]}</span></div>`);
  const dots = Array.from({ length: n }, (_, i) => `<button type="button" aria-label="Aller à la diapositive ${i + 1}"${i === 0 ? ' aria-current="true"' : ""}></button>`).join("");
  return `<header class="hero home car" aria-roledescription="carrousel" aria-label="À la une">${fonds}<div class="wrap"><div class="car-view" tabindex="0"><div class="car-track">${[first, ...rest].join("")}</div></div>
<div class="car-ctl"><div class="car-dots">${dots}</div></div></div></header>`;
};
// Étapes numérotées.
const steps = (items) =>
  `<ol class="steps">${items.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join("")}</ol>`;
// Questions / réponses dépliables. Les questions thématiques sont reprises sur la page FAQ.
let FAQS = [], MODULES = [];
const faq = (items, theme) => (theme && FAQS.push([theme, items]),
  `<div class="faq">${items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>`);
// Section de page : titre, contenu, variante de fond, surtitre, ancre.
const section = (title, inner, cls = "", kicker = "", id = "") =>
  `<section class="sec ${cls}"${id ? ` id="${id}"` : ""}><div class="wrap">${kicker ? `<p class="kicker">${kicker}</p>` : ""}${title ? `<h2>${title}</h2>` : ""}${inner}</div></section>`;
// Bandeau d'appel à l'action en bas de page.
const cta = (t = "Parlons de votre besoin", d = "Décrivez-nous votre situation : nous revenons vers vous avec une première orientation, sans engagement.") =>
  `<section class="cta"><div class="wrap"><div><h2>${t}</h2><p>${d}</p></div><div class="cta-btns"><a class="btn btn-gold" href="contact.html">Demander un devis</a><a class="btn btn-ghost" href="https://wa.me/${digits(C.whatsapp)}" rel="noopener" target="_blank">Écrire sur WhatsApp</a></div></div></section>`;
// Bandeau en tête de page ; « ico » affiche l'icône du service en décor.
const hero = (kicker, h1, lead, crumbs = "", extra = "", ico = "") =>
  `<header class="hero"><div class="wrap">${ico ? `<span class="hero-ico" aria-hidden="true">${ICONS[ico]}</span>` : ""}${crumbs}<p class="kicker">${kicker}</p><h1>${h1}</h1><p class="lead">${lead}</p>${extra}</div></header>`;
// Fil d'Ariane.
const crumbs = (...c) => `<nav class="crumbs" aria-label="Fil d'Ariane"><a href="index.html">Accueil</a>${c.map(([h, t]) => ` / ${h ? `<a href="${h}">${t}</a>` : `<span>${t}</span>`}`).join("")}</nav>`;
// Mise en page en deux colonnes : contenu + encadrés.
const split = (left, right) => `<div class="split"><div>${left}</div><aside>${right}</aside></div>`;
const side = (t, inner) => `<div class="panel"><h3>${t}</h3>${inner}</div>`;
const fdfpNote = `<div class="panel gold"><h3>Prise en charge FDFP</h3><p>Cabinet habilité par le FDFP : selon votre situation, tout ou partie de la formation peut être financée.</p><a class="more" href="financement-fdfp.html">Comment ça marche →</a></div>`;

// Bande de repères placée sous le carrousel : les preuves visibles sans effort.
const reperes = () => `<div class="reperes"><ul class="wrap">${[
  ["FDFP", "Cabinet habilité"],
  ["4 métiers", "Formation, audit, conseil, commerce"],
  ["Inter / intra", "Formations pour vos équipes"],
].map(([v, t]) => `<li><b>${v}</b><span>${t}</span></li>`).join("")}</ul></div>`;

// Carte d'accès. Google Maps n'est chargé qu'après un clic : aucun cookie tiers sans action du visiteur.
const carte = () => {
  const q = encodeURIComponent("Saphir Center, Cocody, Abidjan");
  return `<div class="carte" data-q="${q}"><div class="carte-vide"><span class="ico" aria-hidden="true">${ICONS.lieu}</span><p><b>${C.adresse}</b><br>${C.bp}</p><button class="btn btn-navy carte-btn" type="button">Afficher la carte</button><small>La carte est fournie par Google Maps, qui peut déposer des cookies.</small></div></div>
<p class="carte-lien"><a class="more" href="https://www.google.com/maps/search/?api=1&query=${q}" rel="noopener" target="_blank">Ouvrir l'itinéraire dans Google Maps →</a></p>`;
};

// ---------- MOT DU GÉRANT ----------
// Texte fourni par le cabinet (document « Mot du Gérant »). Nom du gérant : Marius YAMEOGO.
const MOT = [
  "Depuis plus de 20 ans, mon parcours se situe à la croisée de la direction d’entreprise, du conseil en organisation et de la formation.",
  "Avant de diriger AUDICCOM Sarl, j’ai occupé pendant près de quinze ans des fonctions de Directeur Général et de Directeur Technique dans l’industrie et le transport au Burkina Faso, et enrichi mon expérience en qualité et organisation en Tunisie et en France. J’interviens également en tant que formateur dans l’enseignement supérieur.",
  "Diplômé du CNAM de Paris et de l’Université SESAME de Tunis, formateur certifié IFC/LPI, avec toute l’équipe d’AUDICCOM, nous avons à cœur d’accompagner vos organisations dans leur quête de la performance et de transmettre des méthodes concrètes et éprouvées, aussi bien auprès des dirigeants que des équipes de travail.",
  "AUDICCOM dispose d’un vivier de consultants expérimentés dans ses différents domaines d’expertise, afin de couvrir l’ensemble des besoins de nos clients, qu’il s’agisse de formation, de conseil en organisation et management ou d’audit.",
  "Notre engagement : vous apporter des solutions pragmatiques et durables au service de votre croissance et du pilotage de votre performance.",
];
// Portrait (photo optimisée : src/gerant.jpg), réutilisé sur l'accueil et sur la page dédiée.
const portrait = () => `<figure class="portrait"><img src="assets/gerant.jpg" alt="Marius YAMEOGO, Gérant d'AUDICCOM Sarl" width="840" height="1050" loading="lazy"><figcaption><b>Marius YAMEOGO</b><span>Gérant, AUDICCOM Sarl</span></figcaption></figure>`;
// Extrait affiché sur l'accueil, avec renvoi vers la page complète.
const motExtrait = () => `<div class="mot">${portrait()}<div><p class="kicker">Mot du Gérant</p><h2>Votre performance, notre engagement</h2><blockquote><p>${MOT[0]}</p><p>${MOT[4]}</p></blockquote><a class="btn btn-navy" href="mot-du-gerant.html">Lire le mot du Gérant</a></div></div>`;
// Lettre complète de la page dédiée.
const motComplet = () => `<div class="mot mot-full">${portrait()}<article class="letter"><p class="salut">Chers clients et partenaires,</p>${MOT.map((p) => `<p>${p}</p>`).join("")}<p>Je vous remercie pour votre confiance.</p><p class="sign">AUDICCOM, la clef pour votre performance !</p><div class="actions"><a class="btn btn-gold" href="contact.html">Demander un devis</a><a class="btn btn-line" href="a-propos.html">Découvrir le cabinet</a></div></article></div>`;

const ga = () => C.analytics.ga4
  ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${C.analytics.ga4}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});gtag('js',new Date());gtag('config','${C.analytics.ga4}',{anonymize_ip:true});</script>`
  : "";
// Pied de page : identité, trois listes de liens, coordonnées, mentions.
// Icônes Facebook et LinkedIn du pied de page.
const reseaux = () => {
  const icones = [
    ["Facebook", C.facebook, '<path d="M14 8.5V6.8c0-.8.5-1 1-1h2V2.5h-2.9C11.300 2.500 10 4.3 10 6.700v1.8H7.500V12H10v9.500h4V12h2.800l.5-3.500z"/>'],
    ["LinkedIn", C.linkedin, '<path d="M4 9h3.800v12H4zM5.900 3a2.200 2.200 0 1 1 0 4.400 2.200 2.200 0 0 1 0-4.400zM10.500 9h3.600v1.700c.6-1 1.9-2 3.8-2 3 0 3.600 2 3.600 4.700V21h-3.800v-6.600c0-1.4-.3-2.6-1.8-2.6-1.6 0-1.900 1.2-1.900 2.700V21h-3.500z"/>'],
  ];
  const html = icones.map(([nom, url, forme]) => {
    const svg = `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">${forme}</svg>`;
    if (url) return `<a href="${url}" rel="noopener" target="_blank" aria-label="${nom}">${svg}</a>`;
    return C.enLigne ? "" : `<span role="img" aria-label="${nom} : page à venir" title="${nom} : page à venir">${svg}</span>`;
  }).join("");
  return html ? `<div class="reseaux">${html}</div>` : "";
};

// Informations légales et horaires du pied de page.
const infos = () => {
  const lignes = [["IFU", C.ifu], ["RCCM", C.rccm], ["Accréditation FDFP", C.agrement], ["Horaires", C.horaires]]
    .filter(([, v]) => v || !C.enLigne)
    .map(([t, v]) => `<dt>${t}</dt><dd>${v}</dd>`).join("");
  return lignes ? `<dl class="foot-infos">${lignes}</dl>` : "";
};

const pied = () => {
  const liens = (titre, items) => `<nav class="foot-col" aria-label="${titre}"><h2>${titre}</h2><ul>${items.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join("")}</ul></nav>`;
  // petite icône devant chaque coordonnée
  const ico = (p) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const lieu = ico('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>');
  const fixe = ico('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>');
  const mail = ico('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>');
  return `<footer class="foot"><div class="wrap fgrid">
<div class="foot-id"><a class="logo light" href="index.html"><img src="assets/logo.jpg" alt="" width="62" height="62"><span><b>${C.nom}</b><small>${C.slogan}</small></span></a>${infos()}</div>
${liens("Services", [["formation.html", "Formation"], ["audit.html", "Audit"], ["conseil-organisation.html", "Conseil &amp; organisation"], ["commerce.html", "Commerce"]])}
${liens("Formations", [["formation-management-qualite.html", "Management de la qualité"], ["formation-ressources-humaines.html", "Ressources humaines"], ["formation-gestion-de-projet.html", "Gestion de projet"], ["catalogue.html", "Catalogue des formations"], ["financement-fdfp.html", "Financement FDFP"]])}
${liens("Le cabinet", [["a-propos.html", "À propos"], ["mot-du-gerant.html", "Mot du Gérant"], ["partenaires-evenements.html", "Partenaires &amp; événements"], ["faq.html", "Questions fréquentes"], ["contact.html", "Contact"]])}
<div class="foot-col"><h2>Contact</h2><address><p>${lieu}<span>${C.adresse}<br>${C.bp}</span></p><p>${fixe}<a href="tel:${C.tel.replace(/\s/g, "")}">${C.tel}</a></p><p>${mail}<a href="mailto:${C.email}">${C.email}</a></p></address>${reseaux()}</div>
</div><div class="wrap legal"><span>© ${new Date().getFullYear()} ${C.nom} Sarl</span><a href="mentions-legales.html">Mentions légales et confidentialité</a>${C.enLigne ? "" : "<span>Maquette de proposition – coordonnées et contenus à valider.</span>"}</div></footer>`;
};

// Données structurées (référencement) de l'organisation.
const ldOrg = () => JSON.stringify({
  "@context": "https://schema.org", "@type": "ProfessionalService", name: C.nom + " Sarl", slogan: C.slogan,
  url: C.url, logo: C.url + "/assets/logo.jpg",
  address: { "@type": "PostalAddress", streetAddress: C.adresse, addressLocality: "Abidjan", addressCountry: "CI" },
  areaServed: "CI", ...(telOk ? { telephone: C.tel, email: C.email } : {}),
});

// Assemble une page complète (en-tête, menu, contenu, pied) et l'écrit, en français ou en anglais.
// ---------- PHOTOS ET VIDÉOS ----------
// Les fichiers déposés dans src/medias/ (voir LISEZMOI.txt) remplissent les emplacements au prochain build.
const MEDIAS = {
  "index.html": ["accueil", "En images", "La vie du cabinet", "Photo d'une activité d'AUDICCOM", true],
  "formation.html": ["formation", "En salle", "Nos sessions de formation", "Photo d'une session de formation", false],
  "a-propos.html": ["equipe", "Le cabinet", "L'équipe en images", "Photo de l'équipe AUDICCOM", false],
  "partenaires-evenements.html": ["evenement", "Galerie", "Nos événements en images", "Photo d'un événement AUDICCOM", true],
};
const fichier = (nom, exts) => exts.map((e) => `${nom}.${e}`).find((f) => existsSync(`src/medias/${f}`));
const IMG = ["jpg", "png", "webp"];
function medias(file) {
  if (!MEDIAS[file]) return "";
  const [cle, kicker, titre, alt, avecVideo] = MEDIAS[file];
  const vide = (t) => (C.enLigne ? "" : `<div class="media-vide"><b>${t}</b><small>Emplacement réservé</small></div>`);
  const photos = [1, 2, 3].map((n) => {
    const f = fichier(`${cle}-${n}`, IMG);
    return f ? `<figure class="media"><img src="assets/medias/${f}" alt="${alt}" loading="lazy"></figure>` : vide("Photo à venir");
  }).join("");
  let video = "";
  if (avecVideo) {
    const v = fichier(`${cle}-video`, ["mp4"]), p = fichier(`${cle}-video`, IMG);
    video = v ? `<video class="media-video" controls preload="metadata" playsinline${p ? ` poster="assets/medias/${p}"` : ""} src="assets/medias/${v}"></video>` : vide("Vidéo à venir").replace("media-vide", "media-vide large");
  }
  return photos || video ? section(titre, `<div class="medias">${photos}${video}</div>`, "", kicker) : "";
}

// Photo de fond du bandeau de chaque page (fichiers de src/fonds/).
const FONDS = {
  "formation.html": "formation", "formation-management-qualite.html": "formation", "formation-ressources-humaines.html": "conseil",
  "formation-gestion-de-projet.html": "formation", "catalogue.html": "formation", "audit.html": "audit", "mentions-legales.html": "audit",
  "conseil-organisation.html": "conseil", "a-propos.html": "conseil", "commerce.html": "commerce", "contact.html": "commerce",
  "partenaires-evenements.html": "agenda",
};

// Numéro de version ajouté à l'adresse des styles et scripts : le navigateur recharge dès que le fichier change,
// au lieu de garder une ancienne copie qui abîme l'affichage.
const version = (f) => createHash("md5").update(readFileSync(`src/${f}`)).digest("hex").slice(0, 8);

function page(file, title, desc, body, active) {
  // la galerie se place juste avant le bandeau d'appel à l'action
  const bandeau = body.indexOf('<section class="cta">');
  if (bandeau >= 0) body = body.slice(0, bandeau) + medias(file) + body.slice(bandeau);
  body = body.replace('<header class="hero">', `<header class="hero photo"><div class="car-fonds" aria-hidden="true"><img class="on" src="assets/fonds/${FONDS[file] || "accueil"}.jpg" alt=""></div>`);
  const en = LANG === "en";
  const slug = file === "index.html" ? "" : file;
  const nav = NAV.map(([h, t, sub]) =>
    sub
      ? `<li class="has-sub${active && ((h.startsWith("index") && active.startsWith("formation")) || sub.some(([sh]) => sh === active)) ? " on" : ""}"><a href="${h}">${t}</a><button class="sub-btn" aria-label="Ouvrir le sous-menu ${t}" aria-expanded="false">▾</button><ul class="sub">${sub.map(([sh, st]) => `<li><a href="${sh}">${st}</a></li>`).join("")}</ul></li>`
      : `<li${active === h ? ' class="on"' : ""}><a href="${h}">${t}</a></li>`
  ).join("");
  const html = `<!doctype html>
<html lang="${en ? "en" : "fr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${C.nom} | ${title}</title><meta name="description" content="${desc}">
<meta name="robots" content="${C.enLigne ? "index,follow" : "noindex,nofollow"}"><meta name="theme-color" content="#0f2a4a">
<link rel="canonical" href="${C.url}/${en ? "en/" : ""}${slug}"><link rel="alternate" hreflang="fr" href="${C.url}/${slug}"><link rel="alternate" hreflang="en" href="${C.url}/en/${slug}"><link rel="alternate" hreflang="x-default" href="${C.url}/${slug}">
<meta property="og:type" content="website"><meta property="og:locale" content="${en ? "en_US" : "fr_CI"}"><meta property="og:site_name" content="${C.nom}"><meta property="og:title" content="${C.nom} | ${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${C.url}/${en ? "en/" : ""}${slug}"><meta property="og:image" content="${C.url}/assets/logo.jpg">
<link rel="icon" href="assets/logo.jpg"><link rel="apple-touch-icon" href="assets/logo.jpg"><link rel="stylesheet" href="assets/style.css?v=${version("style.css")}">${ga()}${file === "index.html" ? `<script type="application/ld+json">${ldOrg()}</script>` : ""}</head><body data-acc="${(file.match(/^(audit|conseil|formation|commerce)/) || [, ""])[1]}">
<a class="skip" href="#contenu">Aller au contenu</a>
<div class="top"><div class="wrap"><span>${C.adresse}</span><span><a href="tel:${C.tel.replace(/\s/g, "")}">${C.tel}</a> · <a href="mailto:${C.email}">${C.email}</a></span></div></div>
<header class="bar"><div class="wrap">
<a class="logo" href="index.html" aria-label="${C.nom} – accueil"><img src="assets/logo.jpg" alt="" width="62" height="62"><span><b>${C.nom}</b><small>${C.slogan}</small></span></a>
<button class="burger" aria-label="Menu" aria-expanded="false" aria-controls="menu"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
<nav class="nav" id="menu" aria-label="Navigation principale"><ul>${nav}</ul><a class="btn btn-gold btn-sm" href="contact.html">Demander un devis</a><a class="lang" href="${en ? "../" : "en/"}${file}" lang="${en ? "fr" : "en"}" hreflang="${en ? "fr" : "en"}" aria-label="${en ? "Français" : "English"}">${en ? "FR" : "EN"}</a></nav>
</div></header>
<main id="contenu">${body}</main>
${pied()}
<a class="wa" href="https://wa.me/${digits(C.whatsapp)}?text=${encodeURIComponent(en ? "Hello AUDICCOM, I would like some information." : "Bonjour AUDICCOM, je souhaite un renseignement.")}" rel="noopener" target="_blank" aria-label="Écrire sur WhatsApp"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21l1.6-4.8A8.5 8.5 0 1 1 8 19.4z"/><path d="M9 9.2c0 3 2.8 5.8 5.8 5.8l1.1-1.4-1.9-1-.9.7a3.6 3.6 0 0 1-1.7-1.7l.7-.9-1-1.9z"/></svg><span>WhatsApp</span></a>
<nav class="barre-mobile" aria-label="Contact rapide"><a href="tel:${C.tel.replace(/\s/g, "")}">Appeler</a><a href="https://wa.me/${digits(C.whatsapp)}" rel="noopener" target="_blank">WhatsApp</a><a class="principal" href="contact.html">Demander un devis</a></nav>
<script src="assets/app.js?v=${version("app.js")}"></script>${file === "index.html" ? `<script src="assets/hero3d-boot.js?v=${version("hero3d-boot.js")}" data-base="${en ? "../" : ""}" data-v="${version("hero3d.js")}" defer></script>` : ""}</body></html>`;
  const dir = en ? `${OUT}/en` : OUT;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/${file}`, en ? translateHtml(html).replace(/(href|src|poster)="assets\//g, '$1="../assets/') : html);
}

function buildPages() {
FAQS = []; MODULES = []; // remis à zéro pour chaque langue
// ---------- ACCUEIL ----------
page("index.html", "Cabinet de formation, audit et conseil à Abidjan",
  "AUDICCOM, cabinet de formation, d'audit et de conseil en organisation et management à Abidjan, habilité par le FDFP.",
  // Ordre pensé pour le visiteur (voir le document « Choix de présentation ») :
  // promesse, preuves, besoin, offre de formation, financement et méthode, confiance, contact.
  heroCarousel()
  + reperes()
  + section("De quoi avez-vous besoin ?", cards([
    ["Formation", "Qualité, ressources humaines, gestion de projet : des sessions pratiques pour vos équipes, en inter ou en intra-entreprise.", "formation.html", "formation"],
    ["Audit", "Un regard indépendant sur votre organisation, vos processus et vos pratiques, avec des recommandations applicables.", "audit.html", "audit"],
    ["Conseil & organisation", "Diagnostic, structuration, procédures, pilotage : nous vous accompagnons jusqu'à la mise en œuvre.", "conseil-organisation.html", "conseil"],
    ["Commerce", "Développement commercial, structuration de l'offre et appui à la vente pour accélérer votre activité.", "commerce.html", "commerce"],
  ], 4), "", "Nos services", "services")
  + section("Nos domaines de formation", cards([
    ["Management de la qualité", "Démarche qualité, processus, audit interne, amélioration continue.", "formation-management-qualite.html", "check"],
    ["Gestion des ressources humaines", "Recrutement, paie, droit du travail, gestion des compétences, management d'équipe.", "formation-ressources-humaines.html", "users"],
    ["Gestion de projet", "Planifier, budgéter, piloter et livrer vos projets dans les délais.", "formation-gestion-de-projet.html", "project"],
  ]), "alt")
  + section("", split(
    `<p class="kicker">Financement</p><h2>Vos formations peuvent être prises en charge</h2><p>AUDICCOM est habilité par le Fonds de Développement de la Formation Professionnelle (FDFP). Certains de nos clients bénéficient ainsi d'un financement complémentaire pour la formation de leurs agents.</p><a class="btn btn-navy" href="financement-fdfp.html">Comprendre le financement FDFP</a>`,
    side("Notre méthode", ul(["Écoute et cadrage de votre besoin", "Proposition claire : périmètre, durée, coût", "Intervention par des consultants-formateurs", "Évaluation et suivi après mission"]))))
  + section("", motExtrait(), "alt mot-sec", "", "mot-du-gerant")
  + cta(), "index.html");

// ---------- FORMATION (hub) ----------
page("formation.html", "Formations professionnelles",
  "Formations en management de la qualité, gestion des ressources humaines et gestion de projet à Abidjan. Inter et intra-entreprise, cabinet habilité FDFP.",
  hero("Formation", "Des formations qui changent les pratiques", "Sessions courtes et concrètes, animées par des consultants-formateurs, pour monter vos équipes en compétence.", crumbs([null, "Formation"]), "", "formation")
  + section("Nos trois domaines", cards([
    ["Management de la qualité", "Comprendre et déployer un système qualité, conduire des audits internes, animer l'amélioration continue.", "formation-management-qualite.html", "check"],
    ["Gestion des ressources humaines", "Maîtriser les fondamentaux RH, du recrutement à la paie, en passant par le droit du travail.", "formation-ressources-humaines.html", "users"],
    ["Gestion de projet", "Cadrer, planifier, budgéter et piloter vos projets avec des méthodes éprouvées.", "formation-gestion-de-projet.html", "project"],
  ]))
  + section("Comment nous formons", split(
    steps([["Cadrage", "Analyse de vos besoins et du niveau de vos participants."], ["Conception", "Programme, cas pratiques et supports adaptés à votre activité."], ["Animation", "Alternance d'apports, d'exercices et d'échanges."], ["Évaluation", "Évaluation des acquis et bilan de fin de session."]]),
    side("Deux formats", `<p><b>Inter-entreprise</b><br>Sessions ouvertes à plusieurs organisations, calendrier publié.</p><p><b>Intra-entreprise</b><br>Session dédiée à vos équipes, dans vos locaux ou les nôtres.</p>`) + fdfpNote), "alt")
  + section("Questions fréquentes", faq([
    ["Les formations sont-elles prises en charge ?", "Le cabinet est habilité par le FDFP. Selon votre situation (entreprise contributrice, plan de formation), un financement complémentaire est possible. Voir la page Financement FDFP."],
    ["Peut-on demander une formation sur mesure ?", "Oui. Nous concevons des programmes dédiés à votre secteur et à vos enjeux, en intra-entreprise."],
    ["Recevra-t-on une attestation ?", "Une attestation de formation est remise à l'issue de chaque session."],
  ], "Formation"))
  + cta("Un besoin de formation ?", "Dites-nous qui vous souhaitez former et sur quel sujet : nous vous proposons un programme et un devis."), "formation.html");

// ---------- FORMATIONS détaillées ----------
const formation = (file, titre, desc, accroche, publics, objectifs, modules, faqs) =>
  (MODULES.push([file, titre, modules]), page(file, titre, desc,
    hero("Formation", titre, accroche, crumbs(["formation.html", "Formation"], [null, titre]), "", "formation")
    + section("", split(
      `<h2>Objectifs</h2>${ul(objectifs)}<h2>Programme (exemples de modules)</h2><div class="mods">${modules.map(([t, d]) => `<div class="mod"><h3>${t}</h3><p>${d}</p></div>`).join("")}</div>`,
      side("En bref", `<dl><dt>Public</dt><dd>${publics}</dd><dt>Formats</dt><dd>Inter ou intra-entreprise</dd><dt>Méthode</dt><dd>Apports, cas pratiques, échanges</dd><dt>Durée</dt><dd>À définir selon le besoin</dd></dl><a class="btn btn-gold btn-block" href="contact.html?service=${encodeURIComponent("Formation – " + titre)}#devis">Demander le programme</a>`) + fdfpNote))
    + section("Questions fréquentes", faq(faqs, titre), "alt")
    + cta("Former vos équipes", "Demandez le programme détaillé, les dates de session ou un devis intra-entreprise."), "formation.html"));

formation("formation-management-qualite.html", "Management de la qualité",
  "Formation au management de la qualité à Abidjan : démarche qualité, ISO 9001, audit interne, amélioration continue.",
  "Installer une culture qualité durable : comprendre les exigences, organiser les processus, auditer et s'améliorer.",
  "Responsables qualité, managers, chefs de service, référents processus",
  ["Comprendre les principes d'un système de management de la qualité", "Cartographier et piloter ses processus", "Conduire un audit interne et traiter les écarts", "Mettre en place des indicateurs et l'amélioration continue"],
  [["Fondamentaux de la qualité", "Enjeux, principes, référentiels, vocabulaire."], ["Approche processus", "Cartographie, pilotes, indicateurs de performance."], ["Audit interne", "Préparer, conduire, rédiger un rapport, suivre les actions."], ["Amélioration continue", "Non-conformités, actions correctives, revue de direction."]],
  [["Cette formation prépare-t-elle à une certification ?", "Elle donne les bases pour construire ou entretenir un système qualité. Le contenu exact et les éventuelles certifications visées sont précisés dans le programme remis."], ["Peut-on l'adapter à notre secteur ?", "Oui, les cas pratiques sont construits à partir de vos propres processus en intra-entreprise."]]);

formation("formation-ressources-humaines.html", "Gestion des ressources humaines",
  "Formation en gestion des ressources humaines à Abidjan : recrutement, paie, droit du travail, gestion des compétences.",
  "Professionnaliser la fonction RH : sécuriser vos pratiques et mieux accompagner vos collaborateurs.",
  "Responsables et assistants RH, dirigeants de PME, managers d'équipe",
  ["Maîtriser les bases du droit du travail ivoirien", "Structurer recrutement et intégration", "Fiabiliser la gestion administrative et la paie", "Développer les compétences et la performance des équipes"],
  [["Droit du travail", "Contrats, obligations de l'employeur, relations avec les représentants du personnel."], ["Recrutement et intégration", "Définir un besoin, conduire un entretien, accueillir un nouvel arrivant."], ["Paie et administration du personnel", "Éléments de paie, déclarations sociales, dossiers du personnel."], ["Compétences et évaluation", "Plan de formation, entretiens annuels, gestion des carrières."]],
  [["La formation est-elle utile pour une PME sans service RH ?", "Oui, un module « RH pour dirigeants » peut être proposé pour structurer l'essentiel sans service dédié."], ["Les textes de référence sont-ils à jour ?", "Le contenu est actualisé avant chaque session par les intervenants."]]);

formation("formation-gestion-de-projet.html", "Gestion de projet",
  "Formation en gestion de projet à Abidjan : cadrage, planification, budget, pilotage des risques.",
  "Livrer vos projets dans les délais et le budget : une méthode simple et des outils concrets.",
  "Chefs de projet, responsables de service, ingénieurs, porteurs de projets et ONG",
  ["Cadrer un projet : objectifs, périmètre, parties prenantes", "Planifier, budgéter et allouer les ressources", "Suivre l'avancement, gérer les risques et les changements", "Rendre compte et clôturer proprement"],
  [["Cadrage", "Besoin, objectifs, périmètre, charte de projet."], ["Planification", "Découpage, calendrier, jalons, budget."], ["Pilotage", "Tableaux de bord, comités, gestion des risques."], ["Clôture et bilan", "Livraison, retour d'expérience, capitalisation."]],
  [["Faut-il déjà avoir géré un projet ?", "Non. La session convient aux débutants comme aux chefs de projet qui souhaitent structurer leurs pratiques."], ["Utilise-t-on des outils particuliers ?", "Des modèles prêts à l'emploi (planning, budget, registre des risques) sont remis aux participants."]]);

// ---------- AUDIT ----------
page("audit.html", "Audit organisationnel et opérationnel",
  "Audit d'organisation, de processus et de pratiques à Abidjan : diagnostic indépendant et recommandations applicables.",
  hero("Audit", "Un regard indépendant sur votre organisation", "Nous évaluons vos processus, vos pratiques et vos risques, et vous remettons des recommandations claires et priorisées.", crumbs([null, "Audit"]), "", "audit")
  + section("", split(
    `<h2>Ce que nous auditons</h2>${cards([["Organisation & gouvernance", "Structure, rôles, délégations, circuits de décision."], ["Processus & procédures", "Fonctionnement réel, écarts, points de blocage."], ["Ressources humaines", "Pratiques RH, dossiers du personnel, conformité."], ["Système qualité", "Audit interne, conformité aux exigences, plans d'action."]], 2)}`,
    side("Livrables", ul(["Rapport d'audit synthétique", "Constats classés par niveau de risque", "Plan d'actions priorisé", "Restitution à la direction"])) + side("Pour qui ?", `<p>Entreprises, associations, ONG et institutions qui veulent mesurer leurs pratiques ou se préparer à un contrôle.</p>`)))
  + section("Notre démarche", steps([["Cadrage", "Objectifs, périmètre, calendrier, interlocuteurs."], ["Collecte", "Entretiens, observation, revue documentaire."], ["Analyse", "Constats, causes, niveau de risque."], ["Restitution", "Rapport et plan d'actions présentés à la direction."]]), "alt")
  + section("Questions fréquentes", faq([["Cet audit remplace-t-il un commissariat aux comptes ?", "Non. Il s'agit d'un audit d'organisation et de pratiques ; il ne remplace pas l'audit légal des comptes."], ["Combien de temps dure une mission ?", "De quelques jours à plusieurs semaines selon le périmètre, précisé dans la proposition."], ["Nos informations restent-elles confidentielles ?", "Oui, nos missions sont encadrées par un engagement de confidentialité."]], "Audit"))
  + cta("Faire auditer votre organisation", "Précisez votre contexte et le périmètre souhaité : nous vous répondons avec une proposition."), "audit.html");

// ---------- CONSEIL ----------
page("conseil-organisation.html", "Conseil en organisation et management",
  "Conseil en organisation et management à Abidjan : diagnostic, structuration, procédures, tableaux de bord.",
  hero("Conseil & organisation", "Structurer pour mieux piloter", "Nous vous aidons à clarifier votre organisation, formaliser vos méthodes et installer un pilotage simple.", crumbs([null, "Conseil & organisation"]), "", "conseil")
  + section("", split(
    `<h2>Nos accompagnements</h2>${cards([["Diagnostic organisationnel", "État des lieux, forces, dysfonctionnements, priorités."], ["Organigramme & fiches de poste", "Rôles, responsabilités, circuits de décision."], ["Procédures & manuel", "Formalisation des processus clés."], ["Tableaux de bord", "Indicateurs et rituels de pilotage."], ["Démarche qualité", "Préparation et suivi d'un système de management de la qualité."], ["Accompagnement du changement", "Communication, formation, appropriation par les équipes."]], 2)}`,
    side("Ce que vous obtenez", ul(["Une organisation lisible", "Des procédures utilisables", "Des équipes alignées", "Un pilotage par les chiffres"])) + side("Pour qui ?", `<p>Dirigeants de PME, directions générales, associations, ONG et structures en croissance.</p>`)))
  + section("Déroulement d'une mission", steps([["Diagnostic", "Comprendre votre situation et fixer les priorités."], ["Conception", "Construire l'organisation et les outils cibles."], ["Déploiement", "Mettre en place avec vos équipes."], ["Suivi", "Mesurer les résultats et ajuster."]]), "alt")
  + section("Questions fréquentes", faq([["Intervenez-vous jusqu'à la mise en œuvre ?", "Oui, l'accompagnement peut couvrir le diagnostic, la conception et le déploiement, avec transfert de compétences."], ["Peut-on combiner conseil et formation ?", "C'est même recommandé : former vos équipes aux nouvelles méthodes facilite leur adoption."]], "Conseil & organisation"))
  + cta(), "conseil-organisation.html");

// ---------- COMMERCE ---------- (contenu provisoire : le logo affiche « Commerce », périmètre exact à confirmer)
page("commerce.html", "Commerce et développement commercial",
  "AUDICCOM Commerce à Abidjan : structuration de l'offre commerciale, appui à la vente et développement de l'activité.",
  hero("Commerce", "Développer votre activité commerciale", "Structurer votre offre, outiller vos équipes de vente et suivre vos résultats pour gagner de nouveaux clients.", crumbs([null, "Commerce"]), "", "commerce")
  + section("", split(
    `<h2>Nos appuis</h2>${cards([["Stratégie commerciale", "Cibles, positionnement, offre et politique de prix."], ["Organisation de la vente", "Processus de prospection, suivi des clients, objectifs."], ["Outils et tableaux de bord", "Fichier clients, suivi des ventes, indicateurs."], ["Formation des équipes", "Techniques de vente, relation client, négociation.", "formation.html"]], 2)}`,
    side("Pour qui ?", `<p>Commerçants, PME, distributeurs, start-ups et structures qui souhaitent structurer et développer leurs ventes.</p>`) + side("Ce que vous obtenez", ul(["Une offre claire", "Une équipe de vente outillée", "Un suivi chiffré des résultats"]))))
  + section("Notre démarche", steps([["Diagnostic", "Offre, marché, clients, organisation actuelle."], ["Plan d'action", "Priorités, objectifs et moyens."], ["Mise en œuvre", "Outils, formation et accompagnement."], ["Suivi", "Indicateurs et ajustements."]]), "alt")
  + section("Questions fréquentes", faq([["Quel type de commerce accompagnez-vous ?", "Cette page décrit l'offre générale ; le périmètre précis (négoce, distribution, appui aux commerçants…) sera adapté avec le cabinet."], ["Peut-on lier cet appui à une formation ?", "Oui, un module de formation commerciale peut accompagner la mission."]], "Commerce"))
  + cta("Développer vos ventes", "Présentez votre activité et vos objectifs : nous vous proposons un accompagnement adapté."), "commerce.html");

// ---------- FDFP ----------
page("financement-fdfp.html", "Financement de la formation (FDFP)",
  "AUDICCOM est habilité par le FDFP : comprendre comment financer la formation de vos agents.",
  hero("Financement", "Faire financer vos formations par le FDFP", "AUDICCOM est habilité par le Fonds de Développement de la Formation Professionnelle. Certains de nos clients bénéficient ainsi d'un financement complémentaire pour former leurs agents.", crumbs([null, "Financement FDFP"]), "", "fdfp")
  + section("En 4 étapes", steps([["Identifier le besoin", "Nous définissons avec vous les formations utiles."], ["Préparer le dossier", "Nous vous aidons à préparer les pièces et le plan de formation."], ["Réaliser la formation", "La session est animée par nos consultants-formateurs."], ["Bilan et justificatifs", "Attestations et documents nécessaires au suivi du financement."]]))
  + section("Bon à savoir", split(
    `<p>Les conditions de prise en charge (entreprise contributrice, délais de dépôt, taux) sont fixées par le FDFP et peuvent évoluer. Nous vous accompagnons pour vérifier votre situation avant l'inscription.</p>`,
    `<div class="panel"><h3>À vérifier avec le FDFP</h3>${ul(["Votre éligibilité", "Les dates limites de dépôt du plan", "Les pièces à fournir"])}<a class="more" href="https://fdfp.ci" rel="noopener" target="_blank">Site du FDFP →</a></div>`), "alt")
  + section("Questions fréquentes", faq([["La prise en charge est-elle automatique ?", "Non, elle dépend de votre situation et des règles du FDFP. Nous vous aidons à la vérifier."], ["Quelles formations sont concernées ?", "Les formations de notre catalogue peuvent être proposées dans le cadre de votre plan de formation ; confirmation au cas par cas."]], "Financement FDFP"))
  + cta("Vérifier votre éligibilité", "Contactez-nous avec le nom de votre entreprise et le nombre d'agents à former."), "financement-fdfp.html");


// ---------- PARTENAIRES, SÉANCES ET ÉVÉNEMENTS ---------- (contenu PROVISOIRE : aucun partenaire, date ni événement réel inventé)
const slot = (n) => `<div class="slot"><span>Logo partenaire ${n}</span><small>À fournir</small></div>`;
page("partenaires-evenements.html", "Partenaires, séances de formation et événements",
  "Les partenaires d'AUDICCOM, le calendrier des séances de formation et les événements à venir à Abidjan.",
  hero("Partenaires & événements", "Un réseau, des séances, des rendez-vous", "Retrouvez ici nos partenaires, les prochaines séances de formation et les événements sur lesquels nous communiquons.", crumbs([null, "Partenaires & événements"]), "", "calendar")
  + section("Nos partenaires", `<p class="intro">Institutions, entreprises et organismes avec lesquels nous travaillons. <em>Liste et logos à fournir par le cabinet.</em></p>
<div class="slots"><div class="slot real"><b>FDFP</b><small>Fonds de Développement de la Formation Professionnelle – habilitation du cabinet</small><a class="more" href="financement-fdfp.html">Financement →</a></div>${[1, 2, 3].map(slot).join("")}</div>`, "", "Réseau")
  + section("Séances de formation", `<p class="intro">Calendrier des sessions inter-entreprises. <em>Exemples de présentation : dates, lieux et tarifs à renseigner.</em></p>
<div class="tablewrap"><table class="sessions"><thead><tr><th>Date</th><th>Formation</th><th>Durée</th><th>Lieu</th><th></th></tr></thead><tbody>
<tr><td>À confirmer</td><td><a href="formation-management-qualite.html">Management de la qualité</a></td><td>À confirmer</td><td>Abidjan, Cocody</td><td><a class="more" href="contact.html">S'inscrire →</a></td></tr>
<tr><td>À confirmer</td><td><a href="formation-ressources-humaines.html">Gestion des ressources humaines</a></td><td>À confirmer</td><td>Abidjan, Cocody</td><td><a class="more" href="contact.html">S'inscrire →</a></td></tr>
<tr><td>À confirmer</td><td><a href="formation-gestion-de-projet.html">Gestion de projet</a></td><td>À confirmer</td><td>Abidjan, Cocody</td><td><a class="more" href="contact.html">S'inscrire →</a></td></tr>
</tbody></table></div>
<p class="note">Formations aussi disponibles en intra-entreprise, sur demande. Prise en charge possible via le <a href="financement-fdfp.html">FDFP</a>.</p>`, "alt", "Calendrier")
  + section("Événements", cards([
    ["Petits-déjeuners et conférences", "Rencontres thématiques avec dirigeants et responsables RH, qualité ou commercial.", "", "mic"],
    ["Webinaires", "Sessions courtes en ligne pour présenter une méthode ou un outil.", "", "web"],
    ["Salons et forums", "Présence du cabinet sur des événements professionnels à Abidjan.", "", "handshake"],
    ["Remises d'attestations", "Clôture de sessions et valorisation des participants.", "", "formation"],
  ], 4) + `<p class="note">Aucun événement n'est annoncé pour l'instant. <em>Cette zone accueillera les prochaines dates, avec affiche et lien d'inscription.</em></p>`, "", "À venir")
  + section("Communiquer avec nous", split(
    `<h2>Un événement, un partenariat, une annonce ?</h2><p>Vous souhaitez relayer une séance de formation, proposer un événement commun ou devenir partenaire du cabinet ? Écrivez-nous : nous vous répondons avec les modalités.</p>${ul(["Annoncer une séance ou un événement", "Proposer un partenariat", "Demander le programme détaillé d'une session"])}`,
    side("Nous suivre", `<p>Newsletter et réseaux sociaux : liens à renseigner avec le cabinet.</p>` + `<a class="btn btn-gold btn-sm" href="contact.html">Nous écrire</a>`)), "alt")
  + cta("Devenir partenaire ou s'inscrire à une séance", "Dites-nous ce qui vous intéresse : nous revenons vers vous avec les prochaines dates."), "partenaires-evenements.html");

// ---------- À PROPOS ----------
page("a-propos.html", "À propos du cabinet",
  "AUDICCOM : cabinet de formation, d'audit et de conseil en organisation et management à Abidjan.",
  hero("À propos", "Un cabinet à taille humaine, tourné vers vos résultats", "AUDICCOM est un cabinet de formation, d'audit et de conseil en organisation et management, établi à Cocody, Abidjan.", crumbs([null, "À propos"]), "", "cible")
  + section("", split(
    `<h2>Notre mission</h2><p>Aider les organisations à mieux fonctionner : des équipes formées, des processus clairs, un pilotage fiable. Notre slogan résume notre ambition : être la clef de votre performance.</p><h2>Nos valeurs</h2>${ul(["Rigueur et indépendance", "Pragmatisme et sens du concret", "Confidentialité", "Transfert de compétences vers vos équipes"])}`,
    side("En bref", `<dl><dt>Métiers</dt><dd>Formation, audit, conseil</dd><dt>Habilitation</dt><dd>FDFP</dd><dt>Siège</dt><dd>${C.adresse}</dd></dl>`)))
  + section("L'équipe", `<p>Présentez ici les dirigeants et consultants-formateurs (photo, fonction, domaine d'expertise). <em>Section à compléter avec le cabinet.</em></p>`, "alt")
  + section("Nous trouver", carte(), "", "Accès", "carte")
  + cta(), "a-propos.html");

// ---------- MOT DU GÉRANT ----------
page("mot-du-gerant.html", "Mot du Gérant",
  "Le mot du Gérant d'AUDICCOM Sarl : parcours, engagement et accompagnement des organisations à Abidjan.",
  hero("Le cabinet", "Mot du Gérant", "Un parcours de direction, de conseil et de formation au service de votre performance.", crumbs(["a-propos.html", "À propos"], [null, "Mot du Gérant"]))
  + section("", motComplet())
  + cta(), "mot-du-gerant.html");

// ---------- CATALOGUE ---------- (mêmes modules « exemples » que les pages de formation)
page("catalogue.html", "Catalogue des formations",
  "Les modules de formation d'AUDICCOM à Abidjan : qualité, ressources humaines et gestion de projet.",
  hero("Formation", "Catalogue des formations", "Choisissez un domaine, puis demandez le programme du module qui vous intéresse.", crumbs(["formation.html", "Formation"], [null, "Catalogue"]), "", "formation")
  + section("", `<p class="intro">Modules donnés à titre d'exemple : durées, dates et tarifs sont précisés dans le programme remis.</p>
<div class="filtres" role="group" aria-label="Filtrer par domaine"><button type="button" data-f="" aria-pressed="true">Tous les domaines</button>${MODULES.map(([f, t]) => `<button type="button" data-f="${f}" aria-pressed="false">${t}</button>`).join("")}</div>
<div class="grid g3">${MODULES.flatMap(([f, t, mods]) => mods.map(([m, d]) => `<article class="card module" data-d="${f}"><p class="kicker">${t}</p><h3>${m}</h3><p>${d}</p><a class="more" href="contact.html?service=${encodeURIComponent("Formation – " + t)}#devis">Demander le programme →</a></article>`)).join("")}</div>`)
  + cta("Une formation sur mesure ?", "Décrivez vos besoins : nous construisons un programme pour vos équipes."), "catalogue.html");

// ---------- QUESTIONS FRÉQUENTES ----------
page("faq.html", "Questions fréquentes",
  "Réponses aux questions fréquentes sur les formations, l'audit, le conseil et le financement FDFP.",
  hero("Aide", "Questions fréquentes", "Formations, audit, conseil, commerce et financement : les réponses réunies sur une page.", crumbs([null, "Questions fréquentes"]), "", "check")
  + section("", FAQS.map(([t, items]) => `<h2>${t}</h2>${faq(items)}`).join(""))
  + cta("Vous ne trouvez pas votre réponse ?", "Posez-nous votre question : nous vous répondons."), "faq.html");

// ---------- CONTACT ----------
page("contact.html", "Contact et demande de devis",
  "Contactez AUDICCOM à Abidjan pour une formation, un audit ou une mission de conseil.",
  hero("Contact", "Parlons de votre projet", "Décrivez votre besoin : nous revenons vers vous rapidement avec une première orientation.", crumbs([null, "Contact"]), "", "megaphone")
  + section("", split(
    `<form class="form" id="devis" data-to="${C.email}" novalidate>
<label>Nom et prénom *<input name="nom" required autocomplete="name"></label>
<label>Entreprise / organisation<input name="org" autocomplete="organization"></label>
<div class="two"><label>Téléphone<input name="tel" type="tel" autocomplete="tel"></label><label>Email *<input name="email" type="email" required autocomplete="email"></label></div>
<label>Service concerné<select name="service"><option>Formation – Management de la qualité</option><option>Formation – Gestion des ressources humaines</option><option>Formation – Gestion de projet</option><option>Audit</option><option>Conseil & organisation</option><option>Commerce</option><option>Financement FDFP</option><option>Autre</option></select></label>
<div class="two"><label>Rendez-vous<select name="rdv"><option>Pas pour le moment</option><option>Oui, un rappel téléphonique</option><option>Oui, un rendez-vous au cabinet</option></select></label><label>Date souhaitée<input name="date" type="date"></label></div>
<label>Votre besoin *<textarea name="msg" rows="5" required></textarea></label>
<label class="cons"><input type="checkbox" name="cons" required> J'accepte que ces informations soient utilisées pour traiter ma demande (voir <a href="mentions-legales.html">confidentialité</a>). *</label>
<button class="btn btn-gold" type="submit">Envoyer ma demande</button>
<p class="ok" role="status" hidden>Votre messagerie va s'ouvrir avec votre demande pré-remplie : il ne reste qu'à l'envoyer. Vous pouvez aussi nous écrire sur WhatsApp.</p></form>`,
    side("Coordonnées", `<dl><dt>Adresse</dt><dd>${C.adresse}<br>${C.bp}</dd><dt>Téléphone</dt><dd><a href="tel:${C.tel.replace(/\s/g, "")}">${C.tel}</a></dd><dt>Email</dt><dd><a href="mailto:${C.email}">${C.email}</a></dd></dl><a class="btn btn-navy btn-block" href="https://wa.me/${digits(C.whatsapp)}" rel="noopener" target="_blank">Écrire sur WhatsApp</a>`)))
  , "contact.html");

// ---------- MENTIONS LÉGALES ---------- (champs [À COMPLÉTER] : informations juridiques à fournir par le cabinet)
page("mentions-legales.html", "Mentions légales et confidentialité",
  "Mentions légales, protection des données personnelles et conditions d'utilisation du site AUDICCOM.",
  hero("Informations légales", "Mentions légales et confidentialité", "Éditeur du site, hébergement et traitement de vos données personnelles.", crumbs([null, "Mentions légales"]))
  + section("", split(
    `<h2>Éditeur du site</h2><dl><dt>Dénomination</dt><dd>${C.nom} Sarl</dd><dt>Siège</dt><dd>${C.adresse} – ${C.bp}</dd><dt>Capital / RCCM / N° compte contribuable</dt><dd>[À COMPLÉTER]</dd><dt>Directeur de la publication</dt><dd>[À COMPLÉTER]</dd><dt>Contact</dt><dd>${C.email}</dd></dl>
<h2>Hébergement</h2><p>[À COMPLÉTER : nom et adresse de l'hébergeur]</p>
<h2>Données personnelles</h2><p>Les informations saisies dans le formulaire de contact (nom, organisation, téléphone, email, message) servent uniquement à répondre à votre demande. Elles ne sont ni vendues ni cédées. Conformément à la loi ivoirienne n° 2013-450 relative à la protection des données à caractère personnel, vous disposez d'un droit d'accès, de rectification et de suppression en écrivant à ${C.email}. <em>[Texte à faire valider par le cabinet et, si besoin, par un conseil juridique ; déclaration auprès de l'ARTCI à vérifier.]</em></p>
<h2>Cookies et mesure d'audience</h2><p>${C.analytics.ga4 ? "Ce site utilise Google Analytics pour mesurer son audience (pages consultées, provenance des visites, actions comme un clic sur WhatsApp ou l'envoi du formulaire). Les cookies de mesure ne sont déposés qu'avec votre accord, que vous pouvez refuser sans conséquence sur votre navigation. Les adresses IP sont anonymisées." : "Ce site n'utilise pas de cookies de suivi à ce jour. Si un outil de mesure d'audience est ajouté, cette page sera mise à jour."}</p>
<h2>Carte</h2><p>Sur la page « À propos », la carte Google Maps ne se charge qu’après un clic sur « Afficher la carte ». Google peut alors déposer des cookies et recevoir votre adresse IP.</p>
<h2>Animation 3D</h2><p>Sur grand écran, l'animation 3D de la page d'accueil charge la bibliothèque libre Three.js depuis le service cdnjs (Cloudflare). Le navigateur contacte ce service pour la récupérer ; aucune donnée personnelle n'est transmise par le site.</p>
<h2>Propriété intellectuelle</h2><p>Les textes, logos et visuels du site sont la propriété d'${C.nom} sauf mention contraire. Toute reproduction sans autorisation est interdite.</p>`,
    side("Une question ?", `<p>Pour exercer vos droits ou obtenir une précision sur ces informations :</p><a class="btn btn-gold btn-sm" href="contact.html">Nous contacter</a>`))), "mentions-legales.html");

// ---------- 404 ----------
page("404.html", "Page introuvable", "Cette page n'existe pas ou a été déplacée.",
  hero("Erreur 404", "Cette page est introuvable", "Le lien est peut-être ancien ou mal saisi. Retrouvez nos services depuis l'accueil.", "", `<div class="actions"><a class="btn btn-gold" href="index.html">Retour à l'accueil</a><a class="btn btn-ghost" href="contact.html">Nous contacter</a></div>`), "");

}

for (const lang of ["fr", "en"]) { LANG = lang; buildPages(); }
LANG = "fr";

// ---------- CSS, JS ET PHOTO ----------
// Les sources se modifient dans src/ ; le build les recopie dans site/assets/.
for (const f of ["style.css", "app.js", "gerant.jpg"]) copyFileSync(`src/${f}`, `${OUT}/assets/${f}`);
cpSync("src/icones", `${OUT}/assets/icones`, { recursive: true });
cpSync("src/fonds", `${OUT}/assets/fonds`, { recursive: true, filter: (f) => !f.endsWith(".txt") });
rmSync(`${OUT}/assets/medias`, { recursive: true, force: true });
cpSync("src/medias", `${OUT}/assets/medias`, { recursive: true, filter: (f) => !f.endsWith(".txt") });

// ---------- ROBOTS + SITEMAP ----------
const PAGES = ["index.html", "formation.html", "formation-management-qualite.html", "formation-ressources-humaines.html", "formation-gestion-de-projet.html", "audit.html", "conseil-organisation.html", "commerce.html", "financement-fdfp.html", "partenaires-evenements.html", "a-propos.html", "mot-du-gerant.html", "catalogue.html", "faq.html", "contact.html", "mentions-legales.html"];
writeFileSync(`${OUT}/robots.txt`, C.enLigne ? `User-agent: *\nAllow: /\nSitemap: ${C.url}/sitemap.xml\n` : `User-agent: *\nDisallow: /\n`);
writeFileSync(`${OUT}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.flatMap((p) => ["", "en/"].map((d) => `<url><loc>${C.url}/${d}${p === "index.html" ? "" : p}</loc></url>`)).join("\n")}\n</urlset>\n`);

// ---------- 3D d'accueil ----------
const THREE_SRI = "sha512-dLxUelApnYxpLt6K2iomGngnHO83iUvZytA3YjDUCjT0HDOHKXnVYdf3hU4JjM8uEhxf9nD1/ey98U3t2vZ0qQ=="; // three.js r128 sur cdnjs
writeFileSync(`${OUT}/assets/hero3d-boot.js`, readFileSync("src/hero3d-boot.js", "utf8").replace("__SRI__", `s.integrity = "${THREE_SRI}";`));
writeFileSync(`${OUT}/assets/hero3d.js`, readFileSync("src/hero3d.js", "utf8"));

// ---------- GARDE-FOUS ----------
if (process.env.I18N_DUMP) writeFileSync(process.env.I18N_DUMP, JSON.stringify([...MISSING], null, 1));
if (MISSING.size) console.warn(`⚠ ${MISSING.size} texte(s) sans traduction anglaise (ajouter dans src/i18n-en.json) : ` + [...MISSING].slice(0, 5).map((x) => JSON.stringify(x.slice(0, 50))).join(", ") + " …");
const alertes = [];
if (!telOk) alertes.push("téléphone = placeholder");
if (!C.analytics.ga4) alertes.push("mesure d'audience non configurée (C.analytics.ga4)");
if (!C.enLigne) alertes.push("enLigne=false : site en noindex (normal pour la maquette)");
if (alertes.length) console.warn("⚠ À traiter avant mise en ligne : " + alertes.join(" ; "));

console.log("Site généré dans ./" + OUT);
