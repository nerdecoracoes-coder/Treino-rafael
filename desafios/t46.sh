set -e
P="psql -h /tmp/pgt -p 5544 -U postgres -v ON_ERROR_STOP=1 -q"
$P -c "drop database if exists t46" -c "create database t46" >/dev/null
P="psql -h /tmp/pgt -p 5544 -U postgres -d t46 -v ON_ERROR_STOP=1 -q"
$P <<'S'
do $$ begin if not exists (select 1 from pg_roles where rolname=$q$anon$q$) then create role anon nologin; end if; if not exists (select 1 from pg_roles where rolname=$q$authenticated$q$) then create role authenticated nologin; end if; end $$;
create table evolute_cm_members(community_id text, user_id uuid, app text default 'prat', role text default 'member', name text);
create function ev_cm__uid() returns uuid language sql as $$ select nullif(current_setting('t.uid', true), '')::uuid $$;
create function ev_cm__app(a text) returns text language sql as $$ select case when a = 'pro' then 'pro' else 'prat' end $$;
create function ev_cm__is_member(c text, u uuid, a text) returns boolean language sql as $$ select exists(select 1 from evolute_cm_members where community_id = c and user_id = u and app in (a, '')) $$;
create function ev_cm__pk(u uuid, a text) returns text language sql as $$ select u::text || case when a = 'pro' then '~pro' else '' end $$;
insert into evolute_cm_members values ('c1','11111111-1111-1111-1111-111111111111','prat','admin','Ana'),('c1','22222222-2222-2222-2222-222222222222','prat','member','Bia'),('c1','33333333-3333-3333-3333-333333333333','pro','member','Caio'),('c2','44444444-4444-4444-4444-444444444444','prat','admin','Duda');
S
$P -f 45_desafios_livres.sql
$P -f 46_propostas_de_desafio.sql
$P -f 46_propostas_de_desafio.sql   # idempotente
T() { echo -n "$1 -> "; shift; $P -At -c "$@" 2>&1 | tr '\n' ' ' | cut -c1-200; echo; }
A="set t.uid='11111111-1111-1111-1111-111111111111'"; B="set t.uid='22222222-2222-2222-2222-222222222222'"; C="set t.uid='33333333-3333-3333-3333-333333333333'"; D="set t.uid='44444444-4444-4444-4444-444444444444'"
D1='{"name":"Teste","days":7}'; C1='{"m":"cardio.min","modo":"soma"}'
T "membro propõe (ok)" "$B; select ev_cm_ch_propose('c1','p1-cfg','$D1','$C1')"
T "estranho NÃO propõe (EV_FORBIDDEN)" "$D; select ev_cm_ch_propose('c1','p9-cfg','$D1','$C1')"
T "id inválido (EV_INVALID)" "$B; select ev_cm_ch_propose('c1','a b','$D1','$C1')"
T "limite de 5 pendentes (4 ok, 6ª EV_LIMIT)" "$B; select ev_cm_ch_propose('c1','p2-cfg','$D1','$C1'),ev_cm_ch_propose('c1','p3-cfg','$D1','$C1'),ev_cm_ch_propose('c1','p4-cfg','$D1','$C1'),ev_cm_ch_propose('c1','p5-cfg','$D1','$C1')"
T "6ª" "$B; select ev_cm_ch_propose('c1','p6-cfg','$D1','$C1')"
T "admin vê 5 pendentes" "$A; select jsonb_array_length(ev_cm_ch_props('c1'))"
T "outro membro (Pro) vê 0" "$C; select jsonb_array_length(ev_cm_ch_props('c1','pro'))"
T "proponente vê as 5 dele" "$B; select jsonb_array_length(ev_cm_ch_props('c1'))"
T "estranho não lê (EV_FORBIDDEN)" "$D; select ev_cm_ch_props('c1')"
T "membro comum NÃO decide (EV_FORBIDDEN)" "$B; select ev_cm_ch_decide('c1','p1-cfg',true)"
T "admin de OUTRA comunidade NÃO decide (EV_FORBIDDEN)" "$D; select ev_cm_ch_decide('c1','p1-cfg',true)"
T "admin aceita (changed 1)" "$A; select ev_cm_ch_decide('c1','p1-cfg',true)"
T "decidir de novo não muda (changed 0)" "$A; select ev_cm_ch_decide('c1','p1-cfg',false)"
T "admin recusa outra" "$A; select ev_cm_ch_decide('c1','p2-cfg',false)"
T "admin vê 3 pendentes" "$A; select jsonb_array_length(ev_cm_ch_props('c1'))"
T "proponente vê status aceito e recusado" "$B; select string_agg(x->>'status', ',') from jsonb_array_elements(ev_cm_ch_props('c1')) x"
T "outro não retira proposta alheia (removed 0)" "$C; select ev_cm_ch_propose_del('c1','p3-cfg','pro')"
T "proponente retira a própria pendente (removed 1)" "$B; select ev_cm_ch_propose_del('c1','p3-cfg')"
T "não retira a já decidida (removed 0)" "$B; select ev_cm_ch_propose_del('c1','p1-cfg')"
T "tabela fechada para authenticated" "set role authenticated; select count(*) from evolute_cm_ch_prop"
T "tabelas do SQL 45 intactas (membros 4)" "select count(*) from evolute_cm_members"
