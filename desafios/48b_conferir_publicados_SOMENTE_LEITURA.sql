-- 48b · SOMENTE LEITURA: mostra se os exercícios do desenvolvedor já foram publicados. Não altera nada.
select
  (select count(*) from public.evolute_dev_accounts)                       as contas_dev,
  (select count(*) from public.evolute_ex_global)                          as publicados,
  (select count(*) from public.evolute_ex_global where not deleted)        as visiveis;
select key, data->>'n' as nome, deleted, to_timestamp(ts/1000) as criado_em from public.evolute_ex_global order by ts desc;
