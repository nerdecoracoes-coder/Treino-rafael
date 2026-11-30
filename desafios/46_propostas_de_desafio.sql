-- 46 · Propostas de desafio (Evolute). SÓ ACRESCENTA: uma tabela nova e quatro funções novas.
-- Qualquer membro propõe um desafio; só o administrador aceita ou recusa. Aceitar publica o desafio (feito pelo app do administrador, com as funções que já existem).
-- Não altera nenhuma tabela, função, linha ou política existente. Pode rodar mais de uma vez.
-- Depende do SQL 45 e das funções auxiliares da rede de comunidades (ev_cm__uid, ev_cm__app, ev_cm__is_member, ev_cm__pk).

create table if not exists public.evolute_cm_ch_prop (
  community_id text   not null,
  challenge_id text   not null,
  user_id      uuid   not null,
  app          text   not null default 'prat',
  data         jsonb  not null,                 -- nome, descrição, duração e início sugerido
  cfg          jsonb  not null,                 -- a regra do desafio
  status       text   not null default 'pendente',
  created_ts   bigint not null,
  decided_ts   bigint,
  primary key (community_id, challenge_id),
  constraint ev_cm_ch_prop_status check (status in ('pendente','aceito','recusado')),
  constraint ev_cm_ch_prop_tam check (length(data::text) <= 800 and length(cfg::text) <= 1500)
);
create index if not exists ev_cm_ch_prop_c on public.evolute_cm_ch_prop (community_id, status);
alter table public.evolute_cm_ch_prop enable row level security;
revoke all on public.evolute_cm_ch_prop from anon, authenticated;   -- acesso só pelas funções abaixo

-- membro propõe (no máximo 5 propostas pendentes por pessoa em cada comunidade)
create or replace function public.ev_cm_ch_propose(p_id text, p_ch text, p_data jsonb, p_cfg jsonb, p_app text default 'prat')
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := ev_cm__uid(); ap text := ev_cm__app(p_app);
begin
  if u is null then raise exception 'EV_AUTH'; end if;
  if not ev_cm__is_member(p_id, u, ap) then raise exception 'EV_FORBIDDEN'; end if;
  if p_ch is null or p_ch !~ '^[A-Za-z0-9_-]{3,70}$' or p_data is null or jsonb_typeof(p_data) <> 'object' or p_cfg is null or jsonb_typeof(p_cfg) <> 'object'
     or length(p_data::text) > 800 or length(p_cfg::text) > 1500 then raise exception 'EV_INVALID'; end if;
  if (select count(*) from evolute_cm_ch_prop where community_id = p_id and user_id = u and app = ap and status = 'pendente') >= 5 then raise exception 'EV_LIMIT'; end if;
  if (select count(*) from evolute_cm_ch_prop where community_id = p_id) >= 500 then raise exception 'EV_LIMIT'; end if;
  insert into evolute_cm_ch_prop(community_id, challenge_id, user_id, app, data, cfg, status, created_ts)
  values (p_id, p_ch, u, ap, p_data, p_cfg, 'pendente', (extract(epoch from now()) * 1000)::bigint) on conflict do nothing;
  return jsonb_build_object('ok', true);
end $$;

-- administrador vê as pendentes de todos; cada pessoa vê só as próprias (com o resultado)
create or replace function public.ev_cm_ch_props(p_id text, p_app text default 'prat')
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare u uuid := ev_cm__uid(); ap text := ev_cm__app(p_app); adm boolean;
begin
  if u is null then raise exception 'EV_AUTH'; end if;
  if not ev_cm__is_member(p_id, u, ap) then raise exception 'EV_FORBIDDEN'; end if;
  adm := exists (select 1 from evolute_cm_members where community_id = p_id and user_id = u and app in (ap, '') and role = 'admin');
  return coalesce((select jsonb_agg(jsonb_build_object('ch', challenge_id, 'by', ev_cm__pk(user_id, app), 'data', data, 'cfg', cfg, 'status', status, 'ts', created_ts) order by created_ts desc)
                   from (select * from evolute_cm_ch_prop
                          where community_id = p_id
                            and ((adm and status = 'pendente') or (user_id = u and app = ap and (status = 'pendente' or decided_ts > (extract(epoch from now()) * 1000)::bigint - 14 * 86400000)))
                          order by created_ts desc limit 100) q), '[]'::jsonb);
end $$;

-- só o administrador decide
create or replace function public.ev_cm_ch_decide(p_id text, p_ch text, p_ok boolean, p_app text default 'prat')
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := ev_cm__uid(); ap text := ev_cm__app(p_app); n int;
begin
  if u is null then raise exception 'EV_AUTH'; end if;
  if not exists (select 1 from evolute_cm_members where community_id = p_id and user_id = u and app in (ap, '') and role = 'admin') then raise exception 'EV_FORBIDDEN'; end if;
  update evolute_cm_ch_prop set status = case when p_ok then 'aceito' else 'recusado' end, decided_ts = (extract(epoch from now()) * 1000)::bigint
   where community_id = p_id and challenge_id = p_ch and status = 'pendente';
  get diagnostics n = row_count;
  return jsonb_build_object('ok', true, 'changed', n);
end $$;

-- quem propôs pode retirar a própria proposta enquanto está pendente
create or replace function public.ev_cm_ch_propose_del(p_id text, p_ch text, p_app text default 'prat')
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := ev_cm__uid(); ap text := ev_cm__app(p_app); n int;
begin
  if u is null then raise exception 'EV_AUTH'; end if;
  delete from evolute_cm_ch_prop where community_id = p_id and challenge_id = p_ch and user_id = u and app = ap and status = 'pendente';
  get diagnostics n = row_count;
  return jsonb_build_object('ok', true, 'removed', n);
end $$;

grant execute on function public.ev_cm_ch_propose(text, text, jsonb, jsonb, text) to authenticated;
grant execute on function public.ev_cm_ch_props(text, text) to authenticated;
grant execute on function public.ev_cm_ch_decide(text, text, boolean, text) to authenticated;
grant execute on function public.ev_cm_ch_propose_del(text, text, text) to authenticated;
