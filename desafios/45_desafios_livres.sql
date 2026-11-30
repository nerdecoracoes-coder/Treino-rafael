-- 45 · Desafios livres das comunidades (Evolute). SÓ ACRESCENTA: duas tabelas novas e cinco funções novas.
-- Não altera nenhuma tabela, função, linha ou política que já existe. Pode rodar mais de uma vez.
-- Depende das funções auxiliares da rede de comunidades (01_comunidades_rede_social.sql): ev_cm__uid, ev_cm__app, ev_cm__is_member, ev_cm__pk.
-- Antes de rodar, conferir com 45a_conferir_comunidades_SOMENTE_LEITURA.sql (só lê).

-- A configuração do desafio (o que mede, como conta, quem vence). Gravada uma vez pelo administrador; não muda depois.
create table if not exists public.evolute_cm_ch_cfg (
  community_id text   not null,
  challenge_id text   not null,
  cfg          jsonb  not null,
  created_by   uuid   not null,
  created_ts   bigint not null,
  primary key (community_id, challenge_id),
  constraint ev_cm_ch_cfg_tam check (length(cfg::text) <= 1500)
);
-- O resultado que cada pessoa registrou, um número por dia. Só o número e o dia: nenhum dado de treino, peso ou saúde bruto.
create table if not exists public.evolute_cm_ch_score (
  community_id text    not null,
  challenge_id text    not null,
  user_id      uuid    not null,
  app          text    not null default 'prat',
  day          date    not null,
  value        numeric not null,
  ts           bigint  not null,
  primary key (community_id, challenge_id, user_id, app, day),
  constraint ev_cm_ch_score_valor check (value > 0 and value <= 10000000)
);
create index if not exists ev_cm_ch_score_ch on public.evolute_cm_ch_score (community_id, challenge_id);
alter table public.evolute_cm_ch_cfg   enable row level security;
alter table public.evolute_cm_ch_score enable row level security;
revoke all on public.evolute_cm_ch_cfg, public.evolute_cm_ch_score from anon, authenticated;   -- acesso só pelas funções abaixo

-- administrador grava a configuração (uma vez)
create or replace function public.ev_cm_ch_cfg_set(p_id text, p_ch text, p_cfg jsonb, p_app text default 'prat')
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := ev_cm__uid(); ap text := ev_cm__app(p_app);
begin
  if u is null then raise exception 'EV_AUTH'; end if;
  if not ev_cm__is_member(p_id, u, ap) then raise exception 'EV_FORBIDDEN'; end if;
  if not exists (select 1 from evolute_cm_members where community_id = p_id and user_id = u and app in (ap, '') and role = 'admin') then raise exception 'EV_FORBIDDEN'; end if;
  if p_ch is null or p_ch !~ '^[A-Za-z0-9_-]{3,70}$' or p_cfg is null or jsonb_typeof(p_cfg) <> 'object' or length(p_cfg::text) > 1500 then raise exception 'EV_INVALID'; end if;
  if (select count(*) from evolute_cm_ch_cfg where community_id = p_id) >= 300 then raise exception 'EV_LIMIT'; end if;
  insert into evolute_cm_ch_cfg(community_id, challenge_id, cfg, created_by, created_ts)
  values (p_id, p_ch, p_cfg, u, (extract(epoch from now()) * 1000)::bigint) on conflict do nothing;
  return jsonb_build_object('ok', true);
end $$;

-- membro registra o resultado de um dia (pode repetir no mesmo dia: vale o último)
create or replace function public.ev_cm_ch_score(p_id text, p_ch text, p_day date, p_value numeric, p_app text default 'prat')
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := ev_cm__uid(); ap text := ev_cm__app(p_app);
begin
  if u is null then raise exception 'EV_AUTH'; end if;
  if not ev_cm__is_member(p_id, u, ap) then raise exception 'EV_FORBIDDEN'; end if;
  if p_day is null or p_value is null or p_value <= 0 or p_value > 10000000 or p_day < current_date - 400 or p_day > current_date + 1 then raise exception 'EV_INVALID'; end if;
  if not exists (select 1 from evolute_cm_ch_cfg where community_id = p_id and challenge_id = p_ch) then raise exception 'EV_INVALID'; end if;
  insert into evolute_cm_ch_score(community_id, challenge_id, user_id, app, day, value, ts)
  values (p_id, p_ch, u, ap, p_day, round(p_value, 2), (extract(epoch from now()) * 1000)::bigint)
  on conflict (community_id, challenge_id, user_id, app, day) do update set value = excluded.value, ts = excluded.ts;
  return jsonb_build_object('ok', true);
end $$;

-- a pessoa apaga o próprio registro de um dia, ou todos (p_day nulo = sair do desafio)
create or replace function public.ev_cm_ch_score_del(p_id text, p_ch text, p_day date default null, p_app text default 'prat')
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := ev_cm__uid(); ap text := ev_cm__app(p_app); n int;
begin
  if u is null then raise exception 'EV_AUTH'; end if;
  delete from evolute_cm_ch_score where community_id = p_id and challenge_id = p_ch and user_id = u and app = ap and (p_day is null or day = p_day);
  get diagnostics n = row_count;
  return jsonb_build_object('ok', true, 'removed', n);
end $$;

-- membros leem as configurações e os resultados da comunidade
create or replace function public.ev_cm_ch_data(p_id text, p_app text default 'prat')
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare u uuid := ev_cm__uid(); ap text := ev_cm__app(p_app);
begin
  if u is null then raise exception 'EV_AUTH'; end if;
  if not ev_cm__is_member(p_id, u, ap) then raise exception 'EV_FORBIDDEN'; end if;
  return jsonb_build_object(
    'cfgs', coalesce((select jsonb_object_agg(challenge_id, cfg) from evolute_cm_ch_cfg where community_id = p_id), '{}'::jsonb),
    'scores', coalesce((select jsonb_agg(jsonb_build_object('ch', challenge_id, 'u', ev_cm__pk(user_id, app), 'day', day, 'v', value, 'ts', ts))
                          from (select * from evolute_cm_ch_score where community_id = p_id order by day desc limit 5000) s), '[]'::jsonb));
end $$;

grant execute on function public.ev_cm_ch_cfg_set(text, text, jsonb, text) to authenticated;
grant execute on function public.ev_cm_ch_score(text, text, date, numeric, text) to authenticated;
grant execute on function public.ev_cm_ch_score_del(text, text, date, text) to authenticated;
grant execute on function public.ev_cm_ch_data(text, text) to authenticated;
