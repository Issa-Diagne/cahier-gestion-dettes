# Cahier de gestion des dettes

Dans beaucoup de boutiques de quartier au Sénégal, les clients prennent à crédit et le commerçant note tout dans un cahier. Cette application reprend ce cahier : qui doit combien, depuis quand, et ce qui a déjà été versé.

**[Essayer la démo](https://issa-diagne.github.io/cahier-gestion-dettes/)**

![Le bilan : montant à recouvrer, retards et derniers versements](docs/bilan.jpg)

![Le compte d'un client : ses dettes, ses versements, et une dette soldée barrée](docs/compte.jpg)

## Ce qu'elle fait

- **Clients** : ajouter, modifier, supprimer, chercher par nom, téléphone ou adresse.
- **Dettes** : noter un achat à crédit avec une échéance, filtrer les dettes à payer, en retard ou soldées.
- **Versements** : encaisser en plusieurs fois, sans jamais dépasser le reste à payer.
- **Bilan** : total à recouvrer, retards et encaissements des 30 derniers jours.
- **Deux profils** : le gérant gère tout ; le vendeur note les dettes et encaisse, sans accès au bilan ni aux suppressions.

## La lancer

Il faut Node 20.19, 22.12 ou 24 et plus.

```bash
npm ci
npm start      # http://localhost:4200
npm test
npm run build
```

L'application s'ouvre avec des clients inventés.

## Choix techniques

Angular 20 (composants autonomes, signals, formulaires réactifs), TypeScript strict, Tailwind CSS 4, Vitest.

- **Le reste à payer n'est jamais enregistré.** Il est calculé à partir des versements (`src/app/services/calculs.ts`), donc les montants ne peuvent pas se contredire.
- **Les règles sont dans le service, pas seulement dans les formulaires.** `CahierService` refuse un versement trop élevé ou une suppression par le vendeur, quel que soit l'écran.
- **Montants entiers**, car le franc CFA n'a pas de centimes.

## Limites

- Les données restent dans le navigateur (`localStorage`). Il n'y a pas de serveur, donc pas de partage entre deux appareils.
- Le choix du profil organise le travail, mais ce n'est pas une sécurité : il n'y a pas de mot de passe. Une vraie connexion demanderait un serveur.

## Origine

Ce projet a commencé en juin 2025 comme examen d'Angular pendant ma licence en génie logiciel. Je l'ai repris en décembre 2026 : calculs, écrans, rôles et tests ont été refaits.

Issa Diagne, [issadiagne.dev](https://issadiagne.dev)
