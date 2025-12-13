# Wenzebdd - Guide de Déploiement Supabase

## Étape 1: Créer un projet Supabase

1. Allez sur [https://supabase.com](https://supabase.com)
2. Connectez-vous ou créez un compte
3. Cliquez surle bouton **"New Project"**
4. Remplissez les informations :
   - **Organization** : Créez ou sélectionnez une organisation
   - **Project Name** : `wenzebdd` (ou le nom de votre choix)
   - **Database Password** : Choisissez un mot de passe fort (sauvegardez-le!)
   - **Region** : Choisissez la région la plus proche de Bandundu (ex: `Frankfurt, Germany` ou `South Africa (Cape Town)`)
   - **Pricing Plan** : Sélectionnez `Free` (ou `Pro` si nécessaire)
5. Cliquez sur **"Create new project"**

## Étape 2: Obtenir les clés API

Une fois le projet créé:

1. Allez dans **Settings** > **API** (dans la sidebar gauche)
2. Vous verrez :
   - **Project URL** → Copiez cette valeur pour `NEXT_PUBLIC_SUPABASE_URL`
   - **Project API keys** :
     - `anon` `public` → Copiez pour `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `service_role` `secret` → Copiez pour `SUPABASE_SERVICE_ROLE_KEY`

## Étape 3: Configurer les variables d'environnement

Créez un fichier `.env.local` à la racine du projet:

```env
NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co:https://loismkpendrxkhnqahne.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvaXNta3BlbmRyeGtobnFhaG5lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2MDA5ODcsImV4cCI6MjA3OTE3Njk4N30.ej4PtMCPn4lnn9yZlWPWG2VQg5fXl2m1R31JoHQcaeM
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvaXNta3BlbmRyeGtobnFhaG5lIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MzYwMDk4NywiZXhwIjoyMDc5MTc2OTg3fQ.9ixx0LEW3EASvMT5qjoJCWLxMm5D085sOiOMjdEJ4tI

# AI Models (configurez au moins un)
OPENAI_API_KEY=sk-...
# OU
ANTHROPIC_API_KEY=sk-ant-...
# OU
GOOGLE_AI_API_KEY=...

# Choix du modèle par défaut
CHATBOT_MODEL=expert

# Application
NEXT_PUBLIC_APP_URL=http://127.0.0.1:3000
```

## Étape 4: Exécuter les migrations de base de données

1. Dans la console Supabase, allez dans **SQL Editor**
2. Cliquez sur **"New query"**
3. Copiez tout le contenu du fichier `supabase/migrations/001_initial_schema.sql`
4. Collez dans l'éditeur SQL
5. Cliquez sur **"Run"** (ou `Ctrl+Enter`)
6. Vérifiez qu'il n'y a pas d'erreurs

## Étape 5: Configurer l'authentification

### Email/Password

1. Allez dans **Authentication** > **Providers**
2. **Email** devrait être activé par défaut
3. Configurez les paramètres:
   - **Enable email confirmations** : Désactivez pour le développement (ou configurez un serveur SMTP)

### Google OAuth

1. Dans **Authentication** > **Providers**, cliquez sur **Google**
2. Activez le provider Google
3. Configuration (si vous n'avez pas encore de Google API):
   - Allez sur [Google Cloud Console](https://console.cloud.google.com/)
   - Créez un nouveau projet (ou sélectionnez-en un)
   - Activez l'API **Google+ API**
   - Allez dans **APIs & Services** > **Credentials**
   - Cliquez sur **"Create Credentials"** > **"OAuth 2.0 Client ID"**
   - Type: **Web application**
   - Authorized redirect URIs: Copiez l'URL depuis Supabase (format: `https://votre-projet.supabase.co/auth/v1/callback`)
   - Obtenez **Client ID** et **Client Secret**
4. Dans Supabase, entrez:
   - **Google Client ID**
   - **Google Client Secret**
5. Cliquez sur **"Save"**

## Étape 6: Configuration du Storage (pour les images)

1. Allez dans **Storage**
2. Créez deux buckets:
   - **product-images** (pour les images de produits)
   - **avatars** (pour les avatars utilisateurs)
3. Pour chaque bucket, configurez les **Policies**:

### Policy pour product-images:

```sql
-- Tout le monde peut voir les images
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'product-images' );

-- Les utilisateurs authentifiés peuvent uploader
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'product-images'
  AND auth.role() = 'authenticated'
);

-- Les utilisateurs peuvent supprimer leurs propres images
CREATE POLICY "Users can delete own images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'product-images'
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

### Policy pour avatars:

```sql
-- Tout le monde peut voir les avatars
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'avatars' );

-- Les utilisateurs peuvent uploader leur avatar
CREATE POLICY "Users can upload own avatar"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Les utilisateurs peuvent mettre à jour leur avatar
CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'avatars'
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

## Étape 7: Insérer des données de test (optionnel)

Dans **SQL Editor**, créez des catégories de test:

```sql
INSERT INTO categories (name, slug, description, icon) VALUES
('Vêtements', 'vetements', 'Vêtements pour hommes, femmes et enfants', 'Shirt'),
('Électronique', 'electronique', 'Téléphones, ordinateurs, accessoires', 'Smartphone'),
('Maison & Jardin', 'maison-jardin', 'Meubles, décoration, outils', 'Home'),
('Beauté & Santé', 'beaute-sante', 'Cosmétiques, parfums, soins', 'Sparkles'),
('Sports & Loisirs', 'sports-loisirs', 'Équipement sportif, jeux, jouets', 'Dumbbell'),
('Alimentation', 'alimentation', 'Nourriture, boissons', 'Apple'),
('Accessoires', 'accessoires', 'Sacs, montres, bijoux', 'Watch');
```

## Étape 8: Tester la connexion

Démarrez votre application Next.js:

```bash
pnpm dev
```

L'application devrait maintenant se connecter à Supabase sans erreurs.

## Vérifications

✅ Le projet Supabase est créé
✅ Les clés API sont dans `.env.local`
✅ Le schéma de base de données est déployé
✅ L'authentification Email est configurée
✅ Google OAuth est configuré (optionnel)
✅ Les buckets Storage sont créés avec policies
✅ Des catégories de test existent
✅ L'application se connecte sans erreurs

## Configuration Production

Pour le déploiement en production (ex: Vercel):

1. Ajoutez les variables d'environnement dans Vercel/Netlify/etc:

   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_APP_URL` (votre domaine de production)
   - Clés API IA (si utilisées)
   - `CHATBOT_MODEL`

2. Dans Supabase, ajoutez votre domaine de production dans:

   - **Authentication** > **URL Configuration** > **Site URL**
   - **Authentication** > **URL Configuration** > **Redirect URLs**

3. Si vous utilisez Google OAuth, ajoutez aussi le redirect URI de production dans Google Cloud Console

## Troubleshooting

### Erreur "Invalid API key"

→ Vérifiez que les clés dans `.env.local` correspondent à celles dans Supabase

### Erreur "relation does not exist"

→ Vous n'avez pas exécuté les migrations SQL

### Google OAuth ne fonctionne pas

→ Vérifiez que le redirect URI dans Google Cloud Console match exactement celui de Supabase

### Images ne s'uploadent pas

→ Vérifiez les RLS policies du bucket Storage
