begin;

select plan(15);

select has_schema('auth', 'les identités doivent vivre dans un schéma dédié');
select has_table('auth', 'users', 'les utilisateurs doivent exister');
select has_table('auth', 'sessions', 'les sessions doivent exister');
select has_table('auth', 'accounts', 'les comptes de connexion doivent exister');
select has_table('auth', 'verifications', 'les jetons de vérification doivent exister');
select has_table('auth', 'rate_limits', 'la limitation des tentatives doit être partagée en base');

select col_type_is('auth', 'users', 'id', 'uuid', 'un utilisateur doit être identifié par un UUID');
select col_is_unique('auth', 'users', 'email', 'une adresse ne peut appartenir qu''à un seul compte');
select col_is_unique('auth', 'sessions', 'token', 'un jeton de session doit être unique');

select fk_ok(
  'auth', 'sessions', 'user_id', 'auth', 'users', 'id',
  'une session doit appartenir à un utilisateur existant'
);
select fk_ok(
  'auth', 'accounts', 'user_id', 'auth', 'users', 'id',
  'un compte de connexion doit appartenir à un utilisateur existant'
);
select ok(
  (
    select bool_and(confdeltype = 'c')
    from pg_constraint
    where contype = 'f'
      and conrelid in ('auth.sessions'::regclass, 'auth.accounts'::regclass)
  ),
  'supprimer un utilisateur doit supprimer ses sessions et ses comptes'
);
select ok(
  not has_schema_privilege('public', 'auth', 'usage'),
  'aucun rôle quelconque ne doit pouvoir entrer dans le schéma auth'
);
select ok(
  not has_table_privilege('public', 'auth.users', 'select'),
  'aucun rôle quelconque ne doit pouvoir lire les utilisateurs'
);
select ok(
  not has_table_privilege('public', 'auth.accounts', 'select'),
  'aucun rôle quelconque ne doit pouvoir lire les mots de passe chiffrés'
);

select * from finish();

rollback;
