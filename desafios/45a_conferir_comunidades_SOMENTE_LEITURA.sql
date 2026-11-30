-- Só lê. Confere se o servidor tem o que o script 45 usa. Rode antes do 45 e mande o resultado de volta.
select 'funcao' as tipo, proname as nome, pg_get_function_identity_arguments(oid) as detalhe
  from pg_proc where pronamespace = 'public'::regnamespace and proname in ('ev_cm__uid','ev_cm__app','ev_cm__is_member','ev_cm__pk','ev_cm_challenge','ev_cm_checkin') order by 2;
select 'coluna' as tipo, table_name as nome, column_name || ' ' || data_type as detalhe
  from information_schema.columns where table_schema = 'public' and table_name = 'evolute_cm_members' order by ordinal_position;
select 'definicao' as tipo, 'ev_cm_challenge' as nome, pg_get_functiondef(oid) as detalhe from pg_proc where pronamespace = 'public'::regnamespace and proname = 'ev_cm_challenge';
