{
const $ = (i) => document.getElementById(i);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const low = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const EX = LISTA.map(([id, img, nome, aka, g, sec, eq, tipo, pad, s, r, d, passos, erro]) =>
  ({ id, img, nome, aka, g, sec: sec ? sec.split(' ') : [], eq: eq.split(' '), tipo, pad, s, r, d, passos: passos.split('|'), erro }));
const X = Object.fromEntries(EX.map((e) => [e.id, e]));
const G = Object.fromEntries(GRUPOS.map(([id, nome, partes, tam, ord]) => [id, { id, nome, partes, tam, ord }]));
const BOX = { front: '44 86 640 1264', back: '764 86 640 1264' }; // recorte do mapa
const FIXO = ['farmer', 'suspensao'];              // sustentação: um quadro só
const SOBRA = ['3', '2', '1'];                      // repetições de sobra por nível
const base = () => ({ sel: ['peito', 'ombros'], level: 1, dur: 1, mode: 'b', eq: Object.keys(EQUIP), v: 0, items: [], nome: '', live: null, rest: null });
let S = base(), hist = [], saved = [], store = null, undo = null, ac = null, falta = [];

// ---------- montagem e combinação do treino ----------
function montar(sel, v = 0) {
  const k = sel.length, usados = new Set(), filas = [];
  falta = [];
  for (const g of [...sel].sort((a, b) => G[a].ord - G[b].ord)) {
    const big = G[g].tam === 2;
    let n = k === 1 ? (big ? 5 : 4) : k === 2 ? (big ? 4 : 3) : k === 3 ? (big ? 3 : 2) : k === 4 ? 2 : sel.indexOf(g) < 2 ? 2 : 1;
    n = Math.max(1, n + S.dur - 1);
    let L = EX.filter((e) => e.g === g && e.eq.some((q) => S.eq.includes(q)));
    if (!L.length) { falta.push(g); continue; }
    if (v) {
      const p = (v * n) % L.length;
      L = [...L.slice(p), ...L.slice(0, p)];
      const c = L.find((e) => e.tipo === 'C');
      if (big && c) L = [c, ...L.filter((e) => e !== c)];
    }
    const out = [];
    for (const e of L) if (out.length < n && !usados.has(e.pad)) { out.push(e); usados.add(e.pad); }
    // completa com variações do próprio grupo, nunca repetindo o que veio de outro
    const doGrupo = new Set(out.map((e) => e.pad));
    for (const e of L) if (out.length < n && !out.includes(e) && (doGrupo.has(e.pad) || !usados.has(e.pad))) out.push(e);
    if (!out.length) out.push(L[0]);
    filas.push([...out.filter((e) => e.tipo === 'C'), ...out.filter((e) => e.tipo === 'I')]);
  }
  let ordem = [];
  if (S.mode === 'a') for (let i = 0; filas.some((f) => f[i]); i++) filas.forEach((f) => f[i] && ordem.push(f[i]));
  else ordem = filas.flat();
  const vistos = new Set();
  return ordem.map((e) => { const p = !vistos.has(e.g); vistos.add(e.g); return novo(e, p); });
}
const novo = (e, primeiro) => ({ id: e.id, s: Math.max(2, e.s + (S.level === 0 ? -1 : S.level === 2 && primeiro ? 1 : 0)), r: e.r, d: e.d });
const titulo = (sel) => sel.map((g) => G[g].nome).join(' + ').replace(/ \+ (.)/g, (m, c) => ' + ' + c.toLowerCase());
const minutos = (it) => Math.round(it.reduce((t, i) => t + 60 + i.s * ((/cada/.test(i.r) ? 80 : 40) + i.d), 0) / 60);
function gerar(v = 0, nome = '') { S.v = v; S.nome = nome; S.items = S.sel.length ? montar(S.sel, v) : []; tudo(); }

// ---------- pedaços de tela ----------
const fig = (e, mv, tag = 'div', attr = '') => `<${tag} class="fig ${mv && !FIXO.includes(e.id) ? 'mv' : ''}" ${attr}><img src="${window.ANILHA_IMG?.[e.img] || `img/${e.img}.webp`}" width="936" height="468" loading="lazy" alt="Execução: ${esc(e.nome)}"></${tag}>`;
const ultima = (id) => { for (const h of hist) { const x = (h.ex || []).find((a) => a.id === id); if (x) return { t: h.t, sets: x.sets }; } };
const setTxt = ([kg, r]) => (kg ? String(kg).replace('.', ',') + ' kg × ' : '') + (r || '?');
const data = (t) => new Date(t).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' });

function mapa() {
  $('map').innerHTML = [['front', 'Frente', BOX.front], ['back', 'Costas', BOX.back]].map(([k, n, vb]) =>
    `<figure><svg viewBox="${vb}" aria-hidden="true">${CORPO[k].map(([slug, ps]) => {
      const g = GRUPOS.find((x) => x[2].includes(slug));
      return ps.map((d) => `<path ${g ? `data-g="${g[0]}"` : ''} d="${d}">${g ? `<title>${g[1]}</title>` : ''}</path>`).join('');
    }).join('')}</svg><figcaption>${n}</figcaption></figure>`).join('');
}
function controles() {
  document.querySelectorAll('#map path[data-g]').forEach((p) => p.classList.toggle('on', S.sel.includes(p.dataset.g)));
  document.querySelectorAll('#groups button').forEach((b) => b.setAttribute('aria-pressed', S.sel.includes(b.dataset.g)));
  document.querySelectorAll('#equip button').forEach((b) => b.setAttribute('aria-pressed', S.eq.includes(b.dataset.e)));
  $('level').value = S.level; $('dur').value = S.dur; $('mode').value = S.mode;
}
function plano() {
  const it = S.items, vol = {};
  it.forEach((i) => { vol[X[i.id].g] = (vol[X[i.id].g] || 0) + i.s; });
  const aviso = falta.length ? `<p>Sem exercícios de ${falta.map((g) => G[g].nome.toLowerCase()).join(', ')} com o equipamento marcado.</p>` : '';
  if (!it.length) { $('plan').innerHTML = `<div class="empty"><h2>Nenhum exercício no treino</h2>${aviso}<p>Escolha um músculo no mapa ou adicione exercícios um a um.</p><button data-a="add">Adicionar exercício</button></div>${salvosHtml()}`; return; }
  $('plan').innerHTML = `<div class="head"><h2>${esc(S.nome || titulo(S.sel) || 'Treino livre')}</h2>
    <div class="nums"><span><b>${it.length}</b>exercícios</span><span><b>${it.reduce((a, i) => a + i.s, 0)}</b>séries</span><span><b>${minutos(it)}</b>min, estimados</span>${Object.keys(vol).length > 1 ? `<span class="dim">Séries por músculo: ${Object.entries(vol).map(([g, n]) => `${G[g].nome.toLowerCase()} ${n}`).join(', ')}</span>` : ''}</div>
    ${aviso}<p>Escolha uma carga que deixe cerca de ${SOBRA[S.level]} ${S.level === 2 ? 'repetição' : 'repetições'} de sobra no fim de cada série. Ao alcançar o topo da faixa em todas as séries, aumente o peso no treino seguinte.</p>
    <div class="row">${S.live ? '<button data-a="cancel">Descartar sessão</button>' : '<button class="main" data-a="start">Iniciar treino</button><button data-a="outra">Outra versão</button>'}<button data-a="add">Adicionar exercício</button><button data-a="save">Salvar treino</button><button data-a="copy">Copiar ficha</button></div></div>
    ${it.map(itemHtml).join('')}${salvosHtml()}`;
}
function itemHtml(i, n) {
  const e = X[i.id], u = ultima(i.id);
  const corpo = S.live ? `<div class="sets">${i.L.map((l, k) => `<div class="set ${l.ok ? 'ok' : ''}" data-n="${n}" data-k="${k}"><b>${k + 1}</b>
      <label><input id="kg-${n}-${k}" inputmode="decimal" autocomplete="off" data-f="kg" value="${esc(l.kg)}" aria-label="Carga da série ${k + 1}, em quilos"><span>kg</span></label>
      <label><input id="rp-${n}-${k}" inputmode="numeric" autocomplete="off" data-f="r" value="${esc(l.r)}" aria-label="Repetições da série ${k + 1}"><span>${/s\b/.test(i.r) ? 's' : 'reps'}</span></label>
      <button data-a="ok" aria-pressed="${!!l.ok}">${l.ok ? 'Feita' : 'Concluir'}</button></div>`).join('')}</div>
      <div class="row sm"><button data-a="s+" data-n="${n}">Mais uma série</button><button data-a="s-" data-n="${n}">Menos uma série</button><button data-a="swap" data-n="${n}">Trocar</button></div>`
    : `<div class="dose"><div><span class="dim" style="font-size:14px">Séries</span><div class="step"><button data-a="s-" data-n="${n}" aria-label="Menos uma série">−</button><output>${i.s}</output><button data-a="s+" data-n="${n}" aria-label="Mais uma série">+</button></div></div>
      <label>Repetições<input class="r" id="r-${n}" data-n="${n}" data-f="rep" value="${esc(i.r)}"></label>
      <label>Descanso<select id="d-${n}" data-n="${n}" data-f="desc">${[...new Set([30, 45, 60, 75, 90, 120, 150, 180, 240, i.d])].sort((a, b) => a - b).map((d) => `<option value="${d}" ${d === i.d ? 'selected' : ''}>${d < 60 ? d + ' s' : Math.floor(d / 60) + ' min' + (d % 60 ? ' ' + d % 60 : '')}</option>`).join('')}</select></label></div>
      <div class="row sm"><button data-a="swap" data-n="${n}">Trocar</button><button data-a="up" data-n="${n}" aria-label="Subir ${esc(e.nome)}" ${n ? '' : 'disabled'}>Subir</button><button data-a="down" data-n="${n}" aria-label="Descer ${esc(e.nome)}" ${n < S.items.length - 1 ? '' : 'disabled'}>Descer</button><button data-a="del" data-n="${n}" aria-label="Remover ${esc(e.nome)}">Remover</button></div>`;
  return `<article class="item">${fig(e, 1, 'button', `data-a="det" data-id="${e.id}" aria-label="Ver execução de ${esc(e.nome)}"`)}
    <div><button class="nm" data-a="det" data-id="${e.id}"><h3>${esc(e.nome)}</h3></button>
      <p class="dim">${esc(G[e.g].nome)}${S.live ? `, ${i.s} × ${esc(i.r)}, descanso de ${i.d} s` : `, ${e.tipo === 'C' ? 'composto' : 'isolado'}`}</p>
      ${u ? `<p class="dim">Última vez: ${esc(u.sets.map(setTxt).join(', '))}</p>` : ''}
      <a href="${yt(e)}" target="_blank" rel="noopener">Ver vídeos da execução</a></div>
    <div class="more">${corpo}</div></article>`;
}
const salvosHtml = () => saved.length ? `<div style="margin-top:44px"><h2 style="margin-bottom:14px">Treinos salvos</h2>${saved.map((t) => `<div class="day" style="margin-bottom:8px;grid-template-columns:minmax(0,1fr) auto auto"><div><b>${esc(t.nome)}</b><div class="dim">${(t.items || []).length} exercícios</div></div><button data-a="load" data-id="${esc(t.id)}">Abrir</button><button data-a="unsave" data-id="${esc(t.id)}">Excluir</button></div>`).join('')}</div>` : '';
const yt = (e) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(e.nome + ' execução correta');

function biblioteca() {
  const q = low($('q').value.trim()), g = $('fg').value, eq = $('fe').value;
  const L = EX.filter((e) => (!g || e.g === g || e.sec.includes(g)) && (!eq || e.eq.includes(eq)) && (!q || low(e.nome + ' ' + e.aka + ' ' + G[e.g].nome).includes(q)));
  if (g) L.sort((a, b) => (b.g === g) - (a.g === g));
  $('count').textContent = L.length ? `${L.length} ${L.length === 1 ? 'exercício' : 'exercícios'}` : 'Nada encontrado. Tente outro nome ou limpe os filtros.';
  $('lib').innerHTML = L.map((e) => `<button class="card" data-a="det" data-id="${e.id}">${fig(e, 0, 'span')}<span><b>${esc(e.nome)}</b><small>${esc(G[e.g].nome)}, ${e.s} × ${esc(e.r)}</small></span></button>`).join('');
}
function semana() {
  const hoje = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][new Date().getDay()];
  $('splits').innerHTML = DIVISOES.map(([n, d, txt, dias], i) => `<div class="split"><div><div class="big">${d}×</div><h2>${n}</h2><p style="margin-top:8px">${txt}</p></div>
    <div class="days">${dias.map(([dia, t, gs], j) => `<div class="day ${dia === hoje ? 'hoje' : ''}"><b>${dia}</b><div><b>${t}</b><div class="dim">${gs.split(' ').map((g) => G[g].nome).join(', ')}</div></div><button data-a="day" data-i="${i}" data-j="${j}" aria-label="Montar ${t}">Montar</button></div>`).join('')}</div></div>`).join('');
}
function historico() {
  historicoHtml();
  if (window.ANILHA_LOCAL) $('hist').insertAdjacentHTML('beforeend', `<div class="empty" style="margin-top:40px"><h2>Backup</h2><p>Seus registros ficam só neste aparelho. Guarde uma cópia de vez em quando, ou use-a para levar tudo para outro celular ou computador.</p><div class="row"><button data-a="bkp">Fazer backup</button><button data-a="rest">Restaurar backup</button></div></div>`);
}
function historicoHtml() {
  if (!hist.length) { $('hist').innerHTML = `<h1 style="margin-bottom:20px">Histórico</h1><div class="empty"><h2>Seu primeiro treino aparece aqui</h2><p>Monte um treino, toque em Iniciar, marque as séries com a carga usada e conclua. O app guarda as cargas, mostra a última vez de cada exercício e soma as séries da semana por músculo.</p><a href="#treino">Montar um treino</a></div>`; return; }
  const v = {}, ini = Date.now() - 7 * 864e5;
  hist.filter((h) => h.t > ini).forEach((h) => (h.ex || []).forEach((x) => { const e = X[x.id]; if (!e) return; v[e.g] = (v[e.g] || 0) + x.sets.length; e.sec.forEach((g) => { v[g] = (v[g] || 0) + x.sets.length / 2; }); }));
  const vs = Object.entries(v).sort((a, b) => b[1] - a[1]);
  $('hist').innerHTML = `<h1>Histórico</h1>${vs.length ? `<h2 style="margin-top:28px">Séries nos últimos 7 dias</h2><p class="dim">A faixa amarela marca de 10 a 20 séries. Músculo auxiliar conta meia série.</p><div class="vol">${vs.map(([g, n]) => `<div class="v"><span>${G[g].nome}</span><div class="bar"><i style="width:${Math.min(100, n * 4)}%"></i></div><b>${String(n).replace('.', ',')}</b></div>`).join('')}</div>` : ''}
    <h2 style="margin:24px 0 12px">Treinos feitos</h2>${hist.map((h) => `<details><summary>${esc(data(h.t))}: ${esc(h.nome)}, ${(h.ex || []).reduce((a, x) => a + x.sets.length, 0)} séries em ${esc(h.min)} min</summary><ul>${(h.ex || []).map((x) => `<li>${esc(X[x.id]?.nome || x.id)}: ${esc(x.sets.map(setTxt).join(', '))}</li>`).join('')}</ul><button data-a="unhist" data-id="${esc(h.id)}">Excluir registro</button></details>`).join('')}`;
}
function detalhe(id) {
  const e = X[id], h = hist.map((s) => [s.t, (s.ex || []).find((x) => x.id === id)]).filter((x) => x[1]).slice(0, 5), dentro = S.items.some((i) => i.id === id);
  abrir(`<div class="det"><div class="txt">${fig(e, 1)}${FIXO.includes(id) ? '' : '<button id="pause" data-a="pause">Pausar animação</button>'}
      <div class="links"><a href="${yt(e)}" target="_blank" rel="noopener">Ver vídeos no YouTube</a><a href="https://www.google.com/search?udm=2&q=${encodeURIComponent(e.nome + ' exercício musculação')}" target="_blank" rel="noopener">Ver fotos reais</a></div></div>
    <div class="txt"><div style="padding-right:84px"><h2>${esc(e.nome)}</h2><p class="dim">Também chamado de ${esc(e.aka)}</p></div>
      <div class="nums"><span><b>${e.s}</b>séries</span><span><b>${esc(e.r)}</b>${/ s/.test(e.r) ? '' : 'repetições'}</span><span><b>${e.d}</b>s de descanso</span></div>
      <p>Principal: <b>${esc(G[e.g].nome)}</b>${e.sec.length ? `. Auxiliares: ${e.sec.map((g) => G[g].nome.toLowerCase()).join(', ')}` : ''}. Equipamento: ${e.eq.map((q) => EQUIP[q].toLowerCase()).join(' ou ')}.</p>
      <ol>${e.passos.map((p) => `<li>${esc(p)}</li>`).join('')}</ol><p class="err"><b>Erro comum:</b> ${esc(e.erro)}</p>
      ${h.length ? `<div><b>Suas últimas cargas</b>${h.map(([t, x]) => `<div>${esc(data(t))}: ${esc(x.sets.map(setTxt).join(', '))}</div>`).join('')}</div>` : ''}
      <button class="${dentro ? '' : 'main'}" data-a="put" data-id="${id}" ${dentro ? 'disabled' : ''}>${dentro ? 'Já está no treino' : 'Adicionar ao treino'}</button></div></div>`);
}
function abrir(html) { const d = $('dlg'); d.innerHTML = `<div class="close"><button data-a="close">Fechar</button></div>` + html; if (!d.open) d.showModal(); d.scrollTop = 0; }
function toast(msg, fn) { undo = fn; $('toast').innerHTML = `<span>${esc(msg)}</span>${fn ? '<button data-a="undo">Desfazer</button>' : ''}`; $('toast').hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { $('toast').hidden = true; }, 6000); }

// ---------- estado ----------
function guardar() { try { localStorage.setItem('anilha', JSON.stringify(S)); } catch {} window.claude?.hot?.snapshot?.(() => ({ S })); }
function tudo() { controles(); plano(); barra(); guardar(); }
const foto = () => { const c = JSON.stringify(S); return () => { S = JSON.parse(c); tudo(); }; };
const linhas = (i) => { const u = ultima(i.id); return Array.from({ length: i.s }, (_, k) => ({ kg: u?.sets[k]?.[0] ?? u?.sets.at(-1)?.[0] ?? '', r: '', ok: 0 })); };

// ---------- histórico e treinos salvos: banco privado da pessoa, com cópia local ----------
const lerLocal = (k) => { try { return JSON.parse(localStorage.getItem('anilha-' + k)) || []; } catch { return []; } };
const gravarLocal = () => { try { localStorage.setItem('anilha-hist', JSON.stringify(hist)); localStorage.setItem('anilha-saved', JSON.stringify(saved)); } catch {} };
const pend = { hist: [], saved: [] };
const listas = (k, v) => { if (k === 'hist') hist = v.sort((a, b) => b.t - a.t); else saved = v.sort((a, b) => b.t - a.t); gravarLocal(); };
const meu = (k) => (k === 'hist' ? hist : saved);
async function por(k, o) {
  listas(k, [o, ...meu(k).filter((x) => x.id !== o.id)]); redesenhar();
  if (!store) { pend[k].push(o.id); return; }
  try { await store.doc(k, o.id).set(o); } catch { pend[k].push(o.id); toast('Salvo só neste navegador: sem acesso ao armazenamento.'); }
}
async function tirar(k, id) {
  const o = meu(k).find((x) => x.id === id); listas(k, meu(k).filter((x) => x.id !== id)); redesenhar();
  toast(k === 'hist' ? 'Registro excluído' : 'Treino excluído', () => por(k, o));
  try { await store?.doc(k, id).delete(); } catch { toast('Não consegui excluir do armazenamento. Tente de novo.'); }
}
function redesenhar() { if (!document.activeElement?.matches('#plan input')) plano(); historico(); }
async function conectar() {
  try {
    const db = await window.claude?.use?.('db'), user = await window.claude?.use?.('user');
    const uid = db && user && await user.id();
    if (!uid) return;
    const col = (k) => `data/users/${uid}/lists/${k}`;
    store = { doc: (k, id) => db.doc(col(k) + '/' + id) };
    for (const k of ['hist', 'saved']) {
      let primeiro = true;
      const locais = meu(k).filter((x) => x.novo);
      db.collection(col(k)).onSnapshot((snap) => {
        if (snap.metadata?.fromCache) return;
        const v = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
        if (primeiro) {
          primeiro = false;
          for (const o of [...locais, ...meu(k).filter((x) => pend[k].includes(x.id))]) if (!v.some((x) => x.id === o.id)) { const { novo: _, ...c } = o; v.push(c); store.doc(k, c.id).set(c).catch(() => {}); }
        }
        listas(k, v); redesenhar();
      }, () => {});
    }
  } catch {}
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// ---------- cronômetro ----------
function barra() { $('bar').hidden = !S.live; tique(); }
const mmss = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function tique() {
  if (!S.live) return;
  const resta = S.rest ? Math.ceil((S.rest - Date.now()) / 1000) : 0;
  if (S.rest && resta <= 0) { S.rest = null; bip(); guardar(); }
  const tot = S.items.reduce((a, i) => a + i.L.length, 0), ok = S.items.reduce((a, i) => a + i.L.filter((l) => l.ok).length, 0);
  $('clock').textContent = S.rest ? mmss(resta) : mmss((Date.now() - S.live) / 1000);
  $('barmsg').textContent = S.rest ? 'de descanso' : `de treino, ${ok} de ${tot} séries`;
  document.querySelectorAll('#bar [data-a^=rest]').forEach((b) => { b.hidden = !S.rest; });
}
function bip() { try { [0, .22, .44].forEach((t) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; g.gain.value = .15; o.connect(g).connect(ac.destination); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + .12); }); } catch {} navigator.vibrate?.(300); }

// ---------- ações ----------
function trocar(n) {
  const at = X[S.items[n].id], fora = EX.filter((e) => e.g === at.g && (e.id === at.id || (!S.items.some((i) => i.id === e.id) && e.eq.some((q) => S.eq.includes(q)))));
  const e = fora[(fora.indexOf(at) + 1) % fora.length];
  if (e === at) return toast('Não há outra opção para este músculo com o equipamento marcado.');
  const volta = foto(); S.items[n] = novo(e, n === 0); if (S.live) S.items[n].L = linhas(S.items[n]);
  tudo(); toast(`${at.nome} trocado por ${e.nome}`, volta);
}
function grupo(g) {
  if (S.live) return toast('Conclua ou descarte a sessão antes de mudar os músculos.');
  S.sel = S.sel.includes(g) ? S.sel.filter((x) => x !== g) : [...S.sel, g]; gerar();
}
const travado = () => S.live && (toast('Conclua ou descarte a sessão antes de montar outro treino.'), true);
const aoPlano = () => { location.hash = 'treino'; setTimeout(() => $('plan').scrollIntoView(), 60); };
const A = {
  bkp: () => {
    const t = JSON.stringify({ app: 'anilha', hist, saved });
    abrir(`<div class="pad"><h2 style="padding-right:90px">Fazer backup</h2><p>Copie o texto e guarde numa nota ou envie para você mesmo.</p><textarea id="bk" readonly rows="6">${esc(t)}</textarea><div class="row"><button class="main" data-a="bkcopy">Copiar texto</button>${/AnilhaApp/.test(navigator.userAgent) ? '' : '<button data-a="bkfile">Baixar arquivo</button>'}</div></div>`);
  },
  bkcopy: async () => { const x = $('bk'); try { await navigator.clipboard.writeText(x.value); } catch { x.focus(); x.select(); document.execCommand('copy'); } toast('Backup copiado'); $('dlg').close(); },
  bkfile: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([$('bk').value], { type: 'application/json' })); a.download = 'anilha-backup.json'; a.click(); },
  rest: () => abrir(`<div class="pad"><h2 style="padding-right:90px">Restaurar backup</h2><p>Cole o texto do backup${/AnilhaApp/.test(navigator.userAgent) ? '' : ' ou escolha o arquivo'}. O que já existe aqui é mantido.</p><textarea id="bk" rows="6" aria-label="Texto do backup"></textarea>${/AnilhaApp/.test(navigator.userAgent) ? '' : '<input type="file" id="bkf" accept=".json,application/json" aria-label="Arquivo de backup">'}<div class="row"><button class="main" data-a="bkin">Restaurar</button></div><p id="bkerr" role="alert"></p></div>`),
  bkin: () => {
    try {
      const o = JSON.parse($('bk').value); if (o.app !== 'anilha') throw 0;
      const ok = { hist: (x) => x && x.id && x.t && Array.isArray(x.ex) && x.ex.every((e) => Array.isArray(e.sets)), saved: (x) => x && x.id && Array.isArray(x.items) };
      let n = 0;
      for (const k of ['hist', 'saved']) { const add = (o[k] || []).filter((x) => ok[k](x) && !meu(k).some((y) => y.id === x.id)); n += add.length; listas(k, [...meu(k), ...add]); }
      $('dlg').close(); redesenhar(); toast(n ? `${n} ${n === 1 ? 'registro restaurado' : 'registros restaurados'}` : 'Nada novo neste backup');
    } catch { $('bkerr').textContent = 'Este texto não é um backup do Anilha. Confira se copiou tudo.'; }
  },
  det: (b) => detalhe(b.dataset.id),
  close: () => $('dlg').close(),
  undo: () => { const f = undo; $('toast').hidden = true; f?.(); },
  pause: (b) => { const p = document.querySelector('#dlg .fig').classList.toggle('stop'); b.textContent = p ? 'Retomar animação' : 'Pausar animação'; },
  swap: (b) => trocar(+b.dataset.n),
  up: (b) => { const n = +b.dataset.n; S.items.splice(n - 1, 0, S.items.splice(n, 1)[0]); tudo(); },
  down: (b) => { const n = +b.dataset.n; S.items.splice(n + 1, 0, S.items.splice(n, 1)[0]); tudo(); },
  del: (b) => { const v = foto(), [i] = S.items.splice(+b.dataset.n, 1); tudo(); toast(`${X[i.id].nome} removido`, v); },
  's+': (b) => { const i = S.items[b.dataset.n]; if (i.s > 9) return; i.s++; if (S.live) i.L.push({ kg: i.L.at(-1)?.kg || '', r: '', ok: 0 }); tudo(); },
  's-': (b) => { const i = S.items[b.dataset.n]; if (i.s < 2) return; i.s--; if (S.live) i.L.pop(); tudo(); },
  outra: () => { if (!S.sel.length) return toast('Escolha ao menos um músculo.'); const v = foto(); gerar(S.v + 1); toast('Nova versão do treino', v); },
  add: () => { location.hash = 'exercicios'; toast('Abra um exercício e toque em Adicionar ao treino.'); },
  put: (b) => { const i = novo(X[b.dataset.id]); if (S.live) i.L = linhas(i); S.items.push(i); $('dlg').close(); tudo(); toast(`${X[i.id].nome} adicionado ao treino`); },
  start: () => { try { ac = ac || new AudioContext(); } catch {} S.live = Date.now(); S.rest = null; S.items.forEach((i) => { i.L = linhas(i); }); tudo(); $('plan').scrollIntoView(); },
  cancel: () => { const v = foto(); S.live = S.rest = null; tudo(); toast('Sessão descartada', v); },
  ok: (b) => {
    const r = b.closest('.set'), i = S.items[r.dataset.n], l = i.L[r.dataset.k]; l.ok = l.ok ? 0 : 1;
    if (l.ok) {
      if (!l.r) { l.r = (i.r.match(/\d+/) || [''])[0]; r.querySelector('[data-f=r]').value = l.r; }
      const p = i.L[+r.dataset.k + 1]; if (p && !p.kg && l.kg) { p.kg = l.kg; r.nextElementSibling.querySelector('[data-f=kg]').value = l.kg; }
      S.rest = S.items.every((x) => x.L.every((y) => y.ok)) ? null : Date.now() + i.d * 1000;
      try { ac = ac || new AudioContext(); ac.resume(); } catch {}
    }
    r.classList.toggle('ok', !!l.ok); b.setAttribute('aria-pressed', !!l.ok); b.textContent = l.ok ? 'Feita' : 'Concluir'; tique(); guardar();
  },
  'rest+': () => { if (S.rest) S.rest += 15000; tique(); guardar(); },
  restx: () => { S.rest = null; tique(); guardar(); },
  finish: () => {
    const ex = S.items.map((i) => ({ id: i.id, sets: i.L.filter((l) => l.ok).map((l) => [parseFloat(String(l.kg).replace(',', '.')) || 0, parseInt(l.r) || 0]) })).filter((x) => x.sets.length);
    if (!ex.length) return toast('Marque ao menos uma série como concluída.');
    const o = { id: uid(), t: Date.now(), nome: S.nome || titulo(S.sel) || 'Treino livre', min: Math.max(1, Math.round((Date.now() - S.live) / 6e4)), ex };
    S.live = S.rest = null; S.items.forEach((i) => { delete i.L; });
    por('hist', store ? o : { ...o, novo: 1 }); tudo(); location.hash = 'historico'; toast('Treino registrado');
  },
  save: () => abrir(`<form class="pad" id="fsave"><h2 style="padding-right:90px">Salvar treino</h2><label class="dim">Nome<br><input id="snome" required maxlength="60" style="width:100%" value="${esc(S.nome || titulo(S.sel) || 'Meu treino')}"></label><button class="main">Salvar</button></form>`),
  load: (b) => { if (travado()) return; const t = saved.find((x) => x.id === b.dataset.id), v = foto(); S.items = JSON.parse(JSON.stringify(t.items)).filter((i) => X[i.id]); S.sel = [...(t.sel || [])].filter((g) => G[g]); S.nome = t.nome; falta = []; tudo(); aoPlano(); toast(`${t.nome} aberto`, v); },
  unsave: (b) => tirar('saved', b.dataset.id),
  unhist: (b) => tirar('hist', b.dataset.id),
  copy: async () => {
    const t = `${S.nome || titulo(S.sel) || 'Treino'}\n\n` + S.items.map((i, n) => `${n + 1}. ${X[i.id].nome}: ${i.s} × ${i.r}, descanso ${i.d} s`).join('\n');
    try { await navigator.clipboard.writeText(t); toast('Ficha copiada'); } catch { abrir(`<div class="pad"><h2>Copie a ficha</h2><pre style="white-space:pre-wrap;margin:0">${esc(t)}</pre></div>`); }
  },
  day: (b) => { if (travado()) return; const D = DIVISOES[b.dataset.i][3], j = +b.dataset.j, [, t, gs] = D[j]; S.sel = gs.split(' '); gerar(D.slice(0, j).filter((x) => x[2].includes(S.sel[0])).length, t); aoPlano(); },
  combo: (b) => { if (travado()) return; S.sel = COMBOS[b.dataset.i][1].split(' '); gerar(); aoPlano(); },
};
document.addEventListener('click', (ev) => {
  const p = ev.target.closest('[data-g]'); if (p && !p.dataset.a) return grupo(p.dataset.g);
  const q = ev.target.closest('[data-e]');
  if (q) { if (travado()) return; S.eq = S.eq.includes(q.dataset.e) ? S.eq.filter((x) => x !== q.dataset.e) : [...S.eq, q.dataset.e]; return gerar(); }
  const b = ev.target.closest('[data-a]'); if (b) A[b.dataset.a]?.(b);
  if (ev.target === $('dlg')) $('dlg').close();
});
document.addEventListener('input', (ev) => {
  const f = ev.target.dataset?.f, r = ev.target.closest('.set');
  if (r) { S.items[r.dataset.n].L[r.dataset.k][f] = ev.target.value; guardar(); }
  else if (f === 'rep') { S.items[ev.target.dataset.n].r = ev.target.value; guardar(); }
  else if (f === 'desc') { S.items[ev.target.dataset.n].d = +ev.target.value; tudo(); }
  else if (['q', 'fg', 'fe'].includes(ev.target.id)) biblioteca();
  else if (['level', 'dur', 'mode'].includes(ev.target.id)) { if (travado()) return controles(); S[ev.target.id] = ev.target.id === 'mode' ? ev.target.value : +ev.target.value; if (S.sel.length) gerar(S.v, S.nome); else tudo(); }
});
document.addEventListener('change', async (ev) => { if (ev.target.id === 'bkf' && ev.target.files[0]) $('bk').value = await ev.target.files[0].text(); });
document.addEventListener('submit', (ev) => {
  ev.preventDefault(); if (ev.target.id !== 'fsave') return;
  S.nome = $('snome').value.trim() || 'Meu treino'; $('dlg').close();
  const o = { id: uid(), t: Date.now(), nome: S.nome, sel: S.sel, items: S.items.map(({ id, s, r, d }) => ({ id, s, r, d })) };
  guardar(); por('saved', store ? o : { ...o, novo: 1 }); toast('Treino salvo');
});
function rota() {
  const t = ['treino', 'exercicios', 'semana', 'historico'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'treino';
  document.querySelectorAll('main>section').forEach((s) => { s.hidden = s.id !== 'v-' + t; });
  document.querySelectorAll('nav a').forEach((a) => (a.hash === '#' + t ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  scrollTo(0, 0);
}
addEventListener('hashchange', rota);

function iniciar(d) {
  let s = d?.S; if (!s) try { s = JSON.parse(localStorage.getItem('anilha')); } catch {}
  if (s?.items) { S = { ...base(), ...s }; S.items = S.items.filter((i) => X[i.id]); S.sel = S.sel.filter((g) => G[g]); }
  hist = lerLocal('hist'); saved = lerLocal('saved');
  mapa();
  $('groups').innerHTML = GRUPOS.map(([id, n]) => `<button class="chip" data-g="${id}">${n}</button>`).join('');
  $('equip').innerHTML = Object.entries(EQUIP).map(([k, n]) => `<button class="chip" data-e="${k}">${n}</button>`).join('');
  $('combos').innerHTML = COMBOS.map(([n], i) => `<button class="combo" data-a="combo" data-i="${i}">${n}</button>`).join('');
  $('fg').innerHTML = '<option value="">Todos os músculos</option>' + GRUPOS.map(([id, n]) => `<option value="${id}">${n}</option>`).join('');
  $('fe').innerHTML = '<option value="">Todo equipamento</option>' + Object.entries(EQUIP).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
  biblioteca(); semana(); historico();
  if (S.items.length || !S.sel.length) tudo(); else gerar();
  rota(); setInterval(tique, 500); conectar();
}
window.claude?.hot?.ready ? window.claude.hot.ready(iniciar) : iniciar(window.claude?.hot?.data);
}
