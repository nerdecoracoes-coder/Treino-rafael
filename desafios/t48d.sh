set -e
P="psql -h /tmp/pgt -p 5544 -U postgres -d t48 -v ON_ERROR_STOP=1 -q"
$P -c "create table if not exists evolute_user_exercises(user_id uuid, key text, base int, data jsonb, deleted boolean default false, ts bigint, primary key(user_id,key))" -c "delete from evolute_user_exercises" -c "delete from evolute_ex_global"
$P -c "insert into evolute_user_exercises values ('11111111-1111-1111-1111-111111111111','c:123456789',null,'{\"n\":\"Remada Articulada alta\",\"c\":[1]}',false,1700000000000),('11111111-1111-1111-1111-111111111111','c:123456790',null,'{\"n\":\"Outro\",\"c\":[1]}',false,1700000001000),('11111111-1111-1111-1111-111111111111','g:5',5,'{\"n\":\"Edição catálogo\"}',false,5),('22222222-2222-2222-2222-222222222222','c:222222222',null,'{\"n\":\"De outra pessoa\"}',false,6)"
$P -f 48d_publicar_meus_exercicios_agora.sql; $P -f 48d_publicar_meus_exercicios_agora.sql >/dev/null
$P -At -c "select count(*)||' publicados: '||string_agg(data->>'n',', ' order by key) from evolute_ex_global"
