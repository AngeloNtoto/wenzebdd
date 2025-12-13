# Wenzebdd

**Marché en ligne local pour la ville de Bandundu, RDC**

🌐 **Site en ligne**: [https://wenzebdd.vercel.app](https://wenzebdd.vercel.app)

## À propos

Wenzebdd est une plateforme de marché en ligne locale qui permet aux habitants de Bandundu d'acheter et de vendre des produits en toute sécurité. La plateforme offre :

- 🛍️ **Marketplace complète** - Achat et vente de produits
- 💬 **Messagerie instantanée** - Communication directe entre acheteurs et vendeurs
- 🔐 **Authentification sécurisée** - Via Supabase Auth avec support Google OAuth
- 📱 **Progressive Web App (PWA)** - Installation possible sur mobile et desktop
- 🌙 **Mode sombre/clair** - Interface adaptative
- 📊 **Tableau de bord vendeur** - Gestion simplifiée des produits

## Stack Technique

- **Framework**: Next.js 16 (App Router)
- **UI**: React 19, Tailwind CSS, shadcn/ui
- **Backend**: Supabase (PostgreSQL, Auth, Real-time)
- **Déploiement**: Vercel

## Installation

1. Cloner le repository:

```bash
git clone https://github.com/votre-org/wenzebdd.git
cd wenzebdd
```

2. Installer les dépendances:

```bash
pnpm install
```

3. Configurer les variables d'environnement:

Créer un fichier `.env.local` à la racine du projet:

```bash
NEXT_PUBLIC_APP_URL=http://127.0.0.1:3000
NEXT_PUBLIC_SUPABASE_URL=votre_url_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_cle_supabase
```

4. Lancer le serveur de développement:

```bash
pnpm dev
```

Ouvrir [http://127.0.0.1:3000](http://127.0.0.1:3000) dans votre navigateur.

## Scripts Disponibles

- `pnpm dev` - Lancer le serveur de développement
- `pnpm build` - Créer une version de production
- `pnpm start` - Lancer le serveur de production
- `pnpm lint` - Vérifier le code avec ESLint

## Configuration Supabase

1. Créer un projet sur [Supabase](https://supabase.com)
2. Récupérer l'URL et la clé anon dans **Project Settings → API**
3. Exécuter les migrations SQL dans **SQL Editor** (voir `/supabase/migrations`)
4. Activer Google OAuth dans **Authentication → Providers**

## Déploiement sur Vercel

1. Push votre code sur GitHub
2. Importer le projet sur [Vercel](https://vercel.com)
3. Configurer les variables d'environnement:
   - `NEXT_PUBLIC_APP_URL=https://wenzebdd.vercel.app`
   - `NEXT_PUBLIC_SUPABASE_URL=...`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY=...`
4. Déployer!

## Fonctionnalités Clés

### Pour les Acheteurs (Wenzeurs)

- Parcourir et rechercher des produits
- Filtrage par catégorie et prix
- Ajouter au panier
- Contacter les vendeurs via messagerie
- Gestion du compte

### Pour les Vendeurs (Wenziens)

- Publier et gérer des produits
- Tableau de bord avec statistiques
- Messagerie intégrée
- Gestion des commandes

### SEO & Performance

- Sitemap dynamique
- Robots.txt configuré
- Meta tags optimisés
- Service Worker pour cache offline
- Navigation loader

## License

MIT

Développé avec ❤️ pour la communauté de Bandundu
