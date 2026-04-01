# QuizForge

Projet frontend + backend pour générer des quiz à partir d'un PDF ou d'un fichier texte.

## Installation

```bash
npm install
cp .env.example .env
```

Ensuite, ouvre `.env` et remplace la valeur de `ANTHROPIC_API_KEY` par ta vraie clé API.

## Lancement

```bash
npm start
```

Puis ouvre :

```bash
http://localhost:3000
```

## Structure

- `public/index.html` : frontend conservé avec le même design
- `server.js` : backend Express sécurisé
- `.env.example` : modèle de configuration

## Important
https://platform.openai.com/settings/organization/billing/overview  (ce site permet d'acheter le credit)
Ne mets jamais ta vraie clé API dans le frontend ou sur GitHub.
