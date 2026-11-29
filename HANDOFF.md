# HANDOFF – Site web AUDICCOM Sarl (maquette)

Mis à jour : 2026-11-27

## Objectif
Proposer un site web à AUDICCOM Sarl (Abidjan, Cocody) : cabinet de formation, audit et conseil en organisation et management, habilité FDFP. Une page par service. Inspiré de sites concurrents ivoiriens (CIDAF Consulting, WIN Expertise Conseil, structure « services → page dédiée → FAQ → CTA devis »).

## État
Maquette statique de 14 pages (12 + mentions légales + 404) terminée, générée par `build.mjs` (node) dans `site/` :
accueil, partenaires-evenements, formation (hub) + 3 pages (qualité, RH, gestion de projet), audit, conseil-organisation, financement-fdfp, a-propos, contact.
Aucun lien interne cassé ; rendu desktop et mobile vérifié dans le navigateur intégré (serveur `site-audiccom`, port 8765, voir `.claude/launch.json`).

## À faire / à valider avec le cabinet
- Coordonnées provisoires dans `build.mjs` (objet `C`) : téléphone `+225 00 00 00 00 00` et email `contact@audiccom.net` sont des PLACEHOLDERS.
- Contenus des programmes de formation = exemples génériques, à remplacer par le vrai catalogue (durées, prix, dates).
- Page « À propos » : équipe à compléter ; aucun chiffre, témoignage ni client inventé.
- Formulaire de contact : simulé en JS, à relier à un email/backend.
- Logo, photos, couleurs (bleu marine + or) : propositions à valider.
- Faits sur AUDICCOM non vérifiés à la source : les sites audiccom.net et bcpemploici.org n'ont pas pu être ouverts (connexion refusée / certificat invalide). Infos issues d'extraits de recherche. « Marius Yameogo, associé-gérant » vient de ZoomInfo : non vérifié, non utilisé dans le site.
- Hébergement/domaine/SEO non traités.

## Pièges
- Modifier `build.mjs` puis relancer `node build.mjs` ; ne pas éditer `site/*.html` à la main (écrasés).
- Ouvrir le site via le serveur local, pas en `file://` dans le navigateur intégré (le CSS ne se charge pas).
- Facebook : page de l'homonyme brésilien (facebook.com/audiccom) ≠ AUDICCOM Sarl Abidjan ; aucune page Facebook trouvée pour Abidjan.

## Logo et couleurs (2026-11-26)
Logo fourni (`site/assets/logo.jpg`, 200x200 px : trop petit pour l'agrandir, demander une version haute définition / SVG). Il porte 4 pôles : AUDIT (jaune #e3c100), CONSEIL et FORMATION (bleu #5b9cd4), COMMERCE (vert #abcf8f). Site recoloré : chaque service a sa couleur d'accent (`data-acc` sur `<body>`), fond marine conservé. Page `commerce.html` ajoutée : son contenu est PROVISOIRE (périmètre exact de « Commerce » à confirmer avec le cabinet).

## Icônes (2026-11-27)
Emojis remplacés par des icônes SVG en trait (objet `ICONS` dans `build.mjs`, couleur = accent du service). Bouton burger aussi en SVG. Restent des glyphes texte : flèches « → » et coches « ✓ » (CSS). Vérifié sur l'accueil seulement (desktop).

## Page Partenaires / séances / événements (2026-11-27)
`partenaires-evenements.html` (menu « Événements », lien aussi dans le pied de page). Sections : partenaires (FDFP réel + 3 emplacements logo vides), calendrier des séances (lignes « À confirmer »), types d'événements, bloc « communiquer avec nous ». Contenu PROVISOIRE : aucun partenaire, date ni événement inventé. À fournir par le cabinet : logos/noms des partenaires, vraies sessions (dates, durées, lieux, tarifs), événements, liens newsletter/réseaux sociaux. Menu burger activé dès 1200 px (8 entrées dans le menu). Vérifié : desktop, 1024 px, mobile (pas de débordement).

## Audit webmaster / communication digitale (2026-11-27)
Corrigé dans `build.mjs` : contrastes WCAG AA (or et vert trop clairs en texte, dark mode inclus), lien d'évitement, focus visible, aria du menu, prefers-reduced-motion, impression ; SEO (canonical, Open Graph, JSON-LD, sitemap.xml, robots.txt) ; `enLigne:false` dans `C` => site en noindex + Disallow tant que la maquette n'est pas validée ; formulaire = ouverture de la messagerie pré-remplie (mailto) + consentement + présélection du service depuis les pages formation ; bouton WhatsApp flottant ; pages `mentions-legales.html` (champs [À COMPLÉTER]) et `404.html` ; avertissements en console du build si placeholders restants ; menu burger dès 1260 px.
BLOQUANTS RESTANTS avant mise en ligne (données à obtenir du cabinet) :
1. Vrai téléphone, WhatsApp, email (objet `C`) ; domaine réel (`C.url`, actuellement audiccom.net NON VÉRIFIÉ) ; puis `enLigne: true`.
2. Preuve de l'habilitation FDFP (affichée comme fait sur le site : à justifier) ; vérifier l'URL fdfp.ci.
3. Mentions légales : RCCM, compte contribuable, directeur de publication, hébergeur ; déclaration ARTCI à vérifier.
4. Logo HD / SVG (200 px actuellement, flou en grand et trop petit pour une image de partage OG 1200x630).
5. Formulaire : le mailto dépend du client mail du visiteur ; prévoir un vrai envoi (backend, Formspree ou équivalent) en production.
6. Contenus réels : catalogue, sessions, équipe, partenaires, preuves sociales (clients, témoignages) ; aucun outil de mesure d'audience installé (choisir un outil respectueux de la vie privée + mettre à jour la page confidentialité).

## Carrousel accueil (2026-11-27)
Le bandeau (hero) de l'accueil EST le carrousel : `heroCarousel()` dans `build.mjs`, 7 diapositives (intro avec logo, Formation, Audit, Conseil, Commerce, FDFP, Agenda), couleur d'accent par service. Flèches, points, pause, auto 6 s (coupé si prefers-reduced-motion), swipe, flèches clavier. Le bloc blanc sous le hero a été retiré à la demande. Pages internes : hero inchangé. Sans photos (aucune fournie) : icônes + texte. Menu burger dès 1360 px. Testé : navigation, pause, console propre, rendu desktop ; mobile non revérifié.

## Statistiques (2026-11-28)
Google Analytics 4 branché dans `build.mjs` mais INACTIF tant que `C.analytics.ga4` est vide (aucun script, aucune bannière). Pour l'activer : créer une propriété GA4 (analytics.google.com), copier l'ID de mesure « G-XXXXXXXXXX » dans `C.analytics.ga4`, `git push`. Consentement : bannière Accepter/Refuser, choix gardé en localStorage (`ac_consent`), mode consentement GA (stockage refusé par défaut), IP anonymisées ; la page mentions légales décrit l'usage quand l'ID est présent. Événements envoyés : `whatsapp_click`, `phone_click`, `email_click`, `cta_devis_click` (avec page et libellé), `generate_lead` (envoi du formulaire, avec le service). À marquer comme « événements clés » dans GA4 : generate_lead, whatsapp_click, phone_click. Testé en local avec un faux ID (dataLayer, bannière, consentement) ; pas testé avec un vrai compte GA4. Pour suivre les canaux de communication : lien avec UTM, ex. `?utm_source=facebook&utm_medium=social&utm_campaign=formation-qualite`.

## Menu (2026-11-29)
Menu principal : Accueil, Services (sous-menu : Formation, Audit, Conseil & organisation, Commerce), Financement FDFP, Événements, À propos + bouton « Demander un devis ». Le lien « Services » mène à l'ancre `#services` de l'accueil ; « Services » est surligné sur toutes les pages de service (y compris les 3 formations détaillées, accessibles depuis la page Formation et le pied de page). Barre : logo non tronqué, bouton sur une ligne, menu burger dès 1100 px. L'objet `NAV` de `build.mjs` pilote le menu. La version 3D est sauvegardée sur la branche locale `archive-3d` (non retenue).

## Journal
- 2026-11-29 (2) : menu Services avec 4 sous-menus, barre corrigée ; retour à l'ancienne version (3D archivée).
- 2026-11-28 : mesure d'audience GA4 (inactive en attente de l'ID).
- 2026-11-27 (5) : carrousel déplacé dans le hero de l'accueil (bloc blanc retiré).
- 2026-11-27 (4) : carrousel accueil + correctif chevauchement logo/menu.
- 2026-11-27 (3) : audit webmaster/communication + corrections (voir section ci-dessus).
- 2026-11-27 (2) : page partenaires/séances/événements.
- 2026-11-27 : emojis -> icônes SVG.
- 2026-11-26 (2) : intégration du logo, palette issue du logo, page Commerce.
- 2026-11-26 : recherche concurrents (CIDAF, WIN Expertise, CERIN, etc.), création du générateur et du site, vérification rendu.
