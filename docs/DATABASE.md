# Base de données V1

## Socle multi-entreprises

La première migration crée les trois tables qui établissent la frontière entre
utilisateur et entreprise :

- `profiles` est rattachée à `auth.users` avec suppression en cascade ;
- `organizations` représente une entreprise ;
- `organization_members` relie un utilisateur à une entreprise.

Chaque inscription crée automatiquement un profil vide via un trigger sur
`auth.users`. Les informations de profil seront ajoutées dans le ticket
d’onboarding correspondant.

## Sécurité

Les trois tables sont protégées par RLS et aucun privilège n’est accordé au
rôle anonyme.

En V1, seul l’utilisateur qui crée une organisation peut créer son adhésion
`owner` et modifier cette organisation. Les collaborateurs et les rôles
supplémentaires restent hors périmètre.

Les fonctions de vérification d’adhésion résident dans le schéma non exposé
`private`. Elles ne reçoivent jamais d’identifiant utilisateur : elles se
fondent exclusivement sur `auth.uid()`.

## Onboarding initial

La fonction RPC `public.create_initial_organization(name, trade)` crée dans une
seule transaction l’organisation et son adhésion `owner`. Elle s’exécute avec
les droits de l’appelant, reste inaccessible au rôle anonyme et utilise
`auth.uid()` côté base. Une deuxième soumission retourne l’organisation déjà
liée à l’utilisateur : aucun espace de travail n’est créé par erreur.

## Tests

Les tests pgTAP seront conservés dans `supabase/tests/` et exécutés par :

```text
npm run db:lint
npm run db:test
```

## PostgreSQL standard (migration Neon en cours)

La base cible est PostgreSQL 17, hébergée par Neon, sans aucun service
Supabase. Jusqu'à l'étape 3, l'application en ligne utilise encore le schéma
`supabase/`.

- `db/migrations/NNNN_nom.sql` : migrations appliquées dans l'ordre, une seule
  fois, chacune dans une transaction. Les fichiers ne contiennent donc ni
  `BEGIN` ni `COMMIT`.
- Une migration appliquée ne se modifie plus : son empreinte SHA-256 est
  contrôlée à chaque exécution, et toute correction passe par une nouvelle
  migration.
- `db/tests/*.sql` : tests pgTAP.
- `npm run db:migrate` lit `DATABASE_MIGRATION_URL` : connexion directe (non
  mutualisée) avec le rôle propriétaire. L'application n'utilise jamais cette
  variable.
- `npm run test:integration` crée une base jetable par test à partir de
  `TEST_DATABASE_ADMIN_URL`, puis la supprime.

En local, avec PostgreSQL 17 et pgTAP installés :

```text
npm run db:migrate
psql "$DATABASE_MIGRATION_URL" -c "create extension if not exists pgtap"
pg_prove --dbname "$DATABASE_MIGRATION_URL" --recurse --ext .sql db/tests/
npm run test:integration
```

La CI exécute les mêmes étapes dans le job `postgres`, sur une base jetable,
sans secret ni donnée réelle.
