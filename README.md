# IT Request Platform

Application web de gestion des demandes informatiques, construite avec Express, EJS et Prisma.

## Prérequis

- Node.js et npm
- Une base PostgreSQL

## Installation

1. Installer les dépendances : `npm install`
2. Créer un fichier `.env` à la racine avec les variables suivantes :

   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"
   SESSION_SECRET="replace-with-a-long-random-secret"
   PORT=3000
   ```

3. Démarrer le serveur : `npm start`
4. Ouvrir `http://localhost:3000`.

`DATABASE_URL` est aussi utilisée par Prisma. Configurez la base et appliquez le schéma Prisma selon votre environnement avant le premier démarrage.

## Configuration sensible

Ne versionnez jamais `.env`, les mots de passe, les clés ou les jetons. Utilisez les variables d’environnement du service d’hébergement en production.
