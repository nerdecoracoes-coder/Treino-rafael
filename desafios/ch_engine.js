/* Desafios livres — motor puro (sem tela, sem rede). Lê os dados do próprio usuário, diz se o dia vale e ordena o ranking.
   Usado no app (casca) e na página da comunidade. Nada aqui grava nada. */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.ChEngine = factory(); })(this, function () {
  'use strict';
  var num = function (x) { var n = parseFloat(String(x == null ? '' : x).replace(',', '.')); return isFinite(n) ? n : null; };
  var nrm = function (s) { return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); };
  var isDay = function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(String(d || '')); };
  var r2 = function (n) { return Math.round(n * 100) / 100; };
  var fmtN = function (n, d) { return (Math.round(n * Math.pow(10, d || 0)) / Math.pow(10, d || 0)).toLocaleString('pt-BR', { maximumFractionDigits: d || 0 }); };
  var dmy = function (d) { var p = String(d).split('-'); return p[2] + '/' + p[1]; };

  /* ---- catálogo de métricas: o que o app sabe medir ---- */
  var METRICAS = {
    'treino.sessoes': { g: 'Treino', l: 'Treinos concluídos', u: 'treinos', ud: 'treino', ex: 0, modos: ['soma', 'dias'], padrao: 'soma' },
    'treino.volume': { g: 'Treino', l: 'Volume levantado (carga × repetições)', u: 'kg', ex: 1, modos: ['soma', 'max'], padrao: 'soma' },
    'treino.series': { g: 'Treino', l: 'Séries concluídas', u: 'séries', ex: 1, modos: ['soma', 'max'], padrao: 'soma' },
    'treino.reps': { g: 'Treino', l: 'Repetições', u: 'repetições', ex: 1, modos: ['soma', 'max'], padrao: 'soma' },
    'treino.duracao': { g: 'Treino', l: 'Tempo de treino', u: 'min', ex: 0, modos: ['soma', 'max', 'dias'], padrao: 'soma' },
    'carga.max': { g: 'Treino', l: 'Carga em um exercício', u: 'kg', ex: 2, modos: ['max', 'evol_pct', 'evol_abs'], padrao: 'evol_pct' },
    'carga.geral': { g: 'Treino', l: 'Evolução geral de carga (todos os exercícios)', u: '%', ex: 0, modos: ['max'], padrao: 'max', indice: true, dec: 1 },
    'cardio.min': { g: 'Cardio e atividades', l: 'Minutos de cardio', u: 'min', ex: 0, tipo: 1, modos: ['soma', 'max', 'dias'], padrao: 'soma' },
    'extra.min': { g: 'Cardio e atividades', l: 'Minutos de atividade extra', u: 'min', ex: 0, modos: ['soma', 'max', 'dias'], padrao: 'soma' },
    'caminhada.min': { g: 'Cardio e atividades', l: 'Minutos de caminhada', u: 'min', ex: 0, modos: ['soma', 'max', 'dias'], padrao: 'soma' },
    'corrida.km': { g: 'Corrida', l: 'Quilômetros corridos', u: 'km', ex: 0, modos: ['soma', 'max', 'dias'], padrao: 'soma', dec: 1 },
    'corrida.min': { g: 'Corrida', l: 'Tempo correndo', u: 'min', ex: 0, modos: ['soma', 'max'], padrao: 'soma' },
    'corrida.n': { g: 'Corrida', l: 'Corridas feitas', u: 'corridas', ud: 'corrida', ex: 0, modos: ['soma', 'dias'], padrao: 'soma' },
    'corrida.pace': { g: 'Corrida', l: 'Melhor pace (corridas de pelo menos X km)', u: 'min/km', ex: 0, km: 1, modos: ['min'], padrao: 'min', menor: true, pace: true },
    'agua.ml': { g: 'Saúde', l: 'Água consumida', u: 'ml', ex: 0, modos: ['soma', 'max', 'dias'], padrao: 'dias' },
    'agua.meta': { g: 'Saúde', l: 'Meta diária de água batida', u: 'dias', ud: 'dia', ex: 0, modos: ['dias'], padrao: 'dias', meta: true },
    'nutri.meta': { g: 'Saúde', l: 'Meta diária de nutrição cumprida', u: 'dias', ud: 'dia', ex: 0, modos: ['dias'], padrao: 'dias', meta: true }
  };
  var MODOS = { soma: 'total somado', max: 'maior valor', min: 'menor valor', dias: 'dias válidos', evol_pct: 'evolução (%)', evol_abs: 'evolução (valor)', media: 'média' };
  var TIPOS_CARDIO = { qualquer: 'qualquer cardio', hiit: 'HIIT', esteira: 'esteira', bike: 'bicicleta' };

  /* ---- validação da configuração (também serve para a tela dizer o que falta) ---- */
  function validar(cfg) {
    var e = [];
    if (!cfg || typeof cfg !== 'object') return ['configuração ausente'];
    var m = METRICAS[cfg.m];
    if (!m) { e.push('métrica desconhecida'); return e; }
    if (m.modos.indexOf(cfg.modo) < 0) e.push('forma de contar inválida para esta métrica');
    if (m.ex === 2 && !nrm(cfg.ex)) e.push('informe o exercício');
    if (cfg.m === 'carga.geral' && cfg.modo !== 'max') e.push('forma de contar inválida');
    if (cfg.ex != null && String(cfg.ex).length > 40) e.push('nome do exercício muito longo');
    if (cfg.limiar != null && !(num(cfg.limiar) >= 0)) e.push('mínimo por dia inválido');
    if (cfg.vence && cfg.vence.t === 'primeiro' && !(num(cfg.vence.alvo) > 0)) e.push('informe o valor a atingir');
    if (cfg.vence && ['maior', 'primeiro'].indexOf(cfg.vence.t) < 0) e.push('regra de vitória inválida');
    if (m.km && cfg.km != null && !(num(cfg.km) > 0)) e.push('distância mínima inválida');
    if (JSON.stringify(cfg).length > 1200) e.push('configuração grande demais');
    return e;
  }
  function limpar(cfg) {      // só os campos conhecidos, com tipos certos
    var m = METRICAS[cfg.m] || {}, o = { v: 1, m: cfg.m, modo: cfg.modo };
    if (cfg.ex && m.ex) o.ex = String(cfg.ex).slice(0, 40).trim();
    if (cfg.tipo && m.tipo && TIPOS_CARDIO[cfg.tipo]) o.tipo = cfg.tipo;
    if (cfg.km != null && m.km) o.km = num(cfg.km);
    if (cfg.limiar != null && cfg.limiar !== '' && num(cfg.limiar) > 0) o.limiar = num(cfg.limiar);
    o.vence = cfg.vence && cfg.vence.t === 'primeiro' ? { t: 'primeiro', alvo: num(cfg.vence.alvo) } : { t: 'maior' };
    return o;
  }

  /* ---- leitura dos dados do próprio usuário: valor do dia ---- */
  var casaEx = function (nomeExercicio, filtro) {
    var f = nrm(filtro); if (!f) return true; var n = ' ' + nrm(nomeExercicio) + ' ';
    return f.split(' ').every(function (w) { return n.indexOf(w) >= 0; });
  };
  function sessoesDoDia(d, day) {
    var seen = [];
    return (Array.isArray(d.hist) ? d.hist : []).filter(function (w) {
      if (!w) return false; var dd = w.localDate || (w.completedAt ? ymdLocal(w.completedAt) : '');
      if (dd !== day) return false;
      var t = +w.completedAt || 0, f = w.fichaId || null;     // a mesma sessão salva duas vezes não conta em dobro
      if (seen.some(function (o) { return o.f === f && Math.abs(o.t - t) < 90000; })) return false;
      seen.push({ f: f, t: t }); return true;
    });
  }
  function ymdLocal(ts) { var x = new Date(ts); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  function tipoCardio(nome, c) {
    var t = nrm((nome || '') + ' ' + JSON.stringify(c || {}));
    if (/hiit|intervalad|tiro/.test(t)) return 'hiit'; if (/esteira/.test(t)) return 'esteira'; if (/bike|bicicleta|ciclo|spinning/.test(t)) return 'bike'; return 'outro';
  }
  function seriesDe(ex) { return (Array.isArray(ex.series) ? ex.series : []).map(function (s) { return { c: num(s && s.carga), r: num(s && s.reps) }; }); }
  var okTipo = function (cfg, t) { return !cfg.tipo || cfg.tipo === 'qualquer' || cfg.tipo === t; };

  /* evolução geral: média, entre os exercícios feitos no dia, de (maior carga de hoje ÷ maior carga do primeiro dia do exercício no período) */
  function indiceGeral(day, d, start) {
    var exs = {}, dias = {};
    (Array.isArray(d.hist) ? d.hist : []).forEach(function (w) { if (!w) return; var dd = w.localDate || (w.completedAt ? ymdLocal(w.completedAt) : ''); if (!dd || dd < start || dd > day) return;
      (Array.isArray(w.exercises) ? w.exercises : []).forEach(function (x) { if (!x || x.cardio || !x.completed) return;
        var k = x.exId != null ? 'id' + x.exId : nrm(x.name), best = null; if (!k) return;
        seriesDe(x).forEach(function (s) { if (s.c > 0 && (best == null || s.c > best)) best = s.c; }); if (best == null) return;
        exs[k] = exs[k] || {}; exs[k][dd] = Math.max(exs[k][dd] || 0, best); }); });
    var g = [];
    Object.keys(exs).forEach(function (k) { var ds = Object.keys(exs[k]).sort(); if (!exs[k][day]) return; var base = exs[k][ds[0]]; if (base > 0) g.push(exs[k][day] / base); });
    return g.length ? r2(g.reduce(function (a, b) { return a + b; }, 0) / g.length * 100) : null;
  }
  function valorDoDia(cfg, day, d, ctx) {
    d = d || {}; var m = cfg.m, S = sessoesDoDia(d, day), v = 0, achou = false;
    if (m === 'carga.geral') return indiceGeral(day, d, (ctx && ctx.start) || day);
    if (m.indexOf('treino.') === 0 || m === 'carga.max') {
      if (m === 'treino.sessoes') return S.length || null;
      if (m === 'treino.duracao') { S.forEach(function (w) { if (+w.durationSec > 0) { v += w.durationSec / 60; achou = true; } }); return achou ? r2(v) : null; }
      var best = null;
      S.forEach(function (w) { (Array.isArray(w.exercises) ? w.exercises : []).forEach(function (x) {
        if (!x || x.cardio || !x.completed || !casaEx(x.name, cfg.ex)) return;
        seriesDe(x).forEach(function (s) {
          if (m === 'treino.series') { if (s.c != null || s.r != null) { v += 1; achou = true; } }
          else if (m === 'treino.reps') { if (s.r > 0) { v += s.r; achou = true; } }
          else if (m === 'treino.volume') { if (s.c > 0 && s.r > 0) { v += s.c * s.r; achou = true; } }
          else if (m === 'carga.max') { if (s.c > 0 && (best == null || s.c > best)) best = s.c; }
        });
      }); });
      return m === 'carga.max' ? best : (achou ? r2(v) : null);
    }
    if (m === 'cardio.min') {
      var vistos = [];
      (Array.isArray(d.extra) ? d.extra : []).forEach(function (a) { if (a && a.date === day && a.tipo === 'cardio' && num(a.min) > 0 && okTipo(cfg, tipoCardio(a.nome, a.cardio))) { v += num(a.min); achou = true; vistos.push(String(a.exId) + '|' + num(a.min)); } });
      S.forEach(function (w) { (Array.isArray(w.exercises) ? w.exercises : []).forEach(function (x) {
        var mn = x && x.clog && num(x.clog.min); if (!x || !x.cardio || !(mn > 0) || !okTipo(cfg, tipoCardio(x.name, x.cardio))) return;
        if (vistos.indexOf(String(x.exId) + '|' + mn) >= 0) return; v += mn; achou = true;
      }); });
      return achou ? r2(v) : null;
    }
    if (m === 'extra.min') { (Array.isArray(d.extra) ? d.extra : []).forEach(function (a) { if (a && a.date === day && num(a.min) > 0) { v += num(a.min); achou = true; } }); return achou ? r2(v) : null; }
    if (m === 'caminhada.min') { var w = (Array.isArray(d.saude) ? d.saude : []).filter(function (x) { return x && x.id === 'wk-' + day; })[0]; return w && num(w.min) > 0 ? num(w.min) : null; }
    if (m.indexOf('corrida.') === 0) {
      var R = (Array.isArray(d.runs) ? d.runs : []).filter(function (r) { return r && r.date === day && r.km > 0 && r.sec > 0; });
      if (m === 'corrida.n') return R.length || null;
      if (m === 'corrida.km') { R.forEach(function (r) { v += r.km; achou = true; }); return achou ? r2(v) : null; }
      if (m === 'corrida.min') { R.forEach(function (r) { v += r.sec / 60; achou = true; }); return achou ? r2(v) : null; }
      if (m === 'corrida.pace') { var bp = null; R.forEach(function (r) { if (r.km >= (num(cfg.km) || 0)) { var p = r.sec / 60 / r.km; if (bp == null || p < bp) bp = p; } }); return bp == null ? null : r2(bp); }
    }
    if (m === 'agua.ml') { var a = (Array.isArray(d.saude) ? d.saude : []).filter(function (x) { return x && x.id === 'w-' + day; })[0]; return a && num(a.ml) > 0 ? num(a.ml) : null; }
    if (m === 'agua.meta') { var a2 = (Array.isArray(d.saude) ? d.saude : []).filter(function (x) { return x && x.id === 'w-' + day; })[0], ml = a2 ? num(a2.ml) || 0 : 0, g = num((d.goals || {}).water) || 2000; return ml >= g ? 1 : null; }
    if (m === 'nutri.meta') { var pl = d.plano || {}, ac = pl.active, k = num((pl.kc || {})[day]) || 0; if (!ac || !(num(ac.kcal) > 0) || !k) return null; return Math.abs(k - ac.kcal) <= ac.kcal * 0.1 ? 1 : null; }
    return null;
  }
  /* o dia vale para registrar? (o botão só fica ativo se ok) */
  function elegivel(cfg, day, d, ctx) {
    var m = METRICAS[cfg.m]; if (!m) return { ok: false, v: null, why: 'Desafio não reconhecido.' };
    var v = valorDoDia(cfg, day, d, ctx);
    if (v == null || !(v > 0)) return { ok: false, v: null, why: 'Ainda não há ' + (m.ud ? m.ud : m.l.toLowerCase()) + ' registrado nesse dia' + (cfg.ex ? ' em ' + cfg.ex : '') + '.' };
    if (cfg.limiar != null && !m.menor && v < cfg.limiar) return { ok: false, v: v, why: 'Faltam ' + fmtN(cfg.limiar - v, m.dec || 0) + ' ' + m.u + ' para chegar ao mínimo do dia (' + fmtN(cfg.limiar, m.dec || 0) + ').' };
    return { ok: true, v: v, why: '' };
  }

  /* ---- pontuação a partir dos dias registrados ---- */
  function pontuar(cfg, rows) {
    var m = METRICAS[cfg.m]; rows = (rows || []).slice().sort(function (a, b) { return a.day < b.day ? -1 : 1; });
    if (!rows.length) return { n: 0, score: 0 };
    var vs = rows.map(function (r) { return r.v; }), s;
    switch (cfg.modo) {
      case 'soma': s = vs.reduce(function (a, b) { return a + b; }, 0); break;
      case 'max': s = Math.max.apply(null, vs); break;
      case 'min': s = Math.min.apply(null, vs); break;
      case 'media': s = vs.reduce(function (a, b) { return a + b; }, 0) / vs.length; break;
      case 'dias': s = rows.length; break;
      case 'evol_abs': s = rows.length > 1 ? vs[vs.length - 1] - vs[0] : 0; break;
      case 'evol_pct': s = rows.length > 1 && vs[0] > 0 ? (vs[vs.length - 1] / vs[0] - 1) * 100 : 0; break;
      default: s = 0;
    }
    return { n: rows.length, score: r2(s), menor: !!(m && m.menor) };
  }
  /* dia em que a pessoa alcançou o alvo ("primeiro a chegar"): vai somando dia a dia */
  function diaDoAlvo(cfg, rows) {
    var alvo = cfg.vence && cfg.vence.t === 'primeiro' ? num(cfg.vence.alvo) : null; if (!alvo) return null;
    var m = METRICAS[cfg.m]; if (m && m.indice) alvo += 100;
    var ord = (rows || []).slice().sort(function (a, b) { return a.day < b.day ? -1 : 1; });
    for (var i = 1; i <= ord.length; i++) {
      var p = pontuar(cfg, ord.slice(0, i)).score, ok = m && m.menor ? p <= alvo : p >= alvo;
      if (ok && !(cfg.modo === 'evol_pct' || cfg.modo === 'evol_abs') || ok && i > 1) return ord[i - 1].day;
    }
    return null;
  }
  /* ranking: scores = [{u,day,v,ts}] ; members = [{uid}] */
  function ranking(cfg, ch, scores, members) {
    var m = METRICAS[cfg.m] || {}, by = {};
    (scores || []).forEach(function (r) { if (r && r.day >= ch.start && r.day <= ch.end && r.v > 0) (by[r.u] = by[r.u] || []).push(r); });
    var L = (members || []).map(function (mb) {
      var rows = by[mb.uid] || [], p = pontuar(cfg, rows), last = rows.reduce(function (a, r) { return Math.max(a, +r.ts || 0); }, 0);
      return { uid: mb.uid, n: p.n, score: p.score, reached: diaDoAlvo(cfg, rows), last: last };
    });
    var prim = cfg.vence && cfg.vence.t === 'primeiro', menor = !!m.menor;
    L.sort(function (a, b) {
      if (prim) { if (a.reached && b.reached) return a.reached < b.reached ? -1 : a.reached > b.reached ? 1 : a.last - b.last; if (a.reached) return -1; if (b.reached) return 1; }
      if (!a.n !== !b.n) return a.n ? -1 : 1;
      var d = menor ? a.score - b.score : b.score - a.score; return d || (a.last - b.last);
    });
    return L;
  }
  /* terminou? "primeiro a chegar" também termina quando alguém chega */
  function situacao(cfg, ch, hoje, rank) {
    var fim = ch.end < hoje, dec = cfg.vence && cfg.vence.t === 'primeiro' && rank && rank[0] && rank[0].reached;
    return { encerrado: fim || !!dec, campeao: (fim || dec) && rank && rank[0] && rank[0].n ? rank[0].uid : null, decidido: !!dec };
  }

  /* ---- texto que explica o desafio em português (é o que o app "interpretou") ---- */
  function descrever(cfg, ch) {
    var m = METRICAS[cfg.m]; if (!m) return '';
    var per = ch ? ' entre ' + dmy(ch.start) + ' e ' + dmy(ch.end) : ' durante o período do desafio';
    var oQue = m.l.replace(/ \(.*\)$/, '').toLowerCase(); if (cfg.ex && m.ex) oQue += ' em ' + cfg.ex; if (cfg.tipo && cfg.tipo !== 'qualquer' && m.tipo) oQue = oQue + ' (' + TIPOS_CARDIO[cfg.tipo] + ')';
    var un = m.u, t;
    var vence = cfg.vence || { t: 'maior' };
    if (m.indice) { t = vence.t === 'primeiro' ? 'Vence quem primeiro evoluir ' + fmtN(vence.alvo, 1) + '% na carga, em média, nos exercícios que treinar' : 'Vence quem mais evoluir a carga no geral (média de todos os exercícios, comparando com o primeiro treino de cada um no período)'; return t + per + '. Cada pessoa registra o seu resultado; o botão só libera quando o app confere os seus dados.'; }
    if (vence.t === 'primeiro') {
      var alvo = fmtN(vence.alvo, m.dec || 0);
      t = cfg.modo === 'evol_pct' ? 'Vence quem primeiro evoluir ' + alvo + '% a carga' + (cfg.ex ? ' no ' + cfg.ex : '') : cfg.modo === 'evol_abs' ? 'Vence quem primeiro aumentar ' + alvo + ' ' + un + ' a carga' + (cfg.ex ? ' no ' + cfg.ex : '') : cfg.modo === 'dias' ? 'Vence quem primeiro chegar a ' + alvo + ' dias válidos' : cfg.modo === 'max' ? 'Vence quem primeiro alcançar ' + alvo + ' ' + un + ' (' + oQue + ')' : m.menor ? 'Vence quem primeiro fizer ' + oQue.replace(/ \(.*/, '') + ' de ' + alvo + ' ' + un + ' ou menos' : 'Vence quem primeiro somar ' + alvo + ' ' + un + ' de ' + oQue;
    } else {
      t = cfg.modo === 'evol_pct' ? 'Vence quem mais evoluir a carga' + (cfg.ex ? ' no ' + cfg.ex : ' (comparando o primeiro e o último dia registrado)') : cfg.modo === 'evol_abs' ? 'Vence quem mais aumentar a carga' + (cfg.ex ? ' no ' + cfg.ex : '') + ' em ' + un : cfg.modo === 'dias' ? 'Vence quem tiver mais dias válidos' + (m.meta ? ' batendo a meta' : ' de ' + oQue) : cfg.modo === 'max' ? 'Vence quem alcançar o maior valor de ' + oQue : cfg.modo === 'min' ? 'Vence o menor tempo (' + oQue + ')' : 'Vence quem somar mais ' + un + ' de ' + oQue;
    }
    t += per + '.';
    if (cfg.limiar != null && !m.menor) t += ' Cada dia só vale com pelo menos ' + fmtN(cfg.limiar, m.dec || 0) + ' ' + un + '.';
    t += ' Cada pessoa registra o seu resultado; o botão só libera quando o app confere os seus dados.';
    return t;
  }
  function unidade(cfg) { var m = METRICAS[cfg.m] || {}; return cfg.modo === 'evol_pct' ? '%' : cfg.modo === 'dias' ? 'dias' : m.u || ''; }
  function formatar(cfg, score) {
    var m = METRICAS[cfg.m] || {};
    if (m.indice) return (score >= 100 ? '+' : '') + fmtN(score - 100, 1) + '%';
    if (m.pace) { var mm = Math.floor(score), ss = Math.round((score - mm) * 60); if (ss === 60) { mm++; ss = 0; } return mm + ':' + ('0' + ss).slice(-2) + ' /km'; }
    return fmtN(score, cfg.modo === 'evol_pct' ? 1 : (m.dec || 0)) + ' ' + unidade(cfg);
  }

  /* ---- sugestões prontas (o admin escolhe e ainda pode ajustar) ---- */
  var PRESETS = [
    { id: 'agua', n: 'Hidratação em dia', d: 'Quem bater mais vezes a meta de água.', cfg: { m: 'agua.meta', modo: 'dias' } },
    { id: 'nutri', n: 'Mês no prato certo', d: 'Quem cumprir mais dias a meta de nutrição.', cfg: { m: 'nutri.meta', modo: 'dias' } },
    { id: 'treinos', n: 'Mais treinos', d: 'Quem concluir mais treinos.', cfg: { m: 'treino.sessoes', modo: 'soma' } },
    { id: 'volume', n: 'Volume do período', d: 'Quem levantar mais volume no total.', cfg: { m: 'treino.volume', modo: 'soma' } },
    { id: 'carga_geral', n: 'Evolução de carga geral', d: 'Quem mais evoluir a carga em qualquer exercício.', cfg: { m: 'carga.geral', modo: 'max' } },
    { id: 'carga_ex', n: 'Evolução em um exercício', d: 'Escolha o exercício (ex.: supino).', cfg: { m: 'carga.max', modo: 'evol_pct', ex: '' }, pedeEx: true },
    { id: 'cardio', n: 'Mais minutos de cardio', d: 'Quem acumular mais minutos de cardio.', cfg: { m: 'cardio.min', modo: 'soma' } },
    { id: 'cardio150', n: 'Primeiro a 150 min de cardio', d: 'Quem chegar primeiro a 150 minutos.', cfg: { m: 'cardio.min', modo: 'soma', vence: { t: 'primeiro', alvo: 150 } } },
    { id: 'extra', n: 'Semana em movimento', d: 'Quem somar mais minutos de atividade extra.', cfg: { m: 'extra.min', modo: 'soma' } },
    { id: 'km', n: 'Quilômetros corridos', d: 'Quem correr mais quilômetros.', cfg: { m: 'corrida.km', modo: 'soma' } },
    { id: 'pace', n: 'Melhor pace', d: 'Quem fizer o menor pace em corridas de pelo menos 3 km.', cfg: { m: 'corrida.pace', modo: 'min', km: 3 } }
  ];

  return { METRICAS: METRICAS, MODOS: MODOS, TIPOS_CARDIO: TIPOS_CARDIO, PRESETS: PRESETS, validar: validar, limpar: limpar, valorDoDia: valorDoDia, elegivel: elegivel, pontuar: pontuar, diaDoAlvo: diaDoAlvo, ranking: ranking, situacao: situacao, descrever: descrever, formatar: formatar, unidade: unidade, casaEx: casaEx, nrm: nrm };
});
