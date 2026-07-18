# Dev-Star — Plateforme de formation en ligne avec abonnement Orange Money

Application web complète permettant aux élèves de créer un compte, s'abonner à une
formation vidéo et suivre les vidéos, avec paiement par **Orange Money**. Comprend un
espace administrateur pour créer les formations et gérer les vidéos.

## Structure du projet

```
formation-app/
  backend/     API Node.js / Express + base de données SQLite
  frontend/    Application React (Vite + Tailwind CSS)
```

## Fonctionnalités

- Inscription / connexion élève (email + mot de passe, sécurisé par JWT)
- Catalogue de formations, page de détail
- Abonnement payant via **Orange Money Web Payment API** (mensuel ou paiement unique)
- Accès aux vidéos réservé aux abonnés actifs (vérifié côté serveur, pas seulement côté écran)
- Vidéos par lien externe (YouTube, Vimeo...) ou par fichier téléversé (streaming avec "range")
- Espace administrateur : créer/supprimer des formations, ajouter/supprimer des vidéos,
  voir la liste des abonnés
- **Mode simulation Orange Money intégré** : sans clés API, l'app fonctionne quand même de
  bout en bout (paiement simulé) pour que vous puissiez tout tester avant d'avoir un compte marchand

## Installation

Prérequis : Node.js 18+ installé sur votre machine.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Le serveur démarre sur `http://localhost:4000`. Un compte administrateur est créé
automatiquement au premier démarrage :

- Email : `admin@formation.local`
- Mot de passe : `admin123`

**Changez ce mot de passe ou créez votre propre compte admin avant de mettre en ligne.**

### 2. Frontend

Dans un second terminal :

```bash
cd frontend
npm install
npm run dev
```

L'application s'ouvre sur `http://localhost:5173`. Les appels `/api/...` sont automatiquement
redirigés vers le backend (voir `vite.config.js`).

## Activer les vrais paiements Orange Money

Tant que le fichier `.env` du backend ne contient pas vos clés, tous les paiements sont
**simulés** (utile pour développer et démontrer l'application). Pour passer en production :

1. Créez un compte développeur/marchand sur https://developer.orange.com
2. Souscrivez à l'API **Orange Money Web Payment** pour votre pays
3. Récupérez `client_id`, `client_secret` et votre `merchant_key`
4. Renseignez-les dans `backend/.env` :

```
ORANGE_MONEY_CLIENT_ID=...
ORANGE_MONEY_CLIENT_SECRET=...
ORANGE_MONEY_MERCHANT_KEY=...
ORANGE_MONEY_ENV=mali        # ou senegal, cotedivoire, etc. selon votre pays
FRONTEND_URL=https://votre-domaine.com
```

5. Redémarrez le backend — les paiements passeront automatiquement par la vraie API Orange Money.

## Déploiement en production

- **Backend** : déployez le dossier `backend/` sur un serveur Node (Render, Railway, VPS...).
  Pensez à définir `FRONTEND_URL` avec l'URL réelle de votre frontend, et un `JWT_SECRET` long
  et aléatoire. La base SQLite (`data.sqlite`) est un simple fichier ; pour une charge importante,
  vous pouvez migrer vers PostgreSQL plus tard.
- **Frontend** : `npm run build` dans `frontend/` génère un dossier `dist/` statique à héberger
  sur n'importe quel hébergeur (Netlify, Vercel, ou le même serveur que le backend).
- Pensez à configurer un vrai stockage de fichiers (ex. AWS S3, Cloudinary) si vous prévoyez
  beaucoup de vidéos téléversées directement — le stockage local est prévu pour démarrer simplement.

## Sécurité

- Les mots de passe sont hachés avec bcrypt.
- Les routes vidéos vérifient l'abonnement actif **côté serveur** à chaque requête (pas
  seulement dans l'interface), donc un élève non abonné ne peut pas accéder aux fichiers
  même en devinant les liens.
- Pensez à activer HTTPS en production (obligatoire pour les callbacks Orange Money réels).
