# Contrat d'un thème

Une branche par thème. Une version est un tag sur cette branche : `idee-web-v1.0.0`.

Le socle Astro importe seulement :

- `layouts/Layout.astro` (cadre, header, footer, CSS)
- `components/sections/SectionRenderer.astro` (dessin des sections déjà chargées)

Le thème ne contient ni route, ni schéma Directus, ni logique de panier. Les imports `@lib` et `@iwhwi` restent ceux du socle. Les composants `@components/shop` restent ceux du socle.

`v1.0.0` couvre le cadre public et l'accueil. Les écrans intérieurs (panier, compte) restent les composants du socle, colorés par les jetons CSS du thème.
