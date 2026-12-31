# IT Request Platform

Application web de gestion des demandes informatiques, construite avec Express, EJS et Prisma.

## Prérequis

- Node.js 22.12+ ou 24+
- Une base PostgreSQL

## Installation locale

1. Installer les dépendances : `npm install`
2. Copier `.env.example` vers `.env` et renseigner `DATABASE_URL` et `SESSION_SECRET`.
3. Démarrer l’application : `npm start` (applique les migrations Prisma avant de lancer Express).
4. Ouvrir `http://localhost:3000`.

La suggestion de catégorie par IA est optionnelle. Pour l’activer, renseignez `ANTHROPIC_API_KEY`; sans clé, l’application démarre normalement et la suggestion signale qu’elle n’est pas configurée.

## Déploiement

Configurez sur l’hébergeur les variables `DATABASE_URL`, `SESSION_SECRET` et `NODE_ENV=production`. `ANTHROPIC_API_KEY` est facultative. Utilisez `npm start` comme commande de démarrage; elle exécute `prisma migrate deploy` avant le serveur. Configurez `/health` comme URL de vérification de santé.

Les données de développement ne sont pas incluses dans le dépôt. Le déploiement démarre sur une base de données vide.

## Secrets

Ne versionnez jamais `.env`, les mots de passe, les clés ou les jetons. Gardez les secrets dans les variables d’environnement de l’hébergeur.