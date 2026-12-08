# Fiches de pièces

Un fichier par système (`body`, `engine`, `air`, `exh`, `cool`, `drive`, `susp`, `brake`, `wheel`, `elec`, `cabin`).
Les systèmes eux-mêmes (ordre de la légende, noms, rôle affiché en mode catégorie) sont dans `_systems.json` :
`{ "<clé>": { fr, en, role_fr, role_en } }`, `role_fr` d'au moins 60 caractères. `sys` de chaque fiche = nom de son fichier.
Chaque entrée : `"<id>": { fr, en, sys, role_fr, role_en, specs: [..], shops }`.
Ne touchez pas à `fr`, `en`, `sys`, ni aux ids. `_order.json` fixe l'ordre historique : ne pas y toucher.

- `role_fr` : au moins 60 caractères ; `role_en` non vide ; `specs` : liste non vide de chaînes.
- `shops` : `null` seulement pour les ids de `UNSOLD` (`model.mjs`, pièces non vendues en magasin), sinon les trois magasins `napa`, `pasuper`, `canadiantire`, chacun :
  `{ "price": nombre|null, "currency": "CAD", "date": "AAAA-MM-JJ", "url": "https://…", "product": "…" }`
- URL en https sur `napacanada.com`, `pasuper.com` ou `canadiantire.ca`.
- La page n'affiche pas `role_en` ; le champ reste dans les fiches.
- Les liens NAPA pointent tous vers la page d'accueil `https://www.napacanada.com/fr/` : la recherche du site redirige vers l'accueil et le site est protégé par une vérification anti-robot que nous ne contournons pas. Tous les prix NAPA sont donc `null`.
- Chaque id dessiné doit avoir une fiche, et chaque fiche doit être dessinée.

**Ne jamais inventer un prix.** Si un site bloque la lecture ou n'a aucun produit correspondant :
`"price": null`, `url` = page de recherche du site, `date` = date du jour, `product` = ce qui a été cherché.
`price` renseigné = nombre > 0 lu sur la page produit, avec l'URL de cette page.

Vérification : `npm run check` (liste par fichier ce qui manque, sort 0 seulement si tout passe).
Le build (`npm run build`) lit ces JSON via `src/ctx.mjs`.

Canadian Tire : un prix n'est enregistré que si la fiche produit affiche « CONFIRMÉ » pour la voiture et que le produit est bien la pièce de la fiche; sinon, lien de recherche et `price` null.
