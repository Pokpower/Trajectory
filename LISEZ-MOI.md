# Trajectory — mise en ligne

Ce dossier contient une version autonome du jeu, prête à être déployée sur un vrai site
(indépendant de Claude.ai). Voici les étapes, dans l'ordre.

**Le plus simple : donne ce dossier à Claude Code (desktop) et dis-lui "installe les
dépendances, configure Supabase avec moi, et déploie ce projet sur Cloudflare Pages".** Il peut
exécuter toutes les commandes ci-dessous à ta place. Sinon, voici comment faire toi-même.

## 1. Créer la base de données (Supabase — gratuit)

1. Va sur https://supabase.com, crée un compte, puis un nouveau projet (gratuit).
2. Une fois le projet créé, ouvre l'onglet **SQL Editor** et colle ceci, puis exécute :

```sql
create table kv_store (
  id text primary key,
  key text not null,
  value text not null,
  shared boolean not null default false,
  owner text,
  updated_at timestamptz default now()
);
create index kv_store_key_idx on kv_store (key);
alter table kv_store enable row level security;
create policy "public read/write" on kv_store for all using (true) with check (true);
```

3. Va dans **Project Settings > API**. Copie :
   - "Project URL"
   - "anon public" key

## 2. Configurer le projet

1. Ouvre le fichier `.env.example`, renomme-le en `.env`.
2. Colle-y les deux valeurs récupérées à l'étape précédente :

```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
```

## 3. Tester en local (optionnel mais recommandé)

Si tu as Node.js installé sur un ordinateur :

```bash
npm install
npm run dev
```

Ça ouvre le jeu sur ton ordinateur à une adresse type `http://localhost:5173`.
Termine une carrière et vérifie que le classement se met à jour.

## 4. Déployer sur Cloudflare Pages (gratuit, usage commercial autorisé, bande passante illimitée)

1. Va sur https://pages.cloudflare.com, crée un compte (tu peux te connecter avec GitHub).
2. Mets ce dossier de projet sur GitHub (crée un nouveau repo, pousse les fichiers dedans).
3. Sur Cloudflare, va dans **Workers & Pages > Create > Pages > Connect to Git**, choisis ton repo GitHub.
4. Dans les réglages de build, vérifie :
   - Build command : `npm run build`
   - Build output directory : `dist`
5. Dans **Settings > Environment variables**, ajoute les deux mêmes variables que dans ton
   `.env` (`VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`) — pense à les ajouter pour
   "Production" ET "Preview".
6. Clique "Save and Deploy". Après quelques minutes, tu obtiens un lien du type
   `trajectory-xxxx.pages.dev` — c'est ton vrai site, utilisable par n'importe qui.

Tu peux ensuite associer un nom de domaine perso depuis les réglages Cloudflare Pages si tu en achètes un.

**Pourquoi Cloudflare Pages** : usage commercial autorisé sur le plan gratuit (comme
Netlify), avec en plus une bande passante **illimitée** — utile si le lien fait un pic de
visites soudain. Vercel, à titre de comparaison, interdit l'usage commercial sur son plan
gratuit.

## Ce qui a changé par rapport à la version Claude

- Le stockage (`window.storage`) a été remplacé par `src/lib/storage.js`, qui utilise
  Supabase avec la même interface (get/set/delete/list). Le reste du code du jeu n'a
  pas eu besoin d'être modifié.
- Comme il n'y a pas de système de compte, chaque appareil/navigateur a un identifiant
  anonyme généré automatiquement (stocké dans le navigateur) pour ses données
  personnelles (trophées, streak). Le classement, lui, reste bien commun à tout le monde.

## Prochaines améliorations possibles

- Ajouter un vrai système de compte (pour retrouver ses trophées même en changeant
  d'appareil) — Supabase gère aussi l'authentification si besoin un jour.
- Nettoyer périodiquement les vieilles entrées du classement si la table grossit trop.
