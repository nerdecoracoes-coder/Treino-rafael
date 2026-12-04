-- 48a · SOMENTE LEITURA: mostra qual conta está marcada como desenvolvedor. Não altera nada.
select u.email, 'dev' as tipo from public.evolute_dev_accounts d join auth.users u on u.id = d.user_id;
