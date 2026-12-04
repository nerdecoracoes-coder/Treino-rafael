set -e
P="psql -h /tmp/pgt -p 5544 -U postgres -v ON_ERROR_STOP=1 -q"
$P -c "drop database if exists t48" -c "create database t48" >/dev/null
P="psql -h /tmp/pgt -p 5544 -U postgres -d t48 -v ON_ERROR_STOP=1 -q"
$P <<'S'
do $$ begin if not exists (select 1 from pg_roles where rolname=$q$anon$q$) then create role anon nologin; end if; if not exists (select 1 from pg_roles where rolname=$q$authenticated$q$) then create role authenticated nologin; end if; end $$;
create schema if not exists auth;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('t.uid', true), '')::uuid $$;
create table evolute_dev_accounts(user_id uuid primary key, note text);
create function public.ev__is_dev(p_user uuid) returns boolean language sql stable as $$ select exists (select 1 from public.evolute_dev_accounts where user_id = p_user) $$;
insert into evolute_dev_accounts values ('11111111-1111-1111-1111-111111111111','dev');
S
$P -f 48_exercicios_do_desenvolvedor.sql; $P -f 48_exercicios_do_desenvolvedor.sql
T() { echo -n "$1 -> "; shift; $P -At -c "$@" 2>&1 | tr '\n' ' ' | cut -c1-200; echo; }
DEV="set t.uid='11111111-1111-1111-1111-111111111111'"; USR="set t.uid='22222222-2222-2222-2222-222222222222'"
T "dev é dev" "$DEV; select ev_ex_global_is_dev()"
T "outro não é dev" "$USR; select ev_ex_global_is_dev()"
T "dev publica" "$DEV; select ev_ex_global_publish('c:1700000001','{\"n\":\"Crucifixo\",\"c\":[1]}',100)"
T "outro NÃO publica" "$USR; select ev_ex_global_publish('c:1700000002','{\"n\":\"X\"}',100)"
T "sem login NÃO publica" "reset t.uid; select ev_ex_global_publish('c:1700000003','{\"n\":\"X\"}',100)"
T "chave g: recusada" "$DEV; select ev_ex_global_publish('g:5','{\"n\":\"X\"}',100)"
T "outro lê (1 linha)" "$USR; select count(*)||' '||min(key) from ev_ex_global_list(0)"
T "since filtra" "$USR; select count(*) from ev_ex_global_list(100)"
T "dev edita (ts maior)" "$DEV; select ev_ex_global_publish('c:1700000001','{\"n\":\"Crucifixo reto\",\"c\":[1]}',200)"
T "escrita mais antiga ignorada" "$DEV; select ev_ex_global_publish('c:1700000001','{\"n\":\"velho\"}',150)"
T "nome atual" "$USR; select data->>'n' from ev_ex_global_list(0)"
T "dev remove" "$DEV; select ev_ex_global_publish('c:1700000001','{}',300,true)"
T "removido aparece como deleted" "$USR; select deleted::text||' '||ts from ev_ex_global_list(250)"
T "acesso direto à tabela negado" "set role authenticated; select count(*) from evolute_ex_global"
