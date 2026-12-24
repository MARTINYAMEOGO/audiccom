# HANDOFF – Site web AUDICCOM Sarl (maquette)

Mis à jour : 2026-12-21

## Objectif
Proposer un site web à AUDICCOM Sarl (Abidjan, Cocody) : cabinet de formation, audit et conseil en organisation et management, habilité FDFP. Une page par service. Inspiré de sites concurrents ivoiriens (CIDAF Consulting, WIN Expertise Conseil, structure « services → page dédiée → FAQ → CTA devis »).

## État
Maquette statique de 14 pages (12 + mentions légales + 404) terminée, générée par `build.mjs` (node) dans `site/` :
accueil, partenaires-evenements, formation (hub) + 3 pages (qualité, RH, gestion de projet), audit, conseil-organisation, financement-fdfp, a-propos, contact.
Aucun lien interne cassé ; rendu desktop et mobile vérifié dans le navigateur intégré (serveur `site-audiccom`, port 8765, voir `.claude/launch.json`).

## À faire / à valider avec le cabinet
- Coordonnées provisoires dans `build.mjs` (objet `C`) : téléphone `+225 00 00 00 00 00` et email `contact@audiccom.com` (domaine confirmé par l'utilisateur ; existence de la boîte non vérifiée) ; le téléphone est un PLACEHOLDER.
- Contenus des programmes de formation = exemples génériques, à remplacer par le vrai catalogue (durées, prix, dates).
- Page « À propos » : équipe à compléter ; aucun chiffre, témoignage ni client inventé.
- Formulaire de contact : simulé en JS, à relier à un email/backend.
- Logo, photos, couleurs (bleu marine + or) : propositions à valider.
- Faits sur AUDICCOM non vérifiés à la source : les sites audiccom.net et bcpemploici.org n'ont pas pu être ouverts (connexion refusée / certificat invalide). Infos issues d'extraits de recherche. Gérant : Marius YAMEOGO (confirmé par l'utilisateur).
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
1. Vrai téléphone, WhatsApp, email (objet `C`) ; domaine audiccom.com à brancher (voir journal du 21/12) ; puis `enLigne: true`.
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

## 3D du carrousel d'accueil (2026-11-29)
Objets 3D animés dans le carrousel d'accueil : (depuis le 2026-12-10 seul le disque-logo de la 1re diapositive reste en 3D, les autres montrent des icônes images), fond transparent, réagissent à la souris, en pause hors écran. Sources : `src/hero3d-boot.js` (chargement différé, accueil uniquement) et `src/hero3d.js` (scène) ; `build.mjs` les copie dans `site/assets/` (ne pas éditer les copies). Three.js r128 depuis cdnjs avec contrôle SRI ; actif seulement si écran ≥ 900 px, WebGL dispo et animations non réduites, sinon visuels de secours (logo / icônes). Mentionné dans les mentions légales. Les effets d'apparition au défilement des autres pages restent sur la branche locale `archive-3d` (non repris). Le disque-logo porte le texte du logo sur chaque face (AUDIT, FORMATION, COMMERCE, CONSEIL), dessiné dans une texture canvas (`logoTexture()` de `src/hero3d.js`) ; il oscille au lieu de tourner à 360° pour que le texte reste lisible (la face arrière est en miroir). Testé à 1280 px (objets Formation, Audit, Conseil, Commerce, accueil) et mobile (rien de chargé). Performances sur téléphone ou PC modeste non mesurées.

## Site bilingue FR / EN (2026-11-29)
Français = racine (`site/*.html`, URLs inchangées) ; anglais = `site/en/*.html` (14 pages chacun). Sélecteur FR/EN dans la barre (renvoie vers la même page dans l'autre langue), `<html lang>`, canonical et `hreflang` (fr, en, x-default) sur chaque page, sitemap avec les deux langues.
Fonctionnement : `build.mjs` génère les pages deux fois (`buildPages()`). Pour l'anglais, chaque texte du HTML final est remplacé par sa traduction dans `src/i18n-en.json` (clé = texte français EXACT, valeur = anglais ; `{Y}` = une année). **Pour modifier un texte français, il faut mettre à jour la clé dans `src/i18n-en.json`** ; sinon le texte reste en français sur le site anglais et le build l'affiche (« N texte(s) sans traduction anglaise »). `I18N_DUMP=chemin.json node build.mjs` écrit la liste complète des textes manquants. Les chaînes de `app.js` (bannière cookies, e-mail du formulaire, pause du carrousel) sont bilingues dans `build.mjs`. Chemin de la 3D : attribut `data-base` du script de démarrage.
Non traduit volontairement : texte gravé dans le logo / disque 3D (AUDIT, FORMATION, COMMERCE, CONSEIL), noms propres, coordonnées. Traduction anglaise rédigée par l'assistant : à faire relire par un anglophone ; textes juridiques (mentions légales) à valider avec le cabinet. Pas de redirection automatique selon la langue du navigateur (choix du visiteur uniquement). Testé : 14 pages EN sans texte français résiduel ni lien cassé, accueil EN avec 3D, formulaire EN (service présélectionné), menu mobile. Non testé : envoi réel du formulaire, avis d'un anglophone natif.

## Refonte visuelle et Mot du Gérant (2026-12-10)
- Nouvelle page `mot-du-gerant.html` (FR et EN), extrait sur l'accueil (ancre `#mot-du-gerant`), sous-menu « À propos » (Le cabinet / Mot du Gérant). Texte : constante `MOT` de `build.mjs`, issu du document fourni ; deux retouches de langue (« d'AUDICCOM », « aussi bien auprès des dirigeants que des équipes »). Gérant : Marius YAMEOGO (confirmé par l'utilisateur le 2026-12-21), affiché sous la photo seulement.
- Photo : `src/gerant.jpg` (840x1050), accentuée avec Pillow (débruitage léger + netteté sur la luminance, aucun traitement IA du visage). Source : image WhatsApp 672x840 ; demander l'original pour mieux.
- Design refait : le CSS et le JS du site sont désormais dans `src/style.css` et `src/app.js` (commentés en français), copiés par le build. Titres en serif système, cartes et boutons revus, bandeaux avec icône du service.
- Le dictionnaire `src/i18n-en.json` contient la traduction du mot du gérant (à faire relire).
- Vérifié : 28 pages à 375 px sans débordement ni lien interne cassé, accueil / mot / audit EN à 1280 px, menu mobile, aucune erreur console. Non vérifié : thème sombre, tablette, impression, envoi du formulaire.
- Publié le 2026-12-21 avec la 3D et le bilingue (voir journal). Non versionnés volontairement : le Word, le zip de prospection, CLAUDE.md.

## Hiérarchie de l'accueil et document Word (2026-12-10, 2)
- Accueil réordonné : carrousel, bande de repères (`reperes()`), besoins (Formation d'abord), domaines de formation, FDFP + méthode, mot du Gérant, appel devis + WhatsApp. Bloc « Pourquoi choisir » et étiquettes du hero retirés. Carrousel et 3D conservés (demande antérieure de l'utilisateur).
- `AUDICCOM - Choix de presentation du site.docx` (racine, non versionné) : raisons des choix, réserves, mesure, et guide de déploiement pour que l'utilisateur publie seul (dont domaine personnalisé). Ne pas utiliser `git add .` (dépôt public).
- Vérifié : accueil 1280 px et 375 px (EN), aucun texte sans traduction, aucune erreur console, rendu du Word (Word installé). Les commandes du guide n'ont pas été rejouées de bout en bout ; le branchement du domaine n'a pas été testé.

## Journal
- 2026-12-24 (2) : onglets = « AUDICCOM » seul, à la demande de l'utilisateur (inconvénient signalé : titres identiques dans les moteurs de recherche).
- 2026-12-24 : titre des onglets « AUDICCOM | page » (nom en premier, visible même tronqué). Publié.
- 2026-12-23 (9) : tout ce qui précède publié à la demande de l'utilisateur ; les mentions « non publié » ci-dessous sont périmées.
- 2026-12-23 (8) : logos de l'en-tête et du pied de page agrandis (52 → 62 px). Non publié.
- 2026-12-23 (7) : mentions « À compléter » retirées du pied de page (libellés seuls). Non publié.
- 2026-12-23 (6) : bloc d'informations aligné sous le texte « AUDICCOM » du pied de page. Non publié.
- 2026-12-23 (5) : bloc IFU/RCCM/accréditation/horaires harmonisé avec les colonnes du pied de page. Non publié.
- 2026-12-23 (4) : centrage du logo annulé ; IFU, RCCM, accréditation FDFP et horaires ajoutés sous le logo (`C.ifu`, `C.rccm`, `C.agrement`, `C.horaires` vides : à demander). En Côte d'Ivoire l'identifiant fiscal est plutôt le NCC, à confirmer. Non publié.
- 2026-12-23 (3) : logo du pied de page centré sur la ligne des colonnes (l'essai sur une ligne seule a été refusé). Non publié.
- 2026-12-23 (2) : phrase de présentation retirée sous le logo du pied de page. Non publié.
- 2026-12-23 : supprimé l'image du logo affichée avant le disque 3D (première diapositive). Non publié.
- 2026-12-22 (11) : lettre du Gérant alignée sur le modèle fourni (texte foncé, justifié, sans coupure de mots). Signature finale non remise (retirée plus tôt à sa demande). Publié.
- 2026-12-22 (10) : adresse du site passée à contact@audiccom.com. Publié avec les icônes Facebook/LinkedIn. Test d'envoi à la boîte à faire.
- 2026-12-22 (9) : retour au bleu foncé d'origine (capture de l'utilisateur) ; icônes Facebook/LinkedIn conservées. Publié.
- 2026-12-22 (8) : retour au bleu très pâle (interprétation de « la première teinte ») ; icônes Facebook/LinkedIn au pied de page, non cliquables tant que `C.facebook`/`C.linkedin` sont vides dans build.mjs (adresses à demander). Non publié.
- 2026-12-22 (7) : barre du haut, bandeau de contact et pied de page passés en bleu moyen (choix de l'utilisateur, après un essai clair). Non publié.
- 2026-12-22 (6) : logo 3D sur toutes les diapositives, à 55 % d'opacité. Publié.
- 2026-12-22 (5) : publication de tout ce qui précède (entrées « non publié » désormais en ligne), à la demande de l'utilisateur.
- 2026-12-22 (4) : une seule police sur tout le site (sans empattement, titres compris) ; paragraphes d'introduction en pleine largeur. Non publié.
- 2026-12-22 (3) : corrigé le logo 3D qui recouvrait le texte d'accueil entre 900 et 1100 px de large. Non publié.
- 2026-12-22 (2) : signalement « problème d'affichage dans les navigateurs » (détail non précisé). Non reproduit dans le navigateur intégré ; cause probable = ancien style.css en cache. Ajout de `?v=` sur style.css et app.js. À confirmer par l'utilisateur. Non publié.
- 2026-12-22 : photo de fond en tête de toutes les pages (table FONDS dans build.mjs), icônes 3D des bandeaux masquées. Non publié.
- 2026-12-21 (9) : photos Pexels en fond du carrousel (`src/fonds/`, sources dans SOURCES.txt ; téléchargement approuvé par l'utilisateur), icônes 3D du carrousel masquées. Illustrations seulement, pas l'équipe AUDICCOM. Non publié.
- 2026-12-21 (8) : emplacements photos/vidéos (accueil, formation, à propos, événements). Déposer les fichiers dans `src/medias/` (noms dans LISEZMOI.txt) puis `node build.mjs`. Emplacements vides masqués quand `enLigne:true`. Non publié. Testé avec emplacements vides ; test avec fichiers fait puis retiré.
- 2026-12-21 (7) : inspiré de cidafconsulting.com (structure seulement, aucun contenu copié ni fait inventé) : pages catalogue.html (filtre par domaine) et faq.html, barre Appeler/WhatsApp/Devis sur téléphone, champs rendez-vous et date dans le formulaire. Non publié. En attente du client avant d'ajouter : chiffres clés, témoignages, références, photos, n° d'agrément FDFP, durées et tarifs.
- 2026-12-21 (6) : signature nominative sous la lettre retirée (nom déjà sur la photo), non publié.
- 2026-12-21 (5) : domaine annoncé audiccom.com (`C.url` mis à jour, non publié). DNS chez IKA (ikacloud/ikasolution), A 102.212.160.12 (page d'attente de l'hébergeur, HTTPS en erreur). ATTENTION : MX = audiccom.com, changer le A casse la messagerie sans `mail.` dédié. Choix d'hébergement en attente (IKA ou GitHub Pages). 
- 2026-12-21 (4) : tout le texte courant justifié, y compris sur téléphone, à la demande de l'utilisateur, publié.
- 2026-12-21 (3) : nom du Gérant ajouté et publié.
- 2026-12-21 (2) : texte du mot du Gérant justifié (à gauche sur téléphone), publié.
- 2026-12-21 : commit et push de tout le travail (3D, bilingue, mot du Gérant, refonte, carte, icônes) à la demande de l'utilisateur.
- 2026-12-10 (6) : à la demande de l'utilisateur (couleurs « jeu vidéo », fond inadapté), icônes reteintées en acier bleuté et laiton (script local, versions colorées non conservées dans le projet) ; fond blanc et gris froid au lieu du crème, bandeaux marine sans halo ni quadrillage. Thème sombre non vérifié.
- 2026-12-10 (5) : séparateurs dorés, « +20 ans », pause et flèches du carrousel retirés. Icônes 3D (3dicons.co, CC0, téléchargées avec l'accord de l'utilisateur) détourées dans `src/icones/` ; elles remplacent les icônes SVG, les coches et les objets Three.js des diapositives 2 à 7 (seul le disque-logo reste en 3D animée). Leurs couleurs (rouge, orange, bleu) ne sont pas celles du logo : à confirmer avec l'utilisateur. Petites icônes du pied de page et WhatsApp restées en trait.
- 2026-12-10 (4) : carte Google Maps sur À propos (`carte()` ; chargée au clic, mention légale ajoutée). À CONFIRMER : Google situe « Saphir Center » comme « KAY Center (ex-SAPHIR Center) », Angré 7e tranche, rue L129 ; vérifier avec le cabinet que c'est bien leur siège et s'il faut actualiser l'adresse.
- 2026-12-10 (3) : pied de page réorganisé (`pied()` dans build.mjs : identité, Services, Formations, Le cabinet, Contact avec icônes).
- 2026-12-10 (2) : accueil hiérarchisé pour le visiteur ; document Word des choix et du déploiement.
- 2026-12-10 : mot du gérant + photo, refonte visuelle, CSS/JS sortis dans src/.
- 2026-11-29 (5) : site bilingue FR/EN (dossier /en/, dictionnaire src/i18n-en.json).
- 2026-11-29 (4) : texte du logo sur chaque face du disque 3D.
- 2026-11-29 (3) : 3D du carrousel d'accueil réintégrée (sans effets d'apparition).
- 2026-11-29 (2) : menu Services avec 4 sous-menus, barre corrigée ; retour à l'ancienne version (3D archivée).
- 2026-11-28 : mesure d'audience GA4 (inactive en attente de l'ID).
- 2026-11-27 (5) : carrousel déplacé dans le hero de l'accueil (bloc blanc retiré).
- 2026-11-27 (4) : carrousel accueil + correctif chevauchement logo/menu.
- 2026-11-27 (3) : audit webmaster/communication + corrections (voir section ci-dessus).
- 2026-11-27 (2) : page partenaires/séances/événements.
- 2026-11-27 : emojis -> icônes SVG.
- 2026-11-26 (2) : intégration du logo, palette issue du logo, page Commerce.
- 2026-11-26 : recherche concurrents (CIDAF, WIN Expertise, CERIN, etc.), création du générateur et du site, vérification rendu.
