begin;

select plan(4);

select ok(
  current_setting('server_version_num')::integer >= 170000,
  'le serveur doit être PostgreSQL 17 ou plus récent, comme Neon'
);
select has_table(
  'public', 'schema_migrations',
  'le lanceur doit créer la table de suivi des migrations'
);
select col_is_pk(
  'public', 'schema_migrations', 'version',
  'une version de migration ne peut être enregistrée qu''une fois'
);
select col_not_null(
  'public', 'schema_migrations', 'checksum',
  'chaque migration appliquée doit garder son empreinte'
);

select * from finish();

rollback;
