# Plateforme IT

Application web pour gérer les demandes informatiques : les utilisateurs signalent un besoin ou un problème, et l'équipe technique en assure le suivi.

**Application en ligne :** https://it-request-platform-main.vercel.app/

## Fonctionnalités

- Inscription et connexion
- Création d'une demande avec titre, description, catégorie et priorité
- Liste des demandes avec filtres par statut, priorité et catégorie
- Changement de statut par les techniciens et les administrateurs
- Page de statistiques
- Suggestion de catégorie et de priorité par IA (facultative)

## Rôles

| Rôle | Accès |
|---|---|
| USER | Crée et consulte ses propres demandes |
| TECHNICIAN | Consulte toutes les demandes et change leur statut |
| ADMIN | Mêmes droits que le technicien |

Chaque nouveau compte a le rôle `USER`. Le rôle se modifie directement dans la base de données.

## Technologies

Node.js, Express, EJS, Prisma et PostgreSQL.

## Installation en local

Il faut Node.js (22.12 ou plus, ou 24 et plus) et une base PostgreSQL.

1. Installer les dépendances : `npm install`
2. Copier `.env.example` vers `.env`, puis renseigner `DATABASE_URL` et `SESSION_SECRET`
3. Lancer l'application : `npm start`
4. Exécuter une seule fois le script `prisma/session-table.sql` sur la base
5. Ouvrir http://localhost:3000

## Déploiement

L'application est hébergée sur Vercel, avec une base PostgreSQL sur Neon.

Commande de build :

```
npx prisma generate && npx prisma migrate deploy
```

Variables d'environnement :

| Variable | Description |
|---|---|
| `DATABASE_URL` | Adresse de la base PostgreSQL |
| `SESSION_SECRET` | Long texte secret et aléatoire |
| `NODE_ENV` | `production` |
| `ANTHROPIC_API_KEY` | Facultative, pour la suggestion par IA |

Après le premier déploiement, exécuter `prisma/session-table.sql` dans l'éditeur SQL de Neon.

Ne publiez jamais le fichier `.env` ni vos mots de passe.
