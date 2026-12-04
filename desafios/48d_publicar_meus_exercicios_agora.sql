-- 48d · Publica AGORA os exercícios que a conta de desenvolvedor já criou, direto pelo servidor.
-- SÓ ACRESCENTA linhas na tabela nova evolute_ex_global (copia os exercícios c:... da conta de desenvolvedor).
-- Não altera nem apaga nada nas contas de ninguém. Pode rodar mais de uma vez (o que já foi copiado é ignorado).

-- 1) PRÉVIA (só leitura): quais exercícios serão copiados
select (to_jsonb(e)->>'key') as chave, (to_jsonb(e)->'data'->>'n') as nome
from public.evolute_user_exercises e
where (to_jsonb(e)->>'user_id')::uuid in (select user_id from public.evolute_dev_accounts)
  and (to_jsonb(e)->>'key') like 'c:%'
  and coalesce((to_jsonb(e)->>'deleted')::boolean, false) = false;

-- 2) COPIA
insert into public.evolute_ex_global (key, data, deleted, ts, created_by)
select (to_jsonb(e)->>'key'),
       (to_jsonb(e)->'data'),
       false,
       (to_jsonb(e)->>'ts')::numeric::bigint,
       (to_jsonb(e)->>'user_id')::uuid
from public.evolute_user_exercises e
where (to_jsonb(e)->>'user_id')::uuid in (select user_id from public.evolute_dev_accounts)
  and (to_jsonb(e)->>'key') ~ '^c:[0-9]{6,12}$'
  and coalesce((to_jsonb(e)->>'deleted')::boolean, false) = false
  and jsonb_typeof(to_jsonb(e)->'data') = 'object'
on conflict (key) do nothing;

-- 3) CONFERE
select key, data->>'n' as nome, deleted from public.evolute_ex_global order by ts desc;
