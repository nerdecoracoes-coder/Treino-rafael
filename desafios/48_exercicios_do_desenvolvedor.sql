-- 48 · Exercícios criados pelo desenvolvedor valem para todas as contas (Evolute). SÓ ACRESCENTA: uma tabela nova e três funções novas.
-- Só quem está em evolute_dev_accounts (a conta de desenvolvedor, SQL 36) consegue publicar. Exercício criado por qualquer outra pessoa continua só na conta dela.
-- Não altera nenhuma tabela, função, linha ou política existente (nem evolute_user_exercises). Pode rodar mais de uma vez.
-- Depende da função ev__is_dev (SQL 36).

create table if not exists public.evolute_ex_global (
  key        text    primary key,
  data       jsonb   not null default '{}'::jsonb,
  deleted    boolean not null default false,
  ts         bigint  not null,
  created_by uuid,
  updated_at timestamptz not null default now(),
  constraint ev_ex_global_key check (key ~ '^c:[0-9]{6,12}$'),
  constraint ev_ex_global_tam check (length(data::text) <= 300000)
);
create index if not exists ev_ex_global_ts on public.evolute_ex_global (ts);
alter table public.evolute_ex_global enable row level security;
revoke all on public.evolute_ex_global from anon, authenticated;   -- acesso só pelas funções abaixo

-- o app pergunta se esta conta é de desenvolvedor (não revela nada além de sim/não)
create or replace function public.ev_ex_global_is_dev() returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select auth.uid() is not null and public.ev__is_dev(auth.uid())
$$;

-- toda conta logada lê os exercícios do desenvolvedor (só o que mudou depois de p_since)
create or replace function public.ev_ex_global_list(p_since bigint default 0)
returns table(key text, data jsonb, deleted boolean, ts bigint)
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is null then raise exception 'EV_AUTH'; end if;
  return query select g.key, g.data, g.deleted, g.ts from public.evolute_ex_global g
    where g.ts > coalesce(p_since, 0) order by g.ts asc limit 500;
end $$;

-- só o desenvolvedor publica, edita ou remove (última escrita vence)
create or replace function public.ev_ex_global_publish(p_key text, p_data jsonb, p_cts bigint, p_deleted boolean default false)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'EV_AUTH'; end if;
  if not public.ev__is_dev(u) then raise exception 'EV_FORBIDDEN'; end if;
  if p_key is null or p_key !~ '^c:[0-9]{6,12}$' or p_cts is null or p_cts <= 0
     or (not coalesce(p_deleted, false) and (p_data is null or jsonb_typeof(p_data) <> 'object' or length(p_data::text) > 300000))
  then raise exception 'EV_INVALID'; end if;
  insert into public.evolute_ex_global(key, data, deleted, ts, created_by)
  values (p_key, case when coalesce(p_deleted, false) then '{}'::jsonb else p_data end, coalesce(p_deleted, false), p_cts, u)
  on conflict (key) do update set data = excluded.data, deleted = excluded.deleted, ts = excluded.ts, updated_at = now()
  where public.evolute_ex_global.ts < excluded.ts;
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.ev_ex_global_is_dev() from public, anon;
revoke all on function public.ev_ex_global_list(bigint) from public, anon;
revoke all on function public.ev_ex_global_publish(text, jsonb, bigint, boolean) from public, anon;
grant execute on function public.ev_ex_global_is_dev() to authenticated;
grant execute on function public.ev_ex_global_list(bigint) to authenticated;
grant execute on function public.ev_ex_global_publish(text, jsonb, bigint, boolean) to authenticated;
