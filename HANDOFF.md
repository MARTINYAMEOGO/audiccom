# HANDOFF – Site web AUDICCOM Sarl (maquette)

Mis à jour : 2026-11-26

## Objectif
Proposer un site web à AUDICCOM Sarl (Abidjan, Cocody) : cabinet de formation, audit et conseil en organisation et management, habilité FDFP. Une page par service. Inspiré de sites concurrents ivoiriens (CIDAF Consulting, WIN Expertise Conseil, structure « services → page dédiée → FAQ → CTA devis »).

## État
Maquette statique de 11 pages terminée, générée par `build.mjs` (node) dans `site/` :
accueil, formation (hub) + 3 pages (qualité, RH, gestion de projet), audit, conseil-organisation, financement-fdfp, a-propos, contact.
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

## Journal
- 2026-11-26 (2) : intégration du logo, palette issue du logo, page Commerce.
- 2026-11-26 : recherche concurrents (CIDAF, WIN Expertise, CERIN, etc.), création du générateur et du site, vérification rendu.
