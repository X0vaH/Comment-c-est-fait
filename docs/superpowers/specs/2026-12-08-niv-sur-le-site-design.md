# Identifier un véhicule par NIV sur le site

Date : 2026-12-08. Conception courte.

## But
Entrer un NIV directement sur le site, sans terminal, et savoir de quel véhicule il s'agit et si son anatomie existe.

## Approches
| Approche | Compromis |
|---|---|
| **Champ sur le site, appel direct à NHTSA vPIC (choisie)** | gratuit, sans serveur ni clé ; la page contacte un service externe |
| Garder le terminal (`npm run vin`) | rien à faire ; peu pratique, impossible sur téléphone |
| Service payant | plus de champs possibles ; clé impossible à cacher dans un site statique |

## Ce qu'on construit
- Sur la galerie (clair et sombre), une section « Identifier un véhicule » : champ NIV et bouton « Identifier ». Un lien
  « NIV » dans la barre de navigation y mène depuis toutes les pages.
- Le NIV est validé dans le navigateur (17 caractères, chiffre de contrôle). Seul le **motif** est envoyé (positions 1 à
  8, 10 et 11) : jamais le numéro de série.
- Rien n'est conservé : ni stockage local, ni adresse de la page ; `autocomplete="off"`, champ vidé après l'envoi.
- Résultat : année, marque, modèle, version, carrosserie, cylindrée, transmission, rouage. Un champ que vPIC ne donne
  pas affiche « indisponible ». Source indiquée : NHTSA vPIC.
- Véhicule publié et compatible : lien « Voir l'anatomie ». Plusieurs possibilités : « à confirmer ». Aucune :
  « Pas encore construit » avec la commande `npm run add`.
- Erreurs : NIV invalide (rien n'est envoyé), NHTSA injoignable ou sans réponse après 10 s.

## Contraintes
Aucune dépendance. La validation et la comparaison réutilisent `services/vin.mjs` et `services/identify.mjs` (une seule
logique, insérée dans la page au build). Texte avec `textContent`. Aucun vrai NIV dans les tests ou git : NIV fictifs et
réponse enregistrée, sans réseau.

## Hors du travail
Rappels propres au NIV, fluides, ajout à la file depuis le navigateur, service payant.

## À mettre à jour
`CLAUDE.md` et `README.md` disent que la page n'appelle aucune API : la galerie appellera vPIC, sur demande seulement.
