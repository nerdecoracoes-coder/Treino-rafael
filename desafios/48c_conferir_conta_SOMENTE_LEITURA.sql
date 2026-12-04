-- 48c · SOMENTE LEITURA: mostra de qual e-mail são os exercícios criados e se essa conta é a de desenvolvedor. Não altera nada.
select u.email, (d.user_id is not null) as eh_desenvolvedor, count(*) as exercicios_pessoais
from public.evolute_user_exercises e
join auth.users u on u.id = (to_jsonb(e)->>'user_id')::uuid
left join public.evolute_dev_accounts d on d.user_id = u.id
group by u.email, (d.user_id is not null)
order by exercicios_pessoais desc;
select u.email as email_cadastrado_como_desenvolvedor from public.evolute_dev_accounts d join auth.users u on u.id = d.user_id;
