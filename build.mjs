// Générateur du site AUDICCOM (maquette). Usage : node build.mjs  -> écrit dans ./site
import { mkdirSync, writeFileSync } from "node:fs";

// ---- À CONFIRMER AVEC LE CABINET (valeurs provisoires) ----
const C = {
  nom: "AUDICCOM",
  slogan: "La clef pour votre performance",
  tel: "+225 00 00 00 00 00",
  email: "contact@audiccom.net",
  adresse: "Immeuble Saphir Center, Cocody, Abidjan",
  bp: "01 BP 5536 Abidjan 01",
};

const OUT = "site";
mkdirSync(`${OUT}/assets`, { recursive: true });

const NAV = [
  ["index.html", "Accueil"],
  ["formation.html", "Formation", [
    ["formation.html", "Toutes les formations"],
    ["formation-management-qualite.html", "Management de la qualité"],
    ["formation-ressources-humaines.html", "Gestion des ressources humaines"],
    ["formation-gestion-de-projet.html", "Gestion de projet"],
  ]],
  ["audit.html", "Audit"],
  ["conseil-organisation.html", "Conseil & organisation"],
  ["commerce.html", "Commerce"],
  ["financement-fdfp.html", "Financement FDFP"],
  ["a-propos.html", "À propos"],
];

const esc = (s) => s;
const ul = (a) => `<ul class="check">${a.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const cards = (items, cols = 3) =>
  `<div class="grid g${cols}">${items
    .map(
      ([t, d, href, ico]) => `<${href ? "a href=\"" + href + "\"" : "div"} class="card${href ? " k-" + (href.match(/^(audit|conseil|formation|commerce)/) || [, ""])[1] : ""}">
      ${ico ? `<span class="ico">${ico}</span>` : ""}<h3>${t}</h3><p>${d}</p>${href ? `<span class="more">En savoir plus →</span>` : ""}</${href ? "a" : "div"}>`
    )
    .join("")}</div>`;
const steps = (items) =>
  `<ol class="steps">${items.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join("")}</ol>`;
const faq = (items) =>
  `<div class="faq">${items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>`;
const section = (title, inner, cls = "", kicker = "") =>
  `<section class="sec ${cls}"><div class="wrap">${kicker ? `<p class="kicker">${kicker}</p>` : ""}${title ? `<h2>${title}</h2>` : ""}${inner}</div></section>`;
const cta = (t = "Parlons de votre besoin", d = "Décrivez-nous votre situation : nous revenons vers vous avec une première orientation, sans engagement.") =>
  `<section class="cta"><div class="wrap"><div><h2>${t}</h2><p>${d}</p></div><a class="btn btn-gold" href="contact.html">Demander un devis</a></div></section>`;
const hero = (kicker, h1, lead, crumbs = "", extra = "") =>
  `<header class="hero"><div class="wrap">${crumbs}<p class="kicker">${kicker}</p><h1>${h1}</h1><p class="lead">${lead}</p>${extra}</div></header>`;
const crumbs = (...c) => `<nav class="crumbs" aria-label="Fil d'Ariane"><a href="index.html">Accueil</a>${c.map(([h, t]) => ` / ${h ? `<a href="${h}">${t}</a>` : `<span>${t}</span>`}`).join("")}</nav>`;
const split = (left, right) => `<div class="split"><div>${left}</div><aside>${right}</aside></div>`;
const side = (t, inner) => `<div class="panel"><h3>${t}</h3>${inner}</div>`;
const fdfpNote = `<div class="panel gold"><h3>Prise en charge FDFP</h3><p>Cabinet habilité par le FDFP : selon votre situation, tout ou partie de la formation peut être financée.</p><a class="more" href="financement-fdfp.html">Comment ça marche →</a></div>`;

function page(file, title, desc, body, active) {
  const nav = NAV.map(([h, t, sub]) =>
    sub
      ? `<li class="has-sub${active && active.startsWith("formation") ? " on" : ""}"><a href="${h}">${t}</a><button class="sub-btn" aria-label="Ouvrir le sous-menu">▾</button><ul class="sub">${sub.map(([sh, st]) => `<li><a href="${sh}">${st}</a></li>`).join("")}</ul></li>`
      : `<li${active === h ? ' class="on"' : ""}><a href="${h}">${t}</a></li>`
  ).join("");
  const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} | ${C.nom}</title><meta name="description" content="${desc}">
<link rel="icon" href="assets/logo.jpg"><link rel="stylesheet" href="assets/style.css"></head><body data-acc="${(file.match(/^(audit|conseil|formation|commerce)/) || [, ""])[1]}">
<div class="top"><div class="wrap"><span>${C.adresse}</span><span><a href="tel:${C.tel.replace(/\s/g, "")}">${C.tel}</a> · <a href="mailto:${C.email}">${C.email}</a></span></div></div>
<header class="bar"><div class="wrap">
<a class="logo" href="index.html" aria-label="${C.nom} – accueil"><img src="assets/logo.jpg" alt="" width="52" height="52"><span><b>${C.nom}</b><small>${C.slogan}</small></span></a>
<button class="burger" aria-label="Menu" aria-expanded="false">☰</button>
<nav class="nav"><ul>${nav}</ul><a class="btn btn-gold btn-sm" href="contact.html">Demander un devis</a></nav>
</div></header>
<main>${body}</main>
<footer class="foot"><div class="wrap fgrid">
<div><a class="logo light" href="index.html"><img src="assets/logo.jpg" alt="" width="52" height="52"><span><b>${C.nom}</b><small>${C.slogan}</small></span></a>
<p>Audit, conseil, formation et commerce. Cabinet habilité par le FDFP.</p></div>
<div><h4>Services</h4><ul><li><a href="formation.html">Formation</a></li><li><a href="audit.html">Audit</a></li><li><a href="conseil-organisation.html">Conseil &amp; organisation</a></li><li><a href="commerce.html">Commerce</a></li><li><a href="financement-fdfp.html">Financement FDFP</a></li></ul></div>
<div><h4>Formations</h4><ul><li><a href="formation-management-qualite.html">Management de la qualité</a></li><li><a href="formation-ressources-humaines.html">Ressources humaines</a></li><li><a href="formation-gestion-de-projet.html">Gestion de projet</a></li></ul></div>
<div><h4>Contact</h4><ul><li>${C.adresse}</li><li>${C.bp}</li><li><a href="tel:${C.tel.replace(/\s/g, "")}">${C.tel}</a></li><li><a href="mailto:${C.email}">${C.email}</a></li></ul></div>
</div><div class="wrap legal">© ${new Date().getFullYear()} ${C.nom} Sarl · <a href="contact.html">Contact</a> · Maquette de proposition – coordonnées et contenus à valider.</div></footer>
<script src="assets/app.js"></script></body></html>`;
  writeFileSync(`${OUT}/${file}`, html);
}

// ---------- ACCUEIL ----------
page("index.html", "Cabinet de formation, audit et conseil à Abidjan",
  "AUDICCOM, cabinet de formation, d'audit et de conseil en organisation et management à Abidjan, habilité par le FDFP.",
  `<header class="hero home"><div class="wrap"><div><p class="kicker">Abidjan · Côte d'Ivoire</p>
<h1>La clef pour votre <em>performance</em>.</h1>
<p class="lead">Audit, conseil, formation et commerce : nous aidons les entreprises et les institutions à structurer leurs équipes et leurs méthodes.</p>
<div class="actions"><a class="btn btn-gold" href="contact.html">Demander un devis</a><a class="btn btn-ghost" href="formation.html">Voir les formations</a></div>
<ul class="badges"><li>Cabinet habilité FDFP</li><li>Formations inter et intra-entreprise</li><li>Cocody, Abidjan</li></ul></div>
<img class="herologo" src="assets/logo.jpg" alt="Logo AUDICCOM : audit, conseil, formation, commerce" width="240" height="240"></div></header>`
  + section("Quatre métiers, un seul interlocuteur", cards([
    ["Audit", "Un regard indépendant sur votre organisation, vos processus et vos pratiques, avec des recommandations applicables.", "audit.html", "🔍"],
    ["Conseil & organisation", "Diagnostic, structuration, procédures, pilotage : nous vous accompagnons jusqu'à la mise en œuvre.", "conseil-organisation.html", "🧭"],
    ["Formation", "Qualité, ressources humaines, gestion de projet : des sessions pratiques pour vos équipes, en inter ou en intra-entreprise.", "formation.html", "🎓"],
    ["Commerce", "Développement commercial, structuration de l'offre et appui à la vente pour accélérer votre activité.", "commerce.html", "🛒"],
  ], 4), "", "Nos services")
  + section("Nos domaines de formation", cards([
    ["Management de la qualité", "Démarche qualité, processus, audit interne, amélioration continue.", "formation-management-qualite.html"],
    ["Gestion des ressources humaines", "Recrutement, paie, droit du travail, gestion des compétences, management d'équipe.", "formation-ressources-humaines.html"],
    ["Gestion de projet", "Planifier, budgéter, piloter et livrer vos projets dans les délais.", "formation-gestion-de-projet.html"],
  ]), "alt")
  + section("", split(
    `<p class="kicker">Financement</p><h2>Vos formations peuvent être prises en charge</h2><p>AUDICCOM est habilité par le Fonds de Développement de la Formation Professionnelle (FDFP). Certains de nos clients bénéficient ainsi d'un financement complémentaire pour la formation de leurs agents.</p><a class="btn btn-navy" href="financement-fdfp.html">Comprendre le financement FDFP</a>`,
    side("Notre méthode", ul(["Écoute et cadrage de votre besoin", "Proposition claire : périmètre, durée, coût", "Intervention par des consultants-formateurs", "Évaluation et suivi après mission"]))))
  + section("Pourquoi choisir AUDICCOM", cards([
    ["Pragmatisme", "Des outils et méthodes que vos équipes peuvent appliquer dès le lendemain.", "", "✔"],
    ["Sur mesure", "Chaque mission est adaptée à votre secteur, votre taille et votre contexte.", "", "✔"],
    ["Un cabinet agréé", "Habilitation FDFP et accompagnement dans vos démarches de financement.", "", "✔"],
  ]), "alt")
  + cta(), "index.html");

// ---------- FORMATION (hub) ----------
page("formation.html", "Formations professionnelles",
  "Formations en management de la qualité, gestion des ressources humaines et gestion de projet à Abidjan. Inter et intra-entreprise, éligibles FDFP.",
  hero("Formation", "Des formations qui changent les pratiques", "Sessions courtes et concrètes, animées par des consultants-formateurs, pour monter vos équipes en compétence.", crumbs([null, "Formation"]))
  + section("Nos trois domaines", cards([
    ["Management de la qualité", "Comprendre et déployer un système qualité, conduire des audits internes, animer l'amélioration continue.", "formation-management-qualite.html", "✅"],
    ["Gestion des ressources humaines", "Maîtriser les fondamentaux RH, du recrutement à la paie, en passant par le droit du travail.", "formation-ressources-humaines.html", "👥"],
    ["Gestion de projet", "Cadrer, planifier, budgéter et piloter vos projets avec des méthodes éprouvées.", "formation-gestion-de-projet.html", "📋"],
  ]))
  + section("Comment nous formons", split(
    steps([["Cadrage", "Analyse de vos besoins et du niveau de vos participants."], ["Conception", "Programme, cas pratiques et supports adaptés à votre activité."], ["Animation", "Alternance d'apports, d'exercices et d'échanges."], ["Évaluation", "Évaluation des acquis et bilan de fin de session."]]),
    side("Deux formats", `<p><b>Inter-entreprise</b><br>Sessions ouvertes à plusieurs organisations, calendrier publié.</p><p><b>Intra-entreprise</b><br>Session dédiée à vos équipes, dans vos locaux ou les nôtres.</p>`) + fdfpNote), "alt")
  + section("Questions fréquentes", faq([
    ["Les formations sont-elles prises en charge ?", "Le cabinet est habilité par le FDFP. Selon votre situation (entreprise contributrice, plan de formation), un financement complémentaire est possible. Voir la page Financement FDFP."],
    ["Peut-on demander une formation sur mesure ?", "Oui. Nous concevons des programmes dédiés à votre secteur et à vos enjeux, en intra-entreprise."],
    ["Recevra-t-on une attestation ?", "Une attestation de formation est remise à l'issue de chaque session."],
  ]))
  + cta("Un besoin de formation ?", "Dites-nous qui vous souhaitez former et sur quel sujet : nous vous proposons un programme et un devis."), "formation.html");

// ---------- FORMATIONS détaillées ----------
const formation = (file, titre, desc, accroche, publics, objectifs, modules, faqs) =>
  page(file, titre, desc,
    hero("Formation", titre, accroche, crumbs(["formation.html", "Formation"], [null, titre]))
    + section("", split(
      `<h2>Objectifs</h2>${ul(objectifs)}<h2>Programme (exemples de modules)</h2><div class="mods">${modules.map(([t, d]) => `<div class="mod"><h3>${t}</h3><p>${d}</p></div>`).join("")}</div>`,
      side("En bref", `<dl><dt>Public</dt><dd>${publics}</dd><dt>Formats</dt><dd>Inter ou intra-entreprise</dd><dt>Méthode</dt><dd>Apports, cas pratiques, échanges</dd><dt>Durée</dt><dd>À définir selon le besoin</dd></dl><a class="btn btn-gold btn-block" href="contact.html">Demander le programme</a>`) + fdfpNote))
    + section("Questions fréquentes", faq(faqs), "alt")
    + cta("Former vos équipes", "Demandez le programme détaillé, les dates de session ou un devis intra-entreprise."), "formation.html");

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
  hero("Audit", "Un regard indépendant sur votre organisation", "Nous évaluons vos processus, vos pratiques et vos risques, et vous remettons des recommandations claires et priorisées.", crumbs([null, "Audit"]))
  + section("", split(
    `<h2>Ce que nous auditons</h2>${cards([["Organisation & gouvernance", "Structure, rôles, délégations, circuits de décision."], ["Processus & procédures", "Fonctionnement réel, écarts, points de blocage."], ["Ressources humaines", "Pratiques RH, dossiers du personnel, conformité."], ["Système qualité", "Audit interne, conformité aux exigences, plans d'action."]], 2)}`,
    side("Livrables", ul(["Rapport d'audit synthétique", "Constats classés par niveau de risque", "Plan d'actions priorisé", "Restitution à la direction"])) + side("Pour qui ?", `<p>Entreprises, associations, ONG et institutions qui veulent mesurer leurs pratiques ou se préparer à un contrôle.</p>`)))
  + section("Notre démarche", steps([["Cadrage", "Objectifs, périmètre, calendrier, interlocuteurs."], ["Collecte", "Entretiens, observation, revue documentaire."], ["Analyse", "Constats, causes, niveau de risque."], ["Restitution", "Rapport et plan d'actions présentés à la direction."]]), "alt")
  + section("Questions fréquentes", faq([["Cet audit remplace-t-il un commissariat aux comptes ?", "Non. Il s'agit d'un audit d'organisation et de pratiques ; il ne remplace pas l'audit légal des comptes."], ["Combien de temps dure une mission ?", "De quelques jours à plusieurs semaines selon le périmètre, précisé dans la proposition."], ["Nos informations restent-elles confidentielles ?", "Oui, nos missions sont encadrées par un engagement de confidentialité."]]))
  + cta("Faire auditer votre organisation", "Précisez votre contexte et le périmètre souhaité : nous vous répondons avec une proposition."), "audit.html");

// ---------- CONSEIL ----------
page("conseil-organisation.html", "Conseil en organisation et management",
  "Conseil en organisation et management à Abidjan : diagnostic, structuration, procédures, tableaux de bord.",
  hero("Conseil & organisation", "Structurer pour mieux piloter", "Nous vous aidons à clarifier votre organisation, formaliser vos méthodes et installer un pilotage simple.", crumbs([null, "Conseil & organisation"]))
  + section("", split(
    `<h2>Nos accompagnements</h2>${cards([["Diagnostic organisationnel", "État des lieux, forces, dysfonctionnements, priorités."], ["Organigramme & fiches de poste", "Rôles, responsabilités, circuits de décision."], ["Procédures & manuel", "Formalisation des processus clés."], ["Tableaux de bord", "Indicateurs et rituels de pilotage."], ["Démarche qualité", "Préparation et suivi d'un système de management de la qualité."], ["Accompagnement du changement", "Communication, formation, appropriation par les équipes."]], 2)}`,
    side("Ce que vous obtenez", ul(["Une organisation lisible", "Des procédures utilisables", "Des équipes alignées", "Un pilotage par les chiffres"])) + side("Pour qui ?", `<p>Dirigeants de PME, directions générales, associations, ONG et structures en croissance.</p>`)))
  + section("Déroulement d'une mission", steps([["Diagnostic", "Comprendre votre situation et fixer les priorités."], ["Conception", "Construire l'organisation et les outils cibles."], ["Déploiement", "Mettre en place avec vos équipes."], ["Suivi", "Mesurer les résultats et ajuster."]]), "alt")
  + section("Questions fréquentes", faq([["Intervenez-vous jusqu'à la mise en œuvre ?", "Oui, l'accompagnement peut couvrir le diagnostic, la conception et le déploiement, avec transfert de compétences."], ["Peut-on combiner conseil et formation ?", "C'est même recommandé : former vos équipes aux nouvelles méthodes facilite leur adoption."]]))
  + cta(), "conseil-organisation.html");

// ---------- COMMERCE ---------- (contenu provisoire : le logo affiche « Commerce », périmètre exact à confirmer)
page("commerce.html", "Commerce et développement commercial",
  "AUDICCOM Commerce à Abidjan : structuration de l'offre commerciale, appui à la vente et développement de l'activité.",
  hero("Commerce", "Développer votre activité commerciale", "Structurer votre offre, outiller vos équipes de vente et suivre vos résultats pour gagner de nouveaux clients.", crumbs([null, "Commerce"]))
  + section("", split(
    `<h2>Nos appuis</h2>${cards([["Stratégie commerciale", "Cibles, positionnement, offre et politique de prix."], ["Organisation de la vente", "Processus de prospection, suivi des clients, objectifs."], ["Outils et tableaux de bord", "Fichier clients, suivi des ventes, indicateurs."], ["Formation des équipes", "Techniques de vente, relation client, négociation.", "formation.html"]], 2)}`,
    side("Pour qui ?", `<p>Commerçants, PME, distributeurs, start-ups et structures qui souhaitent structurer et développer leurs ventes.</p>`) + side("Ce que vous obtenez", ul(["Une offre claire", "Une équipe de vente outillée", "Un suivi chiffré des résultats"]))))
  + section("Notre démarche", steps([["Diagnostic", "Offre, marché, clients, organisation actuelle."], ["Plan d'action", "Priorités, objectifs et moyens."], ["Mise en œuvre", "Outils, formation et accompagnement."], ["Suivi", "Indicateurs et ajustements."]]), "alt")
  + section("Questions fréquentes", faq([["Quel type de commerce accompagnez-vous ?", "Cette page décrit l'offre générale ; le périmètre précis (négoce, distribution, appui aux commerçants…) sera adapté avec le cabinet."], ["Peut-on lier cet appui à une formation ?", "Oui, un module de formation commerciale peut accompagner la mission."]]))
  + cta("Développer vos ventes", "Présentez votre activité et vos objectifs : nous vous proposons un accompagnement adapté."), "commerce.html");

// ---------- FDFP ----------
page("financement-fdfp.html", "Financement de la formation (FDFP)",
  "AUDICCOM est habilité par le FDFP : comprendre comment financer la formation de vos agents.",
  hero("Financement", "Faire financer vos formations par le FDFP", "AUDICCOM est habilité par le Fonds de Développement de la Formation Professionnelle. Certains de nos clients bénéficient ainsi d'un financement complémentaire pour former leurs agents.", crumbs([null, "Financement FDFP"]))
  + section("En 4 étapes", steps([["Identifier le besoin", "Nous définissons avec vous les formations utiles."], ["Préparer le dossier", "Nous vous aidons à préparer les pièces et le plan de formation."], ["Réaliser la formation", "La session est animée par nos consultants-formateurs."], ["Bilan et justificatifs", "Attestations et documents nécessaires au suivi du financement."]]))
  + section("Bon à savoir", split(
    `<p>Les conditions de prise en charge (entreprise contributrice, délais de dépôt, taux) sont fixées par le FDFP et peuvent évoluer. Nous vous accompagnons pour vérifier votre situation avant l'inscription.</p>`,
    `<div class="panel"><h3>À vérifier avec le FDFP</h3>${ul(["Votre éligibilité", "Les dates limites de dépôt du plan", "Les pièces à fournir"])}<a class="more" href="https://fdfp.ci" rel="noopener" target="_blank">Site du FDFP →</a></div>`), "alt")
  + section("Questions fréquentes", faq([["La prise en charge est-elle automatique ?", "Non, elle dépend de votre situation et des règles du FDFP. Nous vous aidons à la vérifier."], ["Quelles formations sont concernées ?", "Les formations de notre catalogue peuvent être proposées dans le cadre de votre plan de formation ; confirmation au cas par cas."]]))
  + cta("Vérifier votre éligibilité", "Contactez-nous avec le nom de votre entreprise et le nombre d'agents à former."), "financement-fdfp.html");

// ---------- À PROPOS ----------
page("a-propos.html", "À propos du cabinet",
  "AUDICCOM : cabinet de formation, d'audit et de conseil en organisation et management à Abidjan.",
  hero("À propos", "Un cabinet à taille humaine, tourné vers vos résultats", "AUDICCOM est un cabinet de formation, d'audit et de conseil en organisation et management, établi à Cocody, Abidjan.", crumbs([null, "À propos"]))
  + section("", split(
    `<h2>Notre mission</h2><p>Aider les organisations à mieux fonctionner : des équipes formées, des processus clairs, un pilotage fiable. Notre slogan résume notre ambition : être la clef de votre performance.</p><h2>Nos valeurs</h2>${ul(["Rigueur et indépendance", "Pragmatisme et sens du concret", "Confidentialité", "Transfert de compétences vers vos équipes"])}`,
    side("En bref", `<dl><dt>Métiers</dt><dd>Formation, audit, conseil</dd><dt>Habilitation</dt><dd>FDFP</dd><dt>Siège</dt><dd>${C.adresse}</dd></dl>`)))
  + section("L'équipe", `<p>Présentez ici les dirigeants et consultants-formateurs (photo, fonction, domaine d'expertise). <em>Section à compléter avec le cabinet.</em></p>`, "alt")
  + cta(), "a-propos.html");

// ---------- CONTACT ----------
page("contact.html", "Contact et demande de devis",
  "Contactez AUDICCOM à Abidjan pour une formation, un audit ou une mission de conseil.",
  hero("Contact", "Parlons de votre projet", "Décrivez votre besoin : nous revenons vers vous rapidement avec une première orientation.", crumbs([null, "Contact"]))
  + section("", split(
    `<form class="form" id="devis" novalidate>
<label>Nom et prénom<input name="nom" required autocomplete="name"></label>
<label>Entreprise / organisation<input name="org" autocomplete="organization"></label>
<div class="two"><label>Téléphone<input name="tel" type="tel" autocomplete="tel"></label><label>Email<input name="email" type="email" required autocomplete="email"></label></div>
<label>Service concerné<select name="service"><option>Formation – Management de la qualité</option><option>Formation – Ressources humaines</option><option>Formation – Gestion de projet</option><option>Audit</option><option>Conseil & organisation</option><option>Commerce</option><option>Financement FDFP</option><option>Autre</option></select></label>
<label>Votre besoin<textarea name="msg" rows="5" required></textarea></label>
<button class="btn btn-gold" type="submit">Envoyer ma demande</button>
<p class="ok" hidden>Merci ! (Maquette : le formulaire sera relié à une adresse email à la mise en ligne.)</p></form>`,
    side("Coordonnées", `<dl><dt>Adresse</dt><dd>${C.adresse}<br>${C.bp}</dd><dt>Téléphone</dt><dd><a href="tel:${C.tel.replace(/\s/g, "")}">${C.tel}</a></dd><dt>Email</dt><dd><a href="mailto:${C.email}">${C.email}</a></dd></dl>`)))
  , "contact.html");

// ---------- CSS ----------
writeFileSync(`${OUT}/assets/style.css`, `
:root{--navy:#0f2a4a;--navy2:#173a63;--gold:#e3c100;--gold2:#a88f00;--blue:#5b9cd4;--blue2:#2f6fb0;--green:#abcf8f;--green2:#4f8a3a;--acc:var(--gold);--acct:var(--gold2);--bg:#f5f7fb;--ink:#1b2430;--mut:#5b6677;--line:#dde3ec;--card:#fff;--r:14px}
@media (prefers-color-scheme:dark){:root{--bg:#0c1522;--ink:#e8edf5;--mut:#a3afc0;--line:#25344a;--card:#12202f}}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:var(--bg)}
a{color:inherit}img{max-width:100%}
.wrap{max-width:1140px;margin:0 auto;padding:0 20px}
.top{background:var(--navy);color:#cfd9e8;font-size:13px}.top .wrap{display:flex;justify-content:space-between;gap:12px;padding:7px 20px;flex-wrap:wrap}.top a{text-decoration:none}
.bar{position:sticky;top:0;z-index:20;background:var(--card);border-bottom:1px solid var(--line)}
.bar .wrap{display:flex;align-items:center;justify-content:space-between;height:68px;gap:16px}
.logo{display:flex;align-items:center;gap:10px;text-decoration:none}
.logo img{width:52px;height:52px;border-radius:50%;background:#fff;display:block}
.logo.light img{box-shadow:0 0 0 3px rgba(255,255,255,.15)}
body[data-acc=audit]{--acc:var(--gold);--acct:var(--gold2)}
body[data-acc=conseil]{--acc:var(--blue);--acct:var(--blue2)}
body[data-acc=formation]{--acc:#3f86c8;--acct:var(--blue2)}
body[data-acc=commerce]{--acc:var(--green);--acct:var(--green2)}
.hero{border-bottom:6px solid var(--acc)}
.hero .kicker{color:var(--acc)}.sec .kicker{color:var(--acct)}
.check li:before{color:var(--acct)}.mod{border-left-color:var(--acc)}
.card.k-audit{border-top:5px solid var(--gold)}.card.k-conseil{border-top:5px solid var(--blue)}.card.k-formation{border-top:5px solid #3f86c8}.card.k-commerce{border-top:5px solid var(--green)}
.quad{display:flex;gap:6px;margin-top:22px}.quad i{height:6px;flex:1;border-radius:4px}
.herologo{width:min(240px,60vw);height:auto;border-radius:50%;background:#fff;padding:6px;box-shadow:0 20px 50px rgba(0,0,0,.35)}
.hero.home .wrap{display:grid;grid-template-columns:1fr auto;gap:40px;align-items:center}
@media (max-width:900px){.hero.home .wrap{grid-template-columns:1fr}.herologo{display:none}}
.g4{grid-template-columns:repeat(4,1fr)}
.logo b{display:block;letter-spacing:.06em;line-height:1.1}.logo small{display:block;font-size:11px;color:var(--mut)}
.logo.light b{color:#fff}.logo.light small{color:#9fb0c8}
.nav{display:flex;align-items:center;gap:18px}.nav ul{display:flex;gap:4px;list-style:none;margin:0;padding:0}
.nav li{position:relative}.nav li>a{display:block;padding:10px 12px;border-radius:8px;text-decoration:none;font-weight:500;font-size:15px}
.nav li>a:hover,.nav li.on>a{background:var(--bg);color:var(--navy2)}
@media (prefers-color-scheme:dark){.nav li.on>a,.nav li>a:hover{color:var(--gold)}}
.sub-btn{display:none}.nav .sub{display:none;flex-direction:column;gap:0;position:absolute;left:0;top:100%;min-width:260px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:6px;list-style:none;margin:0;box-shadow:0 12px 30px rgba(0,0,0,.12)}
.nav .has-sub:hover .sub,.nav .has-sub:focus-within .sub{display:flex}.sub a{display:block;padding:9px 12px;border-radius:8px;text-decoration:none;font-size:14.5px;white-space:nowrap}.sub a:hover{background:var(--bg)}
.logo small{white-space:nowrap}.nav li>a{white-space:nowrap}
.burger{display:none;background:none;border:1px solid var(--line);border-radius:8px;font-size:22px;padding:4px 12px;color:var(--ink)}
.btn{display:inline-block;padding:12px 22px;border-radius:10px;font-weight:600;text-decoration:none;border:2px solid transparent;cursor:pointer;font:inherit;font-weight:600}
.btn-gold{background:var(--gold);color:#1b1500}.btn-gold:hover{background:#f0ce00}
.btn-navy{background:var(--navy);color:#fff}.btn-navy:hover{background:var(--navy2)}
.btn-ghost{border-color:rgba(255,255,255,.5);color:#fff}.btn-ghost:hover{background:rgba(255,255,255,.12)}
.btn-sm{padding:9px 16px;font-size:14px}.btn-block{display:block;text-align:center;margin-top:14px}
.hero{background:linear-gradient(135deg,var(--navy),var(--navy2));color:#fff;padding:56px 0 60px}
.hero.home{padding:86px 0 80px;background:radial-gradient(900px 400px at 85% 10%,rgba(232,163,23,.22),transparent),linear-gradient(135deg,var(--navy),var(--navy2))}
.hero h1{font-size:clamp(30px,5vw,52px);line-height:1.12;margin:8px 0 14px;max-width:820px}.hero h1 em{font-style:normal;color:var(--gold)}
.lead{font-size:clamp(17px,2vw,20px);color:#d5deeb;max-width:720px;margin:0}
.kicker{margin:0;text-transform:uppercase;letter-spacing:.14em;font-size:12.5px;font-weight:700;color:var(--gold)}
.sec .kicker{color:var(--gold2)}
.actions{display:flex;gap:12px;flex-wrap:wrap;margin:28px 0 8px}
.badges{display:flex;gap:10px;flex-wrap:wrap;list-style:none;padding:0;margin:26px 0 0}.badges li{padding:6px 14px;border:1px solid rgba(255,255,255,.28);border-radius:99px;font-size:14px;color:#e4ebf5}
.crumbs{font-size:13.5px;color:#a9b9d0;margin-bottom:14px}.crumbs a{color:#cfd9e8}
.sec{padding:60px 0}.sec.alt{background:var(--card);border-block:1px solid var(--line)}
.sec h2{font-size:clamp(24px,3vw,34px);line-height:1.2;margin:0 0 24px}.sec h2:not(:first-child){margin-top:36px}
.grid{display:grid;gap:18px}.g3{grid-template-columns:repeat(3,1fr)}.g2{grid-template-columns:repeat(2,1fr)}
.card{display:block;background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:24px;text-decoration:none}
.alt .card{background:var(--bg)}
a.card{transition:transform .15s,box-shadow .15s}a.card:hover{transform:translateY(-3px);box-shadow:0 12px 28px rgba(15,42,74,.14)}
.card h3{margin:0 0 8px;font-size:19px}.card p{margin:0;color:var(--mut);font-size:15.5px}.ico{font-size:28px;display:block;margin-bottom:10px}
.more{display:inline-block;margin-top:14px;font-weight:600;color:var(--navy2);text-decoration:none}
@media (prefers-color-scheme:dark){.more{color:var(--gold)}}
.split{display:grid;grid-template-columns:1.6fr 1fr;gap:36px;align-items:start}
.panel{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:22px;margin-bottom:18px}.alt .panel{background:var(--bg)}
.panel h3{margin:0 0 10px}.panel.gold{border-color:var(--gold);background:rgba(232,163,23,.1)}
dl{margin:0}dt{font-weight:700;font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:var(--mut);margin-top:12px}dd{margin:2px 0 0}
.check{list-style:none;padding:0;margin:0 0 18px}.check li{padding:6px 0 6px 28px;position:relative}.check li:before{content:"✓";position:absolute;left:0;color:var(--gold2);font-weight:800}
.mods{display:grid;gap:12px}.mod{border-left:4px solid var(--gold);background:var(--card);border-radius:0 12px 12px 0;padding:14px 18px;border-block:1px solid var(--line);border-right:1px solid var(--line)}.mod h3{margin:0 0 4px;font-size:17px}.mod p{margin:0;color:var(--mut)}
.steps{list-style:none;counter-reset:s;padding:0;margin:0;display:grid;grid-template-columns:repeat(4,1fr);gap:18px}
.steps li{counter-increment:s;background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:22px;position:relative}
.alt .steps li{background:var(--bg)}
.steps li:before{content:counter(s);display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--navy);color:var(--gold);font-weight:700;margin-bottom:10px}
.steps h3{margin:0 0 6px;font-size:17px}.steps p{margin:0;color:var(--mut);font-size:15px}
.split .steps{grid-template-columns:1fr 1fr}
.faq details{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 18px;margin-bottom:10px}.alt .faq details{background:var(--bg)}
.faq summary{cursor:pointer;font-weight:600}.faq p{margin:10px 0 0;color:var(--mut)}
.cta{background:var(--navy);color:#fff;padding:46px 0}.cta .wrap{display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap}.cta h2{margin:0 0 6px;font-size:28px}.cta p{margin:0;color:#c9d5e6;max-width:640px}
.form{display:grid;gap:14px}.form label{display:grid;gap:6px;font-weight:600;font-size:14.5px}
.form input,.form select,.form textarea{font:inherit;padding:11px 12px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink)}
.form input:focus,.form select:focus,.form textarea:focus{outline:2px solid var(--gold);border-color:transparent}
.two{display:grid;grid-template-columns:1fr 1fr;gap:14px}.ok{color:#1c7a3b;font-weight:600}
.foot{background:#0a1d34;color:#b6c3d6;padding-top:48px;font-size:14.5px}
.fgrid{display:grid;grid-template-columns:1.4fr 1fr 1fr 1.2fr;gap:30px}.foot h4{color:#fff;margin:0 0 10px}.foot ul{list-style:none;padding:0;margin:0}.foot li{padding:3px 0}.foot a{text-decoration:none}.foot a:hover{color:var(--gold)}
.legal{border-top:1px solid #1d3354;margin-top:34px;padding:18px 20px;font-size:13px;color:#8b9db8}
@media (max-width:900px){
 .g3,.g4,.steps{grid-template-columns:1fr 1fr}.split{grid-template-columns:1fr}.fgrid{grid-template-columns:1fr 1fr}
 .burger{display:block}
 .nav{display:none;position:absolute;left:0;right:0;top:68px;background:var(--card);border-bottom:1px solid var(--line);flex-direction:column;align-items:stretch;padding:12px 20px 20px;gap:10px}
 .nav.open{display:flex}.nav ul{flex-direction:column}
 .has-sub{display:flex;flex-wrap:wrap;align-items:center}.has-sub>a{flex:1}.sub-btn{display:block;background:none;border:0;font-size:18px;color:var(--ink);padding:8px 14px}
 .nav .sub{position:static;display:none;box-shadow:none;border:0;width:100%;padding:0 0 0 12px}.nav .has-sub:hover .sub,.nav .has-sub:focus-within .sub{display:none}.nav .has-sub.open .sub{display:flex}
}
@media (max-width:560px){.g3,.g4,.g2,.steps,.two,.split .steps,.fgrid{grid-template-columns:1fr}.sec{padding:44px 0}.top .wrap{justify-content:center;text-align:center}.hero.home{padding:60px 0}}
`);

// ---------- JS ----------
writeFileSync(`${OUT}/assets/app.js`, `
const b=document.querySelector('.burger'),n=document.querySelector('.nav');
b&&b.addEventListener('click',()=>{const o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
document.querySelectorAll('.sub-btn').forEach(x=>x.addEventListener('click',()=>x.parentElement.classList.toggle('open')));
const f=document.getElementById('devis');
f&&f.addEventListener('submit',e=>{e.preventDefault();if(!f.checkValidity()){f.reportValidity();return}f.querySelector('.ok').hidden=false;f.reset()});
`);

console.log("Site généré dans ./" + OUT);
