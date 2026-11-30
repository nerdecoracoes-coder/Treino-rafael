-- 47 · Aviso de proposta de desafio na fila de notificações (Evolute).
-- Faz duas coisas, e só:
--  (1) amplia a regra "evolute_cm_notifs_kind_check" para aceitar também o tipo 'proposta' (os tipos que existem — checkin, comment, request — continuam valendo; nenhuma linha existente é alterada);
--  (2) atualiza a função ev_cm_ch_propose (criada no SQL 46) para, ao receber uma proposta nova, gravar um aviso para cada administrador da comunidade na mesma tabela dos outros avisos.
-- Se gravar o aviso falhar por qualquer motivo, a proposta é salva do mesmo jeito. Pode rodar mais de uma vez.
-- Depende do SQL 46. Os avisos entram na mesma fila que o envio para o celular já lê, então valem também quando o app for instalável.

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'evolute_cm_notifs_kind_check' and conrelid = 'public.evolute_cm_notifs'::regclass and pg_get_constraintdef(oid) like '%proposta%') then
    alter table public.evolute_cm_notifs drop constraint if exists evolute_cm_notifs_kind_check;
    alter table public.evolute_cm_notifs add constraint evolute_cm_notifs_kind_check check (kind in ('checkin', 'comment', 'request', 'proposta'));
  end if;
end $$;

create or replace function public.ev_cm_ch_propose(p_id text, p_ch text, p_data jsonb, p_cfg jsonb, p_app text default 'prat')
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := ev_cm__uid(); ap text := ev_cm__app(p_app); n int;
begin
  if u is null then raise exception 'EV_AUTH'; end if;
  if not ev_cm__is_member(p_id, u, ap) then raise exception 'EV_FORBIDDEN'; end if;
  if p_ch is null or p_ch !~ '^[A-Za-z0-9_-]{3,70}$' or p_data is null or jsonb_typeof(p_data) <> 'object' or p_cfg is null or jsonb_typeof(p_cfg) <> 'object'
     or length(p_data::text) > 800 or length(p_cfg::text) > 1500 then raise exception 'EV_INVALID'; end if;
  if (select count(*) from evolute_cm_ch_prop where community_id = p_id and user_id = u and app = ap and status = 'pendente') >= 5 then raise exception 'EV_LIMIT'; end if;
  if (select count(*) from evolute_cm_ch_prop where community_id = p_id) >= 500 then raise exception 'EV_LIMIT'; end if;
  insert into evolute_cm_ch_prop(community_id, challenge_id, user_id, app, data, cfg, status, created_ts)
  values (p_id, p_ch, u, ap, p_data, p_cfg, 'pendente', (extract(epoch from now()) * 1000)::bigint) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 1 then
    begin   -- o aviso nunca impede a proposta de ser salva
      insert into evolute_cm_notifs(user_id, app, community_id, kind, actor, actor_pk, post_id, text, ts)
      select m.user_id, m.app, p_id, 'proposta', '', ev_cm__pk(u, ap), p_ch, left(coalesce(p_data->>'name', ''), 60), (extract(epoch from now()) * 1000)::bigint
        from evolute_cm_members m
       where m.community_id = p_id and m.role = 'admin' and not (m.user_id = u and m.app in (ap, ''));
    exception when others then null;
    end;
  end if;
  return jsonb_build_object('ok', true);
end $$;
grant execute on function public.ev_cm_ch_propose(text, text, jsonb, jsonb, text) to authenticated;
