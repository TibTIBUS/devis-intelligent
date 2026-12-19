# Authentification V1

AUTH-001 installe le socle SSR de Supabase avec des cookies partagés entre le
navigateur et le serveur.

- `proxy.ts` actualise la session à chaque requête concernée avec
  `supabase.auth.getClaims()` ;
- le groupe `(app)` vérifie à nouveau cette identité côté serveur ;
- `/auth/callback` échange le code PKCE contre une session et refuse toute
  destination de redirection externe.

## Email et mot de passe

AUTH-002 ajoute l’inscription et la connexion via des Server Actions. Les
identifiants sont validés côté serveur avec Zod ; les erreurs de connexion ne
précisent jamais si une adresse email est déjà inscrite.

La configuration locale active la confirmation d’email, définit
`http://localhost:3000` comme Site URL et autorise uniquement
`http://localhost:3000/auth/callback` comme URL de redirection.

Avant un test sur l’environnement Supabase distant, reproduire ces réglages
dans **Auth > URL Configuration** et activer la confirmation d’email dans le
fournisseur Email. La configuration SMTP de production sera traitée avant la
mise en ligne.

## Réinitialisation du mot de passe

AUTH-003 envoie une réponse identique pour toute adresse email valide afin de
ne pas révéler l’existence d’un compte. Le lien email passe par
`/auth/confirm`, qui vérifie uniquement un jeton Supabase de type `recovery`
avant d’ouvrir la page de changement de mot de passe.

Le modèle local `supabase/templates/recovery.html` utilise `TokenHash` pour que
la session soit créée côté serveur. Reproduire ce modèle dans **Auth > Email
Templates > Reset Password** sur le projet Supabase distant avant un test réel.

## Google OAuth et rattachement des identités

AUTH-004 ajoute **Continuer avec Google** sur l’inscription et la connexion.
La Server Action demande à Supabase une URL OAuth, vérifie que cette URL pointe
bien vers le point d’autorisation du projet, puis le callback échange le code
PKCE et persiste la session dans les cookies SSR.

Le rattachement repose sur la stratégie automatique sécurisée de Supabase Auth :
une identité OAuth dont l’adresse vérifiée correspond à un compte existant est
rattachée au même `auth.users.id`. Le rattachement manuel reste désactivé. Le
callback vérifie que toutes les identités retournées ont ce même identifiant.
Il ne crée ni organisation ni adhésion : ces données métier restent rattachées
à l’identifiant canonique lors de l’onboarding.

### Activation du fournisseur

Le code est prêt, mais Google exige des identifiants OAuth propres à chaque
environnement. Ils ne sont jamais committés.

Pour le projet Supabase distant :

1. créer un client OAuth Web dans Google Cloud ;
2. enregistrer dans Google l’URL de callback affichée par Supabase, de la forme
   `https://<project-ref>.supabase.co/auth/v1/callback` ;
3. renseigner le Client ID et le Client Secret dans **Auth > Providers > Google** ;
4. conserver l’URL applicative `/auth/callback` dans la liste des redirections
   autorisées de Supabase.

Pour Supabase local, renseigner
`SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` et
`SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET`, puis activer
`auth.external.google.enabled` dans `supabase/config.toml` uniquement sur un
environnement disposant de ces identifiants.

## Better Auth (migration Neon, L1)

Better Auth 1.7.31 est installé dans l'application et remplacera Supabase
Auth. Les écrans de connexion utilisent encore Supabase jusqu'à l'étape 3.

- Configuration unique : `lib/auth/auth-options.ts`, utilisée par
  l'application (`lib/auth/server-auth.ts`, réservé au serveur), par le
  script de comptes de test et par les tests.
- Route : `app/api/auth/[...all]/route.ts`. L'instance est créée au premier
  appel : la compilation ne demande ni base ni secret.
- Tables : schéma `auth` (`users`, `sessions`, `accounts`, `verifications`,
  `rate_limits`), identifiants UUID, migration `db/migrations/0001`.
- Inscription publique fermée par deux barrières : l'option
  `disableSignUp` et le retrait de la route `/sign-up/email` (404).
- Comptes : uniquement des comptes de test fictifs, en `.test`, créés par
  `npx tsx scripts/auth/create-test-account.mts --email artisan-a@nalto.test`
  (`DATABASE_URL`, `BETTER_AUTH_SECRET`, `NEXT_PUBLIC_APP_URL` requis ;
  `TEST_ACCOUNT_PASSWORD` facultatif).
- Session : cookie `nalto.session_token` (`__Secure-` en HTTPS), HttpOnly,
  SameSite=Lax, 400 jours, prolongé à chaque jour d'utilisation. L'artisan
  reste connecté tant qu'il ne se déconnecte pas, comme avec le cookie
  Supabase actuel (même durée de 400 jours, plafond des navigateurs).
- Adresse vérifiée exigée pour se connecter ; mot de passe de 8 caractères
  minimum ; 3 tentatives de connexion par 10 secondes et par adresse IP,
  compteur partagé en base.
- Pas de connexion Google pour l'instant ; aucune télémétrie envoyée.
