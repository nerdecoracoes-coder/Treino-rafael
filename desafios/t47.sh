set -e
P="psql -h /tmp/pgt -p 5544 -U postgres -v ON_ERROR_STOP=1 -q"
$P -c "drop database if exists t47" -c "create database t47" >/dev/null
P="psql -h /tmp/pgt -p 5544 -U postgres -d t47 -v ON_ERROR_STOP=1 -q"
$P <<'S'
do $$ begin if not exists (select 1 from pg_roles where rolname=$q$anon$q$) then create role anon nologin; end if; if not exists (select 1 from pg_roles where rolname=$q$authenticated$q$) then create role authenticated nologin; end if; end $$;
create table evolute_cm_members(community_id text, user_id uuid, app text default 'prat', role text default 'member', name text);
create function ev_cm__uid() returns uuid language sql as $$ select nullif(current_setting('t.uid', true), '')::uuid $$;
create function ev_cm__app(a text) returns text language sql as $$ select case when a = 'pro' then 'pro' else 'prat' end $$;
create function ev_cm__is_member(c text, u uuid, a text) returns boolean language sql as $$ select exists(select 1 from evolute_cm_members where community_id = c and user_id = u and app in (a, '')) $$;
create function ev_cm__pk(u uuid, a text) returns text language sql as $$ select u::text || case when a = 'pro' then '~pro' else '' end $$;
insert into evolute_cm_members values ('c1','11111111-1111-1111-1111-111111111111','prat','admin','Ana'),('c1','22222222-2222-2222-2222-222222222222','prat','member','Bia'),('c1','33333333-3333-3333-3333-333333333333','pro','member','Caio'),('c2','44444444-4444-4444-4444-444444444444','prat','admin','Duda');
S
$P <<'S'
create table evolute_cm_notifs(id uuid primary key default gen_random_uuid(), user_id uuid not null, app text not null default '', community_id text not null, kind text not null, actor text not null default '', post_id text, text text not null default '', ts bigint not null, delivered boolean not null default false, created_at timestamptz not null default now(), actor_pk text not null default '', constraint evolute_cm_notifs_kind_check check (kind = any (array['checkin','comment','request'])));
insert into evolute_cm_notifs(user_id, community_id, kind, ts) values ('22222222-2222-2222-2222-222222222222','c1','comment',1);
S
$P -f 45_desafios_livres.sql
$P -f 46_propostas_de_desafio.sql
$P -f 47_aviso_proposta_desafio.sql
$P -f 47_aviso_proposta_desafio.sql   # idempotente
T() { echo -n "$1 -> "; shift; $P -At -c "$@" 2>&1 | tr '\n' ' ' | cut -c1-220; echo; }
A="set t.uid='11111111-1111-1111-1111-111111111111'"; B="set t.uid='22222222-2222-2222-2222-222222222222'"; D="set t.uid='44444444-4444-4444-4444-444444444444'"
T "aviso antigo preservado (1 linha comment)" "select count(*) from evolute_cm_notifs where kind='comment'"
T "regra aceita os 4 tipos" "select pg_get_constraintdef(oid) from pg_constraint where conname='evolute_cm_notifs_kind_check'"
T "membro propõe (ok)" "$B; select ev_cm_ch_propose('c1','n1-cfg','{\"name\":\"Corrida da turma\",\"days\":7}','{\"m\":\"corrida.km\",\"modo\":\"soma\"}')"
T "admin Ana recebeu 1 aviso proposta" "select count(*)||' '||min(user_id::text)||' '||min(post_id)||' '||min(text)||' '||min(actor_pk) from evolute_cm_notifs where kind='proposta'"
T "só o admin da comunidade c1 (Duda de c2 não)" "select count(*) from evolute_cm_notifs where kind='proposta' and user_id='44444444-4444-4444-4444-444444444444'"
T "repetir a mesma proposta não duplica aviso" "$B; select ev_cm_ch_propose('c1','n1-cfg','{\"name\":\"x\"}','{\"m\":\"a\"}')"
T "continua 1 aviso" "select count(*) from evolute_cm_notifs where kind='proposta'"
T "admin propõe: não avisa a si mesmo" "$A; select ev_cm_ch_propose('c1','n2-cfg','{\"name\":\"Do admin\"}','{\"m\":\"a\"}')"
T "continua 1 aviso" "select count(*) from evolute_cm_notifs where kind='proposta'"
T "estranho NÃO propõe (EV_FORBIDDEN)" "$D; select ev_cm_ch_propose('c1','n3-cfg','{\"name\":\"x\"}','{\"m\":\"a\"}')"
T "se a fila falhar, proposta salva mesmo assim" "alter table evolute_cm_notifs rename to evolute_cm_notifs_x"
T " " "$B; select ev_cm_ch_propose('c1','n4-cfg','{\"name\":\"sem fila\"}','{\"m\":\"a\"}')"
T "proposta n4 existe" "select count(*) from evolute_ch_prop_dummy" || true
T "proposta n4 gravada" "select count(*) from evolute_cm_ch_prop where challenge_id='n4-cfg'"
