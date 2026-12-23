/* Intraday Intelligence (Gold Journal) — app logic. Data localStorage key: goldJournal_v1
   Saara dikhne wala text i18n.js me hai (English + Hindi). */
const KEY = 'goldJournal_v1';
const DEF = {
  settings: {balance: 1000, riskPct: 1, dailyLossPct: 3, maxTrades: 3, contract: 100, minRR: 2, pipsPerUsd: 100, beUsd: 6},
  lists: {
    setups: ['Breakout','Pullback / Retest','Order Block','FVG','Liquidity Sweep','PDH','PDL','PWH','PWL','Reversal','Other'],
    sessions: ['Asian','London','New York','London-NY Overlap'],
    emotions: ['Calm','Confident','Fear','Greed','FOMO','Revenge','Bored','Overconfident'],
    mistakes: ['None','Early Entry','Late Entry','No SL','SL Moved','Early Exit','Overtrading','Oversize','Against Plan','Revenge Trade'],
    bias: ['Bullish','Bearish','Sideways','No Clear Bias'],
    ...DEF_TEXT_LISTS.en
  },
  lang: '', accounts: [], sel: 'all', calcPref: {tab: 'size', sl: 'pips', risk: 'amt', pm: 'pips', dir: 'BUY', more: false},
  trades: [], days: [], checks: {date: '', done: []}, tf: {v: {}, at: 0}, hist: {}
};
const ACC_DEF = {balance: 1000, riskPct: 1, dailyLossPct: 3, maxTrades: 3, contract: 100, commMode: 'in'};
const TEXT_LISTS = ['checkPre', 'checkEntry', 'rules'];
const LIST_EDIT = ['setups','sessions','emotions','mistakes','checkPre','checkEntry','rules'];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

let S = load();
function load(){
  let d = null; try{ d = JSON.parse(localStorage.getItem(KEY)); }catch(e){}
  const st = d ? {...structuredClone(DEF), ...d, settings:{...DEF.settings,...d.settings}, lists:{...DEF.lists,...d.lists}} : structuredClone(DEF);
  // Purane (1 account) data ko multi-account format me badlo
  if(!st.accounts || !st.accounts.length){
    const o = st.settings;
    st.accounts = [1,2,3,4].map(i => ({id: 'a'+i, name: 'Account '+i, ...ACC_DEF, ...(i===1 ? {balance:o.balance, riskPct:o.riskPct, dailyLossPct:o.dailyLossPct, maxTrades:o.maxTrades, contract:o.contract} : {})}));
  }
  st.trades.forEach(t => { if(!t.acc || !st.accounts.some(a=>a.id===t.acc)) t.acc = st.accounts[0].id; });
  if(st.sel !== 'all' && !st.accounts.some(a=>a.id===st.sel)) st.sel = 'all';
  // Purani Hinglish default lists ko chuni hui bhasha me badlo (user ne badli hon to nahi)
  TEXT_LISTS.forEach(k => { if(same(st.lists[k], DEF_TEXT_LISTS.old[k])) st.lists[k] = structuredClone(DEF_TEXT_LISTS[st.lang || 'en'][k]); });
  // Setup list update (Dec 2026): Premium / Discount, Asian Range Breakout, News Spike Fade hatao; PDH, PDL, PWH, PWL jodo (sirf ek baar)
  if(!(st.mig && st.mig.setups2)){
    const drop = ['Premium / Discount','Asian Range Breakout','News Spike Fade'];
    const L = st.lists.setups.filter(x => !drop.includes(x)), add = ['PDH','PDL','PWH','PWL'].filter(x => !L.includes(x));
    const at = L.indexOf('Reversal') >= 0 ? L.indexOf('Reversal') : L.indexOf('Other') >= 0 ? L.indexOf('Other') : L.length;
    L.splice(at, 0, ...add); if(!L.includes('Other')) L.push('Other');
    st.lists.setups = L; st.mig = {...(st.mig || {}), setups2: true};
  }
  // Breakeven limit $5 se $6 (Dec 2026, sirf ek baar; khud badli hui limit nahi chhedte)
  if(!(st.mig && st.mig.be6)){ if(+st.settings.beUsd === 5) st.settings.beUsd = 6; st.mig = {...(st.mig || {}), be6: true}; }
  return st;
}
// History: har tareekh ki Daily preparation aur Trend yahan judti rehti hai (trades aur reviews pehle se tareekh ke saath save hain)
const dayOf = ms => { const d = new Date(ms), p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
function snapshot(){
  if(!S.hist) S.hist = {};
  const now = dayOf(Date.now()), H = S.hist, put = (d, k, v) => { if(v) (H[d] = H[d] || {})[k] = v; else if(H[d]){ delete H[d][k]; if(!Object.keys(H[d]).length) delete H[d]; } };
  // Aaj ka record badalta rahta hai; purane din ka record ek baar ban gaya to nahi badalta
  const c = S.checks, cd = c && c.date;
  if(cd && (cd === now || !(H[cd] && H[cd].pre))) put(cd, 'pre', c.done.some(x => x.startsWith('0-')) ? S.lists.checkPre.map((x, i) => [x, c.done.includes('0-' + i) ? 1 : 0]) : null);
  const T = S.tf, td = T && T.at ? dayOf(T.at) : '';
  if(td && (td === now || !(H[td] && H[td].tf))) put(td, 'tf', Object.values(T.v || {}).some(Boolean) ? {...T.v} : null);
}
function save(){ snapshot(); localStorage.setItem(KEY, JSON.stringify(S)); }
/* Pips: user ki ginti — $1 ka price move = 100 pips (1 pip = $0.01). More → Accounts me badal sakte hain. */
const PPD = () => +S.settings.pipsPerUsd > 0 ? +S.settings.pipsPerUsd : 100;
const pipUsd = () => { const v = 1 / PPD(); return v >= 0.01 ? v.toFixed(2) : String(+v.toPrecision(3)); };

/* ---------- language ---------- */
const L_ = () => I18N[S.lang] ? S.lang : 'en';
function t(key, ...a){ let s = (I18N[L_()][key] ?? I18N.en[key] ?? key); a.forEach((v,i) => s = s.split('{'+i+'}').join(v)); return s; }
function setLang(l){
  const old = L_();
  TEXT_LISTS.forEach(k => { if(same(S.lists[k], DEF_TEXT_LISTS[old][k]) || same(S.lists[k], DEF_TEXT_LISTS.old[k])) S.lists[k] = structuredClone(DEF_TEXT_LISTS[l][k]); });
  S.lang = l; save(); applyStatic(); renderSwitch(); VIEWS[cur]();
}
function applyStatic(){
  document.documentElement.lang = L_();
  document.querySelectorAll('[data-i]').forEach(e => e.textContent = t(e.dataset.i));
  $('#fab').setAttribute('aria-label', t('new_trade'));
}
const yn = v => v === 'YES' ? t('yes') : v === 'NO' ? t('no') : v;

/* ---------- helpers ---------- */
const acc = id => S.accounts.find(a => a.id === id) || S.accounts[0];
const VT = () => S.sel === 'all' ? S.trades : S.trades.filter(t => t.acc === S.sel);
const defAcc = () => S.sel === 'all' ? S.accounts[0].id : S.sel;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Phone keyboard ka comma (4160,50 / 4,160.50) aur Hindi ank (४१५०) bhi samjho
const normNum = v => {
  let s = String(v ?? '').trim().replace(/[०-९]/g, d => d.charCodeAt(0) - 0x966).replace(/[\s$]/g, '').replace(/−/g, '-');
  if(s.includes(',')) s = s.includes('.') || /^-?[1-9]\d{0,2}(,\d{3})+$/.test(s) ? s.replace(/,/g, '') : s.replace(',', '.');
  return s;
};
const num = v => { const s = normNum(v); return s === '' || !isFinite(+s) ? null : +s; };
const usd = (v, sign) => v == null ? '–' : (v < 0 ? '-' : (sign && v > 0 ? '+' : '')) + '$' + Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const cls = v => v > 0 ? 'pos' : v < 0 ? 'neg' : '';
const pct = v => (v*100).toFixed(1) + '%';
const today = () => { const d = new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
const fmtDate = d => { if(!d) return ''; const [y,m,dd] = d.split('-'); return new Date(y, m-1, dd).toLocaleDateString(t('locale'),{day:'2-digit',month:'short',year:'numeric',weekday:'short'}); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,6);
function toast(x){ const e = $('#toast'); e.textContent = x; e.classList.add('show'); setTimeout(()=>e.classList.remove('show'), 1800); }

// Commission: 'in' = broker ke profit/loss me pehle se shamil (dobara mat kaato, default), 'add' = alag se katta hai
// (Sirf purani, price wali trades ke liye. Nayi trade: PnL = profit/loss rakam (pl) - brokerage)
const commIn = id => acc(id).commMode !== 'add';
// Breakeven: khud chuna ho, ya Final PnL $6 (settings.beUsd) se kam ho. Rakam phir bhi poori ginti hai
const BEU = () => { const v = num(S.settings.beUsd); return v == null || v < 0 ? 6 : v; };
const resultOf = (net, be) => net == null ? 'OPEN' : be || Math.round(net * 100) === 0 || Math.round(Math.abs(net) * 100) < Math.round(BEU() * 100) ? 'BE' : net > 0 ? 'WIN' : 'LOSS';
const beTag = c => c.result === 'BE' ? `<span class="tag BE">${t('breakeven')}</span>` : '';
function calc(tr){
  const cs = acc(tr.acc).contract, e = num(tr.entry), sl = num(tr.sl), tp = num(tr.tp), lots = num(tr.lots), x = num(tr.exit), c = commIn(tr.acc) ? 0 : num(tr.comm) || 0;
  const r = {};
  r.risk = (e!=null && sl!=null && lots!=null) ? Math.abs(e-sl)*lots*cs : null;
  r.rr = (e!=null && sl!=null && tp!=null && e!==sl) ? Math.abs(tp-e)/Math.abs(e-sl) : null;
  r.slPips = (e!=null && sl!=null) ? Math.abs(e-sl)*PPD() : null;
  const dir = tr.dir === 'SELL' ? -1 : 1;
  if(tr.pl !== undefined){ // nayi trade: seedha profit/loss, phir brokerage kaato
    const g = num(tr.pl); r.open = g == null; r.pips = null; r.gross = g; r.fee = Math.abs(num(tr.comm) || 0);
    r.net = g == null ? null : Math.round((g - r.fee) * 100) / 100;
    r.R = (r.net != null && r.risk) ? r.net / r.risk : null;
    r.result = resultOf(r.net, tr.be);
    return r;
  }
  r.open = x == null;
  r.pips = (e!=null && x!=null) ? (x-e)*dir*PPD() : null;
  r.gross = (e!=null && x!=null && lots!=null) ? (x-e)*dir*lots*cs : null;
  r.net = r.gross == null ? null : r.gross - c;
  r.R = (r.net!=null && r.risk) ? r.net/r.risk : null;
  r.result = resultOf(r.net, tr.be);
  return r;
}
// Trade ki chhoti line: purani me entry → exit; jis trade me pehle brokerage bhari thi usme rakam aur brokerage; baaki me kuch nahi
const tradeLine = (x, c) => x.pl === undefined ? ` · ${esc(x.entry)} → ${esc(x.exit || '—')}` : !c.open && c.fee ? ` · ${usd(c.gross, true)} · ${t('brokerage')} -${usd(c.fee)}` : '';
const closed = () => VT().filter(x => calc(x).net != null);
function dayStats(d, list){ const ts = (list || VT()).filter(x => x.date === d); const net = ts.reduce((a,x)=>a+(calc(x).net||0),0); return {n: ts.length, net}; }
/* Account P&L: Daily review me har account ka din ka profit/loss (days[].pnl = {accId: number}).
   Balance SIRF isi se badalta hai: naya balance = balance - purani entry + nayi entry. Trades balance ko nahi chhoote. */
const pnlOf = (d, id) => { const r = S.days.find(x => x.date === d), v = r && r.pnl ? r.pnl[id] : null; return v == null ? null : v; };
const selAccs = () => S.sel === 'all' ? S.accounts : [acc(S.sel)];
// Din ka asli P&L: review me likha ho to wahi, warna us account ki trades ka jod
const dayNet = (d, list) => (list || selAccs()).reduce((a, A) => { const v = pnlOf(d, A.id); return a + (v != null ? v : dayStats(d, S.trades.filter(x => x.acc === A.id)).net); }, 0);
const money = v => Math.round(v * 100) / 100;
function applyPnl(oldP, newP){ S.accounts.forEach(a => { const diff = ((newP || {})[a.id] || 0) - ((oldP || {})[a.id] || 0); if(diff) a.balance = money(+a.balance + diff); }); }
// Daily limit din ke shuru ke balance par
function limits(id){ const s = acc(id || defAcc()), start = s.balance - (pnlOf(today(), s.id) || 0); return {risk: s.balance*s.riskPct/100, daily: start*s.dailyLossPct/100, max: s.maxTrades}; }

/* ---------- views ---------- */
let cur = 'home';
function renderSwitch(){
  $('#accSel').innerHTML = `<option value="all">${t('all_acc')}</option>` + S.accounts.map(a=>`<option value="${a.id}">${esc(a.name)}</option>`).join('');
  $('#accSel').value = S.sel;
}
$('#accSel').onchange = e => { S.sel = e.target.value; save(); VIEWS[cur](); };
function go(v){ cur = v; document.body.classList.toggle('calcmode', v === 'calc'); document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); $('#fab').style.display = (v==='home'||v==='trades') ? '' : 'none'; CL_OPEN = {}; VIEWS[v](); updateFab(); window.scrollTo(0,0); }
document.querySelectorAll('nav button').forEach(b => b.onclick = () => go(b.dataset.v));
/* ---------- Checklists on Home: pehle "Daily preparation" (alag card, sabse upar), phir "Before every trade". Dono poori hone tak + (nayi trade) band ---------- */
let CL_OPEN = {};
function todayChecks(){ if(S.checks.date !== today()){ S.checks = {date: today(), done: []}; save(); } return S.checks; }
const checkGroups = () => [[t('check_pre'), S.lists.checkPre], [t('check_entry'), S.lists.checkEntry]];
function groupState(gi){ const d = todayChecks().done, items = checkGroups()[gi][1], n = items.filter((_, i) => d.includes(gi + '-' + i)).length; return {n, total: items.length, ok: n >= items.length}; }
function checkState(){ const a = groupState(0), b = groupState(1); return {a, b, ok: a.ok && b.ok, first: !a.ok ? 0 : !b.ok ? 1 : -1}; }
function updateFab(){ $('#fab').classList.toggle('locked', !checkState().ok); }
function checkCard(gi){
  const [h, items] = checkGroups()[gi], k = groupState(gi), d = S.checks.done, open = !k.ok || CL_OPEN[gi];
  const msg = gi === 0 ? (k.ok ? t('pre_ready') : t('pre_lock')) : (!k.ok ? t('check_lock') : groupState(0).ok ? t('check_ready') : t('pre_first'));
  return `<div class="card ckcard ${k.ok ? 'ok' : ''}" id="ckCard${gi}">
    <button type="button" class="ckhead" data-g="${gi}"><span class="ckt">${gi === 0 ? '①' : '②'} ${h}</span><span class="ckcount">${k.n}/${k.total}${k.ok ? ' ✓' : ''} ▾</span></button>
    ${gi === 0 ? `<div class="cdate">📅 ${fmtDate(today())}</div>` : ''}
    <div class="bar"><i style="width:${k.total ? k.n / k.total * 100 : 100}%"></i></div>
    <div class="small ${k.ok && (gi === 0 || groupState(0).ok) ? 'pos' : ''}" style="margin-top:8px">${msg}</div>
    <div id="ckBody${gi}" ${open ? '' : 'hidden'}>${items.map((it, i) => { const id = gi + '-' + i;
      return `<label class="chk" style="margin:0;color:var(--tx);font-size:14.5px"><input type="checkbox" data-c="${id}" ${d.includes(id) ? 'checked' : ''}><span>${esc(it)}</span></label>`; }).join('')}
      <div class="small" style="margin-top:8px">${gi === 0 ? t('check_reset') : t('entry_reset')}</div></div></div>`;
}
const rerenderChecks = () => [0, 1].forEach(gi => { const c = $('#ckCard' + gi); if(c) c.outerHTML = checkCard(gi); });
$('#view').addEventListener('change', e => { const c = e.target.closest('[data-c]'); if(!c) return; const id = c.dataset.c, d = todayChecks().done;
  S.checks.done = c.checked ? [...new Set([...d, id])] : d.filter(x => x !== id); save(); CL_OPEN[id.split('-')[0]] = true; rerenderChecks(); updateFab(); });
$('#view').addEventListener('click', e => { const h = e.target.closest('.ckhead'); if(!h) return; const gi = h.dataset.g, b = $('#ckBody' + gi); CL_OPEN[gi] = b.hidden; b.hidden = !CL_OPEN[gi]; });
/* ---------- Trend: multi-timeframe bias. User apna analysis tick karta hai, app weighted trend batata hai ---------- */
const TFS = [['W1', 5], ['D1', 4], ['H4', 3], ['H1', 2], ['M15', 1]];
const TF_SHORT = {W1: '1W', D1: '1D', H4: '4H', H1: '1H', M15: '15m'};
function trendCalc(vv){
  const v = vv || (S.tf && S.tf.v) || {}, w = k => TFS.find(x => x[0] === k)[1];
  const score = keys => keys.reduce((a, k) => a + (v[k] === 'bull' ? w(k) : v[k] === 'bear' ? -w(k) : 0), 0);
  let bull = 0, bear = 0; TFS.forEach(([k, x]) => { if(v[k] === 'bull') bull += x; else if(v[k] === 'bear') bear += x; });
  const marked = TFS.filter(([k]) => v[k] === 'bull' || v[k] === 'bear').length;
  return {bull, bear, marked, dir: !marked ? '' : bull > bear ? 'bull' : bear > bull ? 'bear' : 'mixed',
    htf: Math.sign(score(['W1', 'D1', 'H4'])), ltf: Math.sign(score(['H1', 'M15'])), missing: TFS.filter(([k]) => !v[k]).map(([k]) => TF_SHORT[k])};
}
// Kisi tareekh ka trend: aaj ka S.tf (Home), purana History (S.hist) se. Home aur Daily review dono yahi padhte-likhte hain
const tfDay = () => S.tf && S.tf.at ? dayOf(S.tf.at) : '';
const tfOf = d => (d === today() ? (tfDay() === d ? S.tf.v : null) : ((S.hist || {})[d] || {}).tf) || {};
function setTf(d, v){
  if(d === today()) S.tf = {v, at: Date.now()};
  else { if(tfDay() === d) S.tf.v = {...v}; if(Object.values(v).some(Boolean)) (S.hist[d] = S.hist[d] || {}).tf = v; else if(S.hist[d]) delete S.hist[d].tf; }
  save();
}
const trendRows = v => TFS.map(([k]) => `<div class="tfrow"><span class="tfl">${t('tf_' + k)}</span><div class="tfseg">${['bull', 'bear'].map(d =>
    `<button type="button" data-tf="${k}" data-tfd="${d}" class="${d} ${v[k] === d ? 'on' : ''}">${d === 'bull' ? '▲' : '▼'} ${t('tf_' + d)}</button>`).join('')}</div></div>`).join('');
function trendRes(v){
  const T = trendCalc(v), word = s => t('tf_w_' + (s > 0 ? 'bull' : 'bear'));
  let res = `<div class="small" style="margin-top:12px">${t('tf_none')}</div>`;
  if(T.marked){
    const pb = Math.round(T.bull / (T.bull + T.bear) * 100);
    const note = T.marked === 5 && (!T.bull || !T.bear) ? t('tf_all', word(T.bull ? 1 : -1))
      : T.dir === 'mixed' ? t('tf_mixed_note')
      : T.htf && T.ltf && T.htf !== T.ltf ? t('tf_pull', word(T.htf), word(T.ltf)) : '';
    res = `<div class="tfres ${T.dir}"><div class="k">${t('tf_trend')}</div>
      <div class="tfbig">${T.dir === 'bull' ? '📈' : T.dir === 'bear' ? '📉' : '⚖️'} ${t('tf_res_' + T.dir)}</div>
      <div class="tfbar"><i class="b" style="width:${pb}%"></i><i class="s" style="width:${100 - pb}%"></i></div>
      <div class="small" style="margin-top:6px">${t('tf_strength', pb, 100 - pb)}</div>
      ${note ? `<div class="tfnote">${note}</div>` : ''}
      ${T.missing.length ? `<div class="small" style="margin-top:6px">${t('tf_missing', T.missing.join(', '))}</div>` : ''}</div>`;
  }
  return res;
}
function trendCard(){
  const v = (S.tf && S.tf.v) || {}, T = trendCalc(), rows = trendRows(v), res = trendRes(v);
  const at = S.tf && S.tf.at ? t('tf_updated', new Date(S.tf.at).toLocaleString(t('locale'), {weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'})) : '';
  // Tareekh = jis din tick kiya tha; kuch tick na ho to aaj
  const dt = T.marked && S.tf.at ? new Date(S.tf.at) : new Date(), p2 = n => String(n).padStart(2, '0');
  const day = `${dt.getFullYear()}-${p2(dt.getMonth() + 1)}-${p2(dt.getDate())}`, old = T.marked && day !== today();
  return `<div class="card" id="tfCard"><h3 style="margin-bottom:4px">📊 ${t('tf_title')}</h3><div class="cdate">📅 ${fmtDate(day)}</div>
    ${old ? `<div class="tfold">⚠️ ${t('tf_old')}</div>` : ''}<div class="small" style="margin:0 0 6px">${t('tf_hint')}</div>${rows}${res}
    <div class="small" style="margin-top:10px">${t('tf_weights')}</div>
    <div class="tffoot"><span class="small">${at}</span>${T.marked ? `<button type="button" class="tfclear" id="tfClear">${t('tf_reset')}</button>` : ''}</div></div>`;
}
$('#view').addEventListener('click', e => {
  const b = e.target.closest('[data-tf]'), clear = e.target.closest('#tfClear'); if(!b && !clear) return;
  if(!S.tf || !S.tf.v) S.tf = {v: {}, at: 0};
  if(b){ const k = b.dataset.tf, d = b.dataset.tfd; S.tf.v[k] = S.tf.v[k] === d ? '' : d; } else S.tf.v = {};
  S.tf.at = Date.now(); save(); $('#tfCard').outerHTML = trendCard();
});
$('#fab').onclick = () => {
  const k = checkState(); if(k.ok) return tradeForm();
  toast(k.first === 0 ? t('pre_need', k.a.n, k.a.total) : t('check_need', k.b.n, k.b.total)); if(cur !== 'home') go('home');
  const c = $('#ckCard' + k.first); if(c){ $('#ckBody' + k.first).hidden = false; c.scrollIntoView({behavior: 'smooth', block: 'start'}); c.classList.add('flash'); setTimeout(() => c.classList.remove('flash'), 1400); }
};

// Home par $6 (BEU) se chhota profit/loss rakam me nahi, "Breakeven" dikhta hai. Hisaab aur balance me asli rakam hi judti hai.
// act = us din/hisse me trade ya entry hai (0 bhi Breakeven); warna 0 ko $0.00 hi dikhao
const isSmall = (v, act) => (act || Math.round(v * 100) !== 0) && resultOf(v) === 'BE';
const amtH = (v, sign, act) => isSmall(v, act) ? t('breakeven') : usd(v, sign);
const clsH = (v, act) => isSmall(v, act) ? 'gold' : cls(v);
function group(list, key){
  const m = {};
  list.forEach(x => { const k = x[key] || '—'; const c = calc(x); (m[k] ||= {n:0,w:0,d:0,net:0}); m[k].n++; if(c.result==='WIN') m[k].w++; if(c.result!=='BE') m[k].d++; m[k].net += c.net; });
  return Object.entries(m).sort((a,b)=>b[1].net-a[1].net);
}
function groupTable(title, rows, showWR=true){
  if(!rows.length) return '';
  return `<div class="card"><h3>${title}</h3><table><tr><th></th><th>${t('th_trades')}</th>${showWR?`<th>${t('th_win')}</th>`:''}<th>${t('th_net')}</th></tr>${rows.map(([k,v])=>`<tr><td>${esc(k)}</td><td>${v.n}</td>${showWR?`<td>${v.d?pct(v.w/v.d):'–'}</td>`:''}<td class="${clsH(v.net,true)}">${amtH(v.net,false,true)}</td></tr>`).join('')}</table></div>`;
}
const stat = (k, v, c='') => `<div class="stat"><div class="k">${k}</div><div class="v ${c}">${v}</div></div>`;

/* Calculator ke typed values (sirf is session tak) + pill toggle */
const CV = {risk: '', sl: '', e: '', tp: '', lots: '', pd: '', open: '', close: '', shown: {size: false, profit: false}};
const r2 = v => String(+(+v).toFixed(2));
const ptog = (id, opts, val) => `<div class="ptog" id="${id}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" class="${v === val ? 'on' : ''}">${l}</button>`).join('')}</div>`;
function bindTog(id, cb){ document.querySelectorAll(`#${id} button`).forEach(b => b.onclick = () => { if(b.classList.contains('on')) return; document.querySelectorAll(`#${id} button`).forEach(x => x.classList.remove('on')); b.classList.add('on'); cb(b.dataset.v); }); }

/* Daily Review mood: emoji scale. Purane 1-10 number bhi emoji me dikhte hain (1-2 😡 ... 9-10 😄) */
const MOODS = [['angry','😡'],['stress','😟'],['ok','😐'],['good','🙂'],['great','😄']];
const moodKey = m => { if(!m) return ''; if(MOODS.some(([k]) => k === m)) return m; const n = num(m); return n == null ? '' : MOODS[Math.min(4, Math.max(0, Math.ceil(n / 2) - 1))][0]; };
const moodEmoji = m => (MOODS.find(([k]) => k === moodKey(m)) || ['', ''])[1];

/* History page: chuna hua mahina aur khule hue din */
let HM = '';
const HO = new Set();
const backupJson = () => download(`intraday-intelligence-backup-${today()}.json`, JSON.stringify(S, null, 1), 'application/json');

const VIEWS = {
home(){
  const c = closed(), cs = c.map(calc);
  const showAcc = S.sel === 'all' ? S.accounts : [acc(S.sel)];
  const n = c.length, wins = cs.filter(x=>x.result==='WIN'), loss = cs.filter(x=>x.result==='LOSS');
  const net = cs.reduce((a,x)=>a+x.net,0), gw = wins.reduce((a,x)=>a+x.net,0), gl = loss.reduce((a,x)=>a+x.net,0);
  const Rs = cs.filter(x=>x.R!=null).map(x=>x.R);
  const rulesKnown = VT().filter(x=>x.rules), rulesYes = rulesKnown.filter(x=>x.rules==='YES');
  const pnlYes = c.filter(x=>x.rules==='YES').reduce((a,x)=>a+calc(x).net,0), pnlNo = c.filter(x=>x.rules==='NO').reduce((a,x)=>a+calc(x).net,0);
  // Aaj ka status — har account ki apni limit
  let alert = '', todayCards = '';
  showAcc.forEach(A => {
    const L = limits(A.id), td = dayStats(today(), S.trades.filter(x=>x.acc===A.id)); td.net = dayNet(today(), [A]); const act = td.n || pnlOf(today(), A.id) != null;
    const usedLoss = td.net < 0 ? Math.min(1, -td.net / L.daily) : 0, left = usd(Math.max(0, L.daily + Math.min(0, td.net)));
    const bar = `<i style="width:${usedLoss*100}%;background:${usedLoss>=1?'var(--red)':'var(--gold)'}"></i>`;
    if(act && td.net <= -L.daily) alert += `<div class="alert bad">${t('alert_loss', esc(A.name), usd(L.daily))}</div>`;
    else if(td.n >= L.max) alert += `<div class="alert bad">${t('alert_max', esc(A.name), L.max)}</div>`;
    todayCards += S.sel === 'all'
      ? `<div class="row"><div><b>${esc(A.name)}</b> <b class="gold" style="font-size:13px">${usd(A.balance)}</b><div class="small">${t('acc_row', td.n, L.max, left)}</div><div class="bar" style="width:140px">${bar}</div></div><b class="${clsH(td.net,act)}">${amtH(td.net,true,act)}</b></div>`
      : `<div class="big ${clsH(td.net,act)}">${amtH(td.net,true,act)}</div>
    <div class="grid" style="margin-top:10px">
      ${stat(t('trades_today'), `${td.n} / ${L.max}`)}
      <div class="stat"><div class="k">${t('loss_left')}</div><div class="v">${left}</div><div class="bar">${bar}</div></div>
    </div>
    <div class="small" style="margin-top:8px">${t('balance')}: <b class="gold">${usd(A.balance)}</b> · ${t('risk_trade')}: <b class="gold">${usd(L.risk)}</b> · ${t('daily_limit')}: <b class="gold">${usd(L.daily)}</b></div>`;
  });
  const tdAll = {net: dayNet(today())};
  if(S.sel === 'all') todayCards += `<div class="row"><b>${t('total_bal')}</b><b class="gold" id="totBal">${usd(money(S.accounts.reduce((a, x) => a + +x.balance, 0)))}</b></div>`;
  const months = {}; c.forEach(x => { const k = x.date.slice(0,7); months[k] = (months[k]||0) + calc(x).net; });
  const mrows = Object.entries(months).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,12);
  $('#view').innerHTML = `
  ${alert}
  ${checkCard(0)}
  ${trendCard()}
  ${checkCard(1)}
  <div class="card"><h3>${t('today')} — ${fmtDate(today())}${S.sel==='all'?` · <span class="${clsH(tdAll.net)}">${amtH(tdAll.net,true)}</span>`:''}</h3>${todayCards}</div>
  ${n ? `
  <div class="card"><h3>${t('overall')}</h3>
    <div class="big ${clsH(net,true)}">${amtH(net,true,true)}</div><div class="small">${t('net_after', n)}</div>
    <div class="grid" style="margin-top:12px">
      ${stat(t('win_rate'), wins.length+loss.length ? pct(wins.length/(wins.length+loss.length)) : '–')}
      ${stat(t('breakeven'), n-wins.length-loss.length)}
      ${stat(t('pf'), gl ? (gw/Math.abs(gl)).toFixed(2) : '–')}
      ${stat(t('avg_win'), wins.length?usd(gw/wins.length):'–', 'pos')}
      ${stat(t('avg_loss'), loss.length?usd(gl/loss.length):'–', 'neg')}
      ${stat(t('expectancy'), wins.length+loss.length ? usd(net/n) : '–', wins.length+loss.length ? cls(net) : '')}
      ${Rs.length ? stat(t('avg_r'), (Rs.reduce((a,b)=>a+b,0)/Rs.length).toFixed(2)+'R') : ''}
      ${stat(t('big_win'), wins.length ? usd(Math.max(...wins.map(x=>x.net))) : '–', 'pos')}
      ${stat(t('big_loss'), loss.length ? usd(Math.min(...loss.map(x=>x.net))) : '–', 'neg')}
    </div>
  </div>
  <div class="card"><h3>${t('equity')}</h3><canvas id="eq"></canvas></div>
  <div class="card"><h3>${t('discipline')}</h3>
    <div class="row"><span>${t('rules_followed')}</span><b>${rulesKnown.length?pct(rulesYes.length/rulesKnown.length):'–'}</b></div>
    <div class="row"><span>${t('pnl_rules_yes')}</span><b class="${clsH(pnlYes)}">${amtH(pnlYes)}</b></div>
    <div class="row"><span>${t('pnl_rules_no')}</span><b class="${clsH(pnlNo)}">${amtH(pnlNo)}</b></div>
  </div>
  ${S.sel==='all' ? groupTable(t('by_acc'), group(c.map(x=>({...x, accName: acc(x.acc).name})),'accName')) : ''}
  ${groupTable(t('by_setup'), group(c,'setup'))}
  ${groupTable(t('by_session'), group(c,'session'))}
  ${groupTable(t('by_mistake'), group(c.filter(x=>x.mistake && x.mistake!=='None'),'mistake'), false)}
  ${mrows.length?`<div class="card"><h3>${t('monthly')}</h3>${mrows.map(([k,v])=>{const [y,m]=k.split('-');return `<div class="row"><span>${new Date(y,m-1,1).toLocaleDateString(t('locale'),{month:'long',year:'numeric'})}</span><b class="${clsH(v,true)}">${amtH(v,true,true)}</b></div>`}).join('')}</div>`:''}
  ` : `<div class="card empty">${t('empty_home')}</div>`}`;
  if(n) drawEq(c);
},
trades(){
  if(!VT().length){ $('#view').innerHTML = `<div class="empty">${t('empty_trades')}</div>`; return; }
  const sorted = [...VT()].sort((a,b)=> (b.date+(b.entryTime||'')).localeCompare(a.date+(a.entryTime||'')));
  let html = '', last = '';
  sorted.forEach(x => {
    if(x.date !== last){ last = x.date; const d = dayStats(x.date); html += `<div class="dayh"><span>${fmtDate(x.date)}</span><b class="${cls(d.net)}">${usd(d.net,true)}</b></div>`; }
    const c = calc(x);
    html += `<div class="trade" data-id="${x.id}"><div style="flex:1;min-width:0"><div style="display:flex;gap:6px;align-items:center"><span class="tag ${x.dir}">${x.dir}</span>${c.open?`<span class="tag OPEN">${t('open')}</span>`:''}${beTag(c)}<b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.setup||'—')}</b></div>
      <div class="small" style="margin-top:4px">${S.sel==='all'?'<span class="gold">'+esc(acc(x.acc).name)+'</span> · ':''}${esc(x.session||'')} · ${esc(x.lots)} ${t('lot')}${tradeLine(x, c)}${x.rules==='NO'?` · <span class="neg">${t('rules_broken')}</span>`:''}</div></div>
      <div style="text-align:right"><div class="${cls(c.net)}" style="font-weight:700">${c.open?'–':usd(c.net,true)}</div><div class="small">${c.R!=null?c.R.toFixed(2)+'R':''} ${c.pips!=null?'· '+c.pips.toFixed(0)+'p':''}</div></div></div>`;
  });
  $('#view').innerHTML = html;
  document.querySelectorAll('.trade').forEach(e => e.onclick = () => tradeForm(S.trades.find(x=>x.id===e.dataset.id)));
},
calc(){
  // Do tabs: Position size (kitne lot) aur Profit (kitna fayda/nuksaan). Pasand S.calcPref me yaad rehti hai.
  const P = S.calcPref = {tab: 'size', risk: 'amt', sl: 'pips', pm: 'pips', dir: 'BUY', more: false, ...(S.calcPref || {})};
  if(!['pips','usd'].includes(P.sl)) P.sl = 'pips';
  P.risk = 'amt'; // Calculator me account nahi hai, isliye risk hamesha $ me (balance % nahi)
  // 1 lot = kitne oz: sab accounts me ek jaisa ho to wahi, warna upar chuna hua account, warna 100
  const CS = S.accounts.every(a => a.contract === S.accounts[0].contract) ? S.accounts[0].contract : S.sel !== 'all' ? acc(S.sel).contract : ACC_DEF.contract;
  const unit = m => m === 'pips' ? 'pips' : 'USD';
  const fld = (id, val, suf, ph, info) => `<div class="fld"><input id="${id}" inputmode="decimal" autocomplete="off" placeholder="${ph}" value="${esc(val)}"><span class="suf">${suf}</span>${info ? `<button type="button" class="ib" data-info="${info}" aria-label="Info">i</button>` : ''}</div>` +
    (info ? `<div class="infobox" id="${info}" hidden>${t('pip_info', pipUsd(), PPD(), CS, usd(0.01 * CS), t('nav_more') + ' → ' + t('accounts'))}</div>` : '');
  const sizeForm = () => `
    <div class="clab">${t('risk_amount')}</div>
    ${fld('cR', CV.risk, 'USD', t('enter_value'))}
    <div class="lrow"><div class="clab">${t('stop_loss')}</div>${ptog('cSM', [['pips', t('m_pips')], ['usd','USD']], P.sl)}</div>
    ${fld('cSL', CV.sl, unit(P.sl), t('enter_distance'), 'inf1')}
    <button type="button" class="more" id="cMore">${P.more ? '−' : '+'} ${t('entry_target')}</button>
    <div ${P.more ? '' : 'hidden'}>
      <div class="lrow"><div class="clab">${t('direction')}</div>${ptog('cDir', [['BUY', t('buy')], ['SELL', t('sell')]], P.dir)}</div>
      <div class="clab">${t('entry')}</div>${fld('cE', CV.e, 'USD', '4150.00')}
      <div class="clab">${t('target')}</div>${fld('cTP', CV.tp, unit(P.sl), t('enter_distance'))}
    </div>`;
  const profitForm = () => `
    <div class="clab">${t('lot_size')}</div>${fld('pL', CV.lots, t('lots_u'), t('enter_value'))}
    <div class="lrow"><div class="clab">${t('price_move')}</div>${ptog('pM', [['pips', t('m_pips')], ['usd','USD'], ['price', t('m_price')]], P.pm)}</div>
    ${P.pm === 'price'
      ? `<div class="lrow" style="margin-top:4px"><div class="clab">${t('direction')}</div>${ptog('pDir', [['BUY', t('buy')], ['SELL', t('sell')]], P.dir)}</div>
         <div class="clab">${t('open_price')}</div>${fld('pO', CV.open, 'USD', '4150.00')}
         <div class="clab">${t('close_price')}</div>${fld('pC', CV.close, 'USD', '4160.00')}`
      : fld('pD', CV.pd, unit(P.pm), t('enter_distance'), 'inf2')}`;
  $('#view').innerHTML = `
    <div class="ctabs">${[['size', t('tab_size')], ['profit', t('tab_profit')]].map(([k, l]) => `<button type="button" data-tab="${k}" class="${P.tab === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div id="cForm"></div>
    <div id="cRes"></div>
    <div class="cbar"><button type="button" class="cbtn" id="cCalc">${t('calculate')}</button><button type="button" class="rbtn" id="cReset">${t('reset')}</button></div>`;

  const v = id => { const e = $('#' + id); return e ? num(e.value) : null; };
  const saveInputs = () => [['cR','risk'], ['cSL','sl'], ['cE','e'], ['cTP','tp'], ['pL','lots'], ['pD','pd'], ['pO','open'], ['pC','close']].forEach(([id, k]) => { const e = $('#' + id); if(e) CV[k] = e.value; });
  const sizeData = () => {
    const rv = v('cR'), slv = v('cSL'), tv = v('cTP'), f = P.sl === 'pips' ? 1 / PPD() : 1;
    return {r: rv > 0 ? rv : null, dist: slv > 0 ? slv * f : null,
            tpd: P.more && tv > 0 ? tv * f : null, e: P.more ? v('cE') : null};
  };
  const profitData = () => {
    const lots = v('pL'); if(!(lots > 0)) return null;
    if(P.pm === 'price'){ const o = v('pO'), c = v('pC'); return (o == null || c == null) ? null : {lots, mv: (c - o) * (P.dir === 'SELL' ? -1 : 1), signed: true}; }
    const d = v('pD'); return d > 0 ? {lots, mv: P.pm === 'pips' ? d / PPD() : d, signed: false} : null;
  };
  const ready = () => { if(P.tab === 'size'){ const d = sizeData(); return d.r != null && d.dist != null; } return profitData() != null; };
  const showRes = () => {
    const box = $('#cRes'), cs = CS, minRR = S.settings.minRR;
    if(!CV.shown[P.tab] || !ready()){ box.innerHTML = ''; return; }
    if(P.tab === 'size'){
      const d = sizeData(), lots = Math.floor(d.r / (d.dist * cs) * 100 + 1e-9) / 100, act = lots * d.dist * cs;
      const rr = d.tpd != null ? d.tpd / d.dist : null;
      let h = `<div class="res"><div class="k">${t('tab_size')}</div><div class="bigv ${lots > 0 ? 'acc' : 'neg'}">${lots.toFixed(2)}<small>${t('lots_u')}</small></div>
        <div class="small">${t('oz_eq', r2(lots * cs))}</div>
        ${lots <= 0 ? `<div class="alert bad" style="margin:10px 0 0">${t('sl_too_big')}</div>` : ''}
        <div class="row" style="margin-top:8px"><span>${t('risk')}</span><b class="neg">${usd(act)}</b></div>
        <div class="row"><span>${t('stop_loss')}</span><b>${t('move_fmt', r2(d.dist * PPD()), '$' + d.dist.toFixed(2))}</b></div>
        <div class="row"><span>${t('per_001')}</span><b>${usd(0.01 * d.dist * cs)}</b></div>`;
      if(rr != null) h += `<div class="row"><span>R:R</span><b class="${rr < minRR ? 'neg' : ''}">1:${rr.toFixed(2)}</b></div><div class="row"><span>${t('profit_tp')}</span><b class="pos">${usd(lots * d.tpd * cs)}</b></div>`;
      if(d.e != null) h += `<div class="row"><span>${t('place_sl')} (${P.dir})</span><b class="neg">${(P.dir === 'SELL' ? d.e + d.dist : d.e - d.dist).toFixed(2)}</b></div>` +
        (d.tpd != null ? `<div class="row"><span>${t('place_tp')}</span><b class="pos">${(P.dir === 'SELL' ? d.e - d.tpd : d.e + d.tpd).toFixed(2)}</b></div>` : '');
      h += '</div>';
      if(rr != null && rr < minRR) h += `<div class="alert bad" style="margin-top:10px">${t('rr_low', minRR)}</div>`;
      box.innerHTML = h;
    } else {
      const d = profitData(), pl = d.mv * d.lots * cs, mv = Math.abs(d.mv);
      box.innerHTML = `<div class="res"><div class="k">${d.signed ? t('pl_result') : t('pl_move')}</div>
        <div class="bigv ${d.signed ? cls(pl) : 'acc'}">${d.signed ? usd(pl, true) : '±' + usd(pl)}</div>
        <div class="row" style="margin-top:8px"><span>${t('price_move')}</span><b>${t('move_fmt', r2(mv * PPD()), '$' + mv.toFixed(2))}</b></div>
        <div class="row"><span>${t('per_001_pl')}</span><b>${usd(mv * 0.01 * cs)}</b></div></div>`;
    }
  };
  const refresh = () => { saveInputs(); $('#cCalc').classList.toggle('ready', ready()); showRes(); };
  const renderForm = () => {
    $('#cForm').innerHTML = P.tab === 'size' ? sizeForm() : profitForm();
    document.querySelectorAll('#cForm input').forEach(i => i.oninput = refresh);
    document.querySelectorAll('[data-info]').forEach(b => b.onclick = () => { const x = $('#' + b.dataset.info); x.hidden = !x.hidden; });
    const sw = (id, fn) => bindTog(id, m => { saveInputs(); fn(m); save(); renderForm(); });
    if(P.tab === 'size'){
      sw('cSM', m => { ['sl','tp'].forEach(k => { const x = num(CV[k]); if(x > 0) CV[k] = r2(m === 'usd' ? x / PPD() : x * PPD()); }); P.sl = m; });
      bindTog('cDir', d => { P.dir = d; save(); refresh(); });
      $('#cMore').onclick = () => { saveInputs(); P.more = !P.more; save(); renderForm(); };
    } else {
      sw('pM', m => {
        if(P.pm !== 'price' && m !== 'price'){ const x = num(CV.pd); if(x > 0) CV.pd = r2(m === 'usd' ? x / PPD() : x * PPD()); }
        else if(P.pm === 'price'){ const o = num(CV.open), c = num(CV.close); if(o != null && c != null && o !== c) CV.pd = r2(Math.abs(c - o) * (m === 'pips' ? PPD() : 1)); }
        P.pm = m; });
      bindTog('pDir', d => { P.dir = d; save(); refresh(); });
    }
    refresh();
  };
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { if(P.tab === b.dataset.tab) return; saveInputs(); P.tab = b.dataset.tab; save(); VIEWS.calc(); });
  $('#cCalc').onclick = () => { if(!ready()) return toast(t('calc_fill')); CV.shown[P.tab] = true; showRes(); $('#cRes').scrollIntoView({behavior: 'smooth', block: 'start'}); };
  $('#cReset').onclick = () => { (P.tab === 'size' ? ['risk','sl','e','tp'] : ['lots','pd','open','close']).forEach(k => CV[k] = ''); CV.shown[P.tab] = false; renderForm(); };
  renderForm();
},
review(){
  const days = [...S.days].sort((a,b)=>b.date.localeCompare(a.date));
  $('#view').innerHTML = `<button class="btn" id="newDay">${t('review_new')}</button><div style="height:12px"></div>` +
    (days.length ? days.map(d => { const st = dayStats(d.date); st.net = dayNet(d.date); return `<div class="trade" data-d="${d.date}"><div style="flex:1;min-width:0"><b>${fmtDate(d.date)}</b>${d.mood ? ` <span class="mood-e">${moodEmoji(d.mood)}</span>` : ''}<div class="small" style="margin-top:3px">${dayTrend(d)} ${d.lesson?'· '+esc(d.lesson):''}</div></div><div style="text-align:right"><b class="${cls(st.net)}">${usd(st.net,true)}</b><div class="small">${st.n} ${t('th_trades')}</div></div></div>`; }).join('')
      : `<div class="empty">${t('review_empty')}</div>`);
  $('#newDay').onclick = () => dayForm(S.days.find(d=>d.date===today()) || {date: today()});
  document.querySelectorAll('[data-d]').forEach(e => e.onclick = () => dayForm(S.days.find(d=>d.date===e.dataset.d)));
},
history(){
  const H = S.hist || {}, ts = VT(), dates = [...new Set([...Object.keys(H), ...ts.map(x => x.date), ...S.days.map(d => d.date)])].filter(Boolean).sort().reverse();
  const months = [...new Set(dates.map(d => d.slice(0, 7)))]; if(HM && !months.includes(HM)) HM = '';
  const list = dates.filter(d => !HM || d.startsWith(HM)), mName = m => new Date(+m.slice(0, 4), +m.slice(5) - 1, 1).toLocaleDateString(t('locale'), {month: 'long', year: 'numeric'});
  const inList = ts.filter(x => !HM || (x.date || '').startsWith(HM)), net = list.reduce((a, d) => a + dayNet(d), 0);
  const line = (k, v) => v ? `<div class="hline"><span>${k}</span>${esc(v)}</div>` : '';
  const dayCard = d => {
    const h = H[d] || {}, tr = ts.filter(x => x.date === d).sort((a, b) => (a.entryTime || '').localeCompare(b.entryTime || '')), r = S.days.find(x => x.date === d), st = {net: dayNet(d)}, ap = selAccs().filter(a => pnlOf(d, a.id) != null), open = HO.has(d);
    const T = h.tf ? trendCalc(h.tf) : null, pn = h.pre ? h.pre.filter(x => x[1]).length : 0, icon = {bull: '📈', bear: '📉', mixed: '⚖️'};
    const chips = [h.pre ? `☑ ${pn}/${h.pre.length}` : '', T && T.dir ? `${icon[T.dir]} ${t('tf_res_' + T.dir)}` : '', tr.length ? `${tr.length} ${t('th_trades')}` : '', r ? `📝${moodEmoji(r.mood)}` : ''].filter(Boolean);
    const body = !open ? '' : `<div class="hbody">
      <h4>${t('check_pre')}</h4>${h.pre ? h.pre.map(x => `<div class="hck ${x[1] ? '' : 'mut'}">${x[1] ? '✅' : '⬜'} ${esc(x[0])}</div>`).join('') : `<div class="small">${t('h_none')}</div>`}
      <h4>${t('h_trend')}</h4>${T && T.dir ? `<div class="hchips">${TFS.map(([k]) => h.tf[k] ? `<span class="${h.tf[k] === 'bull' ? 'pos' : 'neg'}">${TF_SHORT[k]} ${h.tf[k] === 'bull' ? '▲' : '▼'}</span>` : `<span>${TF_SHORT[k]} –</span>`).join('')}</div><div class="small" style="margin-top:6px"><b>${t('tf_res_' + T.dir)}</b> · ${t('tf_strength', Math.round(T.bull / (T.bull + T.bear) * 100), 100 - Math.round(T.bull / (T.bull + T.bear) * 100))}</div>` : `<div class="small">${t('h_none')}</div>`}
      <h4>${t('nav_trades')}</h4>${tr.length ? tr.map(x => { const c = calc(x); return `<div class="htr" data-ht="${esc(x.id)}"><div style="flex:1;min-width:0"><span class="tag ${x.dir}">${x.dir}</span> ${beTag(c)} <b>${esc(x.setup || '—')}</b><div class="small">${esc(acc(x.acc).name)} · ${esc(x.lots)} ${t('lot')}${tradeLine(x, c)}${x.chk ? ' · ☑ ' + esc(x.chk) : ''}</div>${x.notes ? `<div class="small">${esc(x.notes)}</div>` : ''}</div><b class="${cls(c.net)}">${c.open ? t('open') : usd(c.net, true)}</b></div>`; }).join('') : `<div class="small">${t('h_none')}</div>`}
      ${ap.length ? `<h4>${t('pnl_title')}</h4>${ap.map(a => `<div class="row"><span>${esc(a.name)}</span><b class="${cls(pnlOf(d, a.id))}">${usd(pnlOf(d, a.id), true)}</b></div>`).join('')}` : ''}
      <h4>${t('review_title')}</h4>${r ? line(t('mood_l'), r.mood ? moodEmoji(r.mood) + ' ' + t('mood_' + moodKey(r.mood)) : '') + line(t('bias'), r.bias) + line(t('key_levels'), r.levels) + line(t('plan'), r.plan) + line(t('good'), r.good) + line(t('bad'), r.bad) + line(t('lesson'), r.lesson) + line(t('focus'), r.focus) : `<div class="small">${t('h_none')}</div>`}
      <button type="button" class="tfclear" style="margin-top:10px" data-hr="${d}">✏️ ${r ? t('h_edit') : t('h_write')}</button></div>`;
    return `<div class="card hday"><button type="button" class="ckhead" style="padding:0" data-hd="${d}"><span><b>${fmtDate(d)}</b><span class="hsum">${chips.join(' · ')}</span></span><span><b class="${cls(st.net)}">${tr.length || ap.length ? usd(st.net, true) : ''}</b> ${open ? '▴' : '▾'}</span></button>${body}</div>`;
  };
  $('#view').innerHTML = `<div class="card"><h3>📚 ${t('h_title')}</h3><div class="small" style="margin:-4px 0 10px">${t('h_note')}</div>
    <select id="hM"><option value="">${t('h_all')}</option>${months.map(m => `<option value="${m}" ${m === HM ? 'selected' : ''}>${mName(m)}</option>`).join('')}</select>
    <div class="preview" style="margin-top:10px">${stat(t('h_days'), list.length)}${stat(t('nav_trades'), inList.length)}${stat(t('net_pnl'), usd(net, true), cls(net))}</div></div>
    ${list.length ? list.map(dayCard).join('') : `<div class="empty">${t('h_empty')}</div>`}
    <div class="card"><div class="small">${t('h_backup')}</div><button class="btn" id="hBk">${t('bk_json')}</button></div>`;
  $('#hM').onchange = e => { HM = e.target.value; VIEWS.history(); };
  $('#hBk').onclick = backupJson;
  document.querySelectorAll('[data-hd]').forEach(b => b.onclick = () => { const d = b.dataset.hd; HO.has(d) ? HO.delete(d) : HO.add(d); VIEWS.history(); });
  document.querySelectorAll('[data-ht]').forEach(b => b.onclick = () => tradeForm(S.trades.find(x => String(x.id) === b.dataset.ht)));
  document.querySelectorAll('[data-hr]').forEach(b => b.onclick = () => dayForm(S.days.find(x => x.date === b.dataset.hr) || {date: b.dataset.hr}));
},
more(){
  $('#view').innerHTML = `<div class="card"><h3>Language / भाषा</h3>${langSeg()}</div>` +
  `<div class="card"><h3>${t('golden')}</h3>${S.lists.rules.map(r=>`<div class="row" style="justify-content:flex-start">⚡ ${esc(r)}</div>`).join('')}</div>
  <div class="card"><h3>${t('accounts')}</h3>
    ${S.accounts.map((a,i)=>`<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px" data-acc="${a.id}">
      <label style="margin-top:0">${t('acc_name', i+1)}</label><input data-k="name" value="${esc(a.name)}">
      <div class="f2"><div><label>${t('bal_usd')}</label><input data-k="balance" inputmode="decimal" value="${a.balance}"></div><div><label>${t('risk_pct')}</label><input data-k="riskPct" inputmode="decimal" value="${a.riskPct}"></div></div>
      <div class="f3"><div><label>${t('daily_pct')}</label><input data-k="dailyLossPct" inputmode="decimal" value="${a.dailyLossPct}"></div><div><label>${t('max_trades')}</label><input data-k="maxTrades" inputmode="numeric" value="${a.maxTrades}"></div><div><label>${t('oz_lot')}</label><input data-k="contract" inputmode="decimal" value="${a.contract}"></div></div>
      ${S.accounts.length>1?`<button class="btn danger" style="padding:9px;font-size:14px;margin-top:10px" data-delacc="${a.id}">${t('remove_acc')}</button>`:''}</div>`).join('')}
    <button class="btn ghost" id="addAcc">${t('add_acc')}</button>
    <label>${t('min_rr')}</label><input id="sQ" inputmode="decimal" value="${S.settings.minRR}">
    <label>${t('be_limit')}</label><input id="sBE" inputmode="decimal" value="${BEU()}">
    <label>${t('pips_usd')}</label><input id="sPP" inputmode="decimal" value="${PPD()}">
    <div class="small" id="sPPn" style="margin-top:6px">${t('pips_usd_note', PPD(), pipUsd())}</div>
    <div class="small" style="margin-top:8px">${t('oz_note')}</div>
    <button class="btn" id="saveSet">${t('save_acc')}</button></div>
  <div class="card"><h3>${t('customise')}</h3>
    ${LIST_EDIT.map(k=>`<label>${t('l_'+k)}</label><textarea data-l="${k}" rows="4">${esc(S.lists[k].join('\n'))}</textarea>`).join('')}
    <button class="btn" id="saveLists">${t('save_cust')}</button>
    <button class="btn ghost" id="resetLists">${t('reset_lists')}</button></div>
  <div class="card"><h3>${t('backup')}</h3>
    <div class="small">${t('backup_note')}</div>
    <button class="btn" id="bkJson">${t('bk_json')}</button>
    <button class="btn ghost" id="bkCsv">${t('bk_csv')}</button>
    <button class="btn ghost" id="bkImp">${t('bk_restore')}</button><input type="file" id="bkFile" accept=".json,application/json" hidden>
    <button class="btn danger" id="wipe">${t('wipe')}</button></div>
  <div class="small" style="text-align:center;margin:10px 0">${t('footer')}</div>`;
  bindLang();
  $('#saveSet').onclick = () => {
    const out = []; let bad = false;
    document.querySelectorAll('[data-acc]').forEach(box => { const o = {id: box.dataset.acc, commMode: acc(box.dataset.acc).commMode || 'in'}; box.querySelectorAll('[data-k]').forEach(inp => { const k = inp.dataset.k; if(k==='name') o.name = inp.value.trim() || 'Account'; else { const v = num(inp.value); if(v==null || v<0 || (v===0 && k!=='balance')) bad = true; o[k] = v; } }); out.push(o); });
    const rr = num($('#sQ').value), pp = num($('#sPP').value), be = num($('#sBE').value); if(bad || be == null || be < 0 || !rr || rr<=0 || !(pp > 0)) return toast(t('t_bad_num'));
    S.accounts = out; S.settings.minRR = rr; S.settings.beUsd = be; S.settings.pipsPerUsd = pp; save(); renderSwitch(); $('#sPPn').textContent = t('pips_usd_note', PPD(), pipUsd()); toast(t('t_acc_saved'));
  };
  $('#addAcc').onclick = () => { const id = 'a' + uid(); S.accounts.push({id, name: 'Account ' + (S.accounts.length+1), ...ACC_DEF}); save(); renderSwitch(); VIEWS.more(); };
  document.querySelectorAll('[data-delacc]').forEach(b => b.onclick = () => { const id = b.dataset.delacc, n = S.trades.filter(x=>x.acc===id).length;
    if(n) return toast(t('t_acc_has', n));
    if(confirm(t('c_remove_acc'))){ S.accounts = S.accounts.filter(a=>a.id!==id); if(S.sel===id) S.sel='all'; save(); renderSwitch(); VIEWS.more(); } });
  $('#saveLists').onclick = () => { document.querySelectorAll('[data-l]').forEach(x => { const v = x.value.split('\n').map(y=>y.trim()).filter(Boolean); if(v.length) S.lists[x.dataset.l] = v; }); save(); toast(t('t_cust_saved')); VIEWS.more(); };
  $('#resetLists').onclick = () => { if(confirm(t('c_reset'))){ S.lists = {...structuredClone(DEF.lists), ...structuredClone(DEF_TEXT_LISTS[L_()])}; save(); toast(t('t_reset')); VIEWS.more(); } };
  $('#bkJson').onclick = backupJson;
  $('#bkCsv').onclick = exportCsv;
  $('#bkImp').onclick = () => $('#bkFile').click();
  $('#bkFile').onchange = e => { const f = e.target.files[0]; if(!f) return; const r = new FileReader(); r.onload = () => { try{ const d = JSON.parse(r.result); if(!Array.isArray(d.trades)) throw 0; if(!confirm(t('c_restore', d.trades.length))) return; const lang = S.lang; localStorage.setItem(KEY, JSON.stringify(d)); S = load(); if(!S.lang) S.lang = lang; save(); applyStatic(); renderSwitch(); toast(t('t_restored')); go('home'); }catch(x){ toast(t('t_bad_file')); } }; r.readAsText(f); };
  $('#wipe').onclick = () => { if(confirm(t('c_wipe')) && confirm(t('c_wipe2'))){ const lang = S.lang; localStorage.removeItem(KEY); S = load(); S.lang = lang; S.lists = {...S.lists, ...structuredClone(DEF_TEXT_LISTS[L_()])}; save(); renderSwitch(); toast(t('t_wiped')); go('home'); } };
}
};

/* ---------- language picker ---------- */
function langSeg(){ return `<div class="seg" id="langSeg"><button type="button" data-l="en" class="${L_()==='en'?'on':''}">English</button><button type="button" data-l="hi" class="${L_()==='hi'?'on':''}">हिंदी</button></div>`; }
function bindLang(after){ document.querySelectorAll('#langSeg button').forEach(b => b.onclick = () => { setLang(b.dataset.l); after && after(); }); }
function firstRunLang(){
  openSheet(`<div style="text-align:center;padding:10px 0 4px"><img src="logo-96.png" alt="" style="width:72px;height:72px;border-radius:50%"><h2 style="margin:12px 0 4px">Intraday Intelligence</h2><div class="small">Choose your language / अपनी भाषा चुनें</div></div>
    <button class="btn" data-fl="en">English</button><button class="btn ghost" data-fl="hi">हिंदी</button>`);
  document.querySelectorAll('[data-fl]').forEach(b => b.onclick = () => { setLang(b.dataset.fl); closeSheet(); });
}

/* ---------- forms ---------- */
function opts(list, val, blank=true){ return (blank?'<option value="">—</option>':'') + list.map(x=>`<option ${x===val?'selected':''}>${esc(x)}</option>`).join('') + (val && !list.includes(val) ? `<option selected>${esc(val)}</option>` : ''); }
// Daily review khula ho to uska auto-save (band karte hi / app chhupte hi)
let DAYF = null;
const flushDay = () => { if(DAYF) DAYF(); };
document.addEventListener('visibilitychange', () => { if(document.hidden) flushDay(); });
window.addEventListener('pagehide', flushDay);
function openSheet(html){ flushDay(); DAYF = null; $('#sheetBox').innerHTML = html; $('#sheet').classList.add('show'); $('#sheetBox').scrollTop = 0; }
function closeSheet(){ const day = DAYF; if(day && day() === false) toast(t('t_bad_num')); DAYF = null; $('#sheet').classList.remove('show'); if(day){ VIEWS[cur](); } }
$('#sheet').onclick = e => { if(e.target.id === 'sheet' && S.lang) closeSheet(); };
function seg(id, vals, val, label = v => v){ return `<div class="seg" id="${id}">${vals.map(v=>`<button type="button" class="${v} ${v===val?'on':''}" data-v="${v}">${label(v)}</button>`).join('')}</div>`; }
function segVal(id){ const b = document.querySelector(`#${id} button.on`); return b ? b.dataset.v : ''; }
function bindSeg(id, cb){ document.querySelectorAll(`#${id} button`).forEach(b => b.onclick = () => { document.querySelectorAll(`#${id} button`).forEach(x=>x.classList.remove('on')); b.classList.add('on'); cb && cb(); }); }

function tradeForm(tr){
  const isNew = !tr; tr = tr || {acc: defAcc(), date: today(), dir: 'BUY', lots: '', comm: '', rules: '', entryTime: new Date().toTimeString().slice(0,5)};
  const SL = S.lists.setups.includes('Other') ? S.lists.setups : [...S.lists.setups, 'Other'];
  // Purani (price ya brokerage wali) trade kholne par uska Final PnL hi rakam me dikhao
  const c0 = calc(tr), pl0 = isNew || c0.net == null ? null : money(c0.net);
  const pmSide = pl0 == null || pl0 === 0 ? '' : pl0 < 0 ? 'LOSS' : 'PROFIT', plSide = tr.be ? 'BE' : pmSide;
  const plLab = v => v === 'BE' ? t('breakeven') : v === 'LOSS' ? '− ' + t('pnl_loss') : '+ ' + t('pnl_profit');
  const isCustom = !!tr.setup && !SL.includes(tr.setup);
  const customSetups = [...new Set(S.trades.map(x => x.setup).filter(x => x && !SL.includes(x)))];
  openSheet(`<div class="top"><h2>${isNew?t('trade_new'):t('trade_edit')}</h2><button class="x" onclick="closeSheet()">✕</button></div>
    <label>${t('account')}</label><select id="tA">${S.accounts.map(a=>`<option value="${a.id}" ${a.id===tr.acc?'selected':''}>${esc(a.name)}</option>`).join('')}</select>
    <div class="f2"><div><label>${t('date')}</label><input type="date" id="tD" value="${tr.date}"></div><div><label>${t('session')}</label><select id="tSe">${opts(S.lists.sessions, tr.session)}</select></div></div>
    <label>${t('setup')}</label><select id="tSt">${opts(SL, isCustom ? 'Other' : tr.setup)}</select>
    <div id="tStOw" ${isCustom || tr.setup === 'Other' ? '' : 'hidden'}><input id="tStO" list="tStL" autocomplete="off" style="margin-top:8px" placeholder="${t('setup_other_ph')}" aria-label="${t('setup_other_ph')}" value="${isCustom ? esc(tr.setup) : ''}"><datalist id="tStL">${customSetups.map(x => `<option value="${esc(x)}">`).join('')}</datalist></div>
    <label>${t('direction')}</label>${seg('tDir',['BUY','SELL'],tr.dir)}
    <div class="f3"><div><label>${t('lots')}</label><input id="tL" inputmode="decimal" value="${tr.lots??''}" placeholder="0.01"></div><div><label>${t('entry_time')}</label><input type="time" id="tEt" value="${tr.entryTime||''}"></div><div><label>${t('exit_time')}</label><input type="time" id="tXt" value="${tr.exitTime||''}"></div></div>
    <label>${t('pl_which')}</label>${seg('tPL',['PROFIT','LOSS','BE'],plSide,plLab)}
    <div id="tBEw" ${tr.be ? '' : 'hidden'}><div class="small" style="margin:8px 0 6px">${t('be_note', usd(BEU()))}</div>${seg('tBS',['PROFIT','LOSS'],pmSide,plLab)}</div>
    <label>${t('amount')} $ <span class="small">${t('blank_open')}</span></label><input id="tX" inputmode="decimal" placeholder="0.00" value="${pl0 == null || (tr.be && pl0 === 0) ? '' : Math.abs(pl0)}">
    <div class="preview" id="tPrev"></div>
    <label>${t('rules_q')}</label>${seg('tRu',['YES','NO'],tr.rules,yn)}
    <div class="f2"><div><label>${t('emotion')}</label><select id="tEm">${opts(S.lists.emotions, tr.emotion)}</select></div><div><label>${t('mistake')}</label><select id="tMi">${opts(S.lists.mistakes, tr.mistake)}</select></div></div>
    <label>${t('notes')}</label><textarea id="tN">${esc(tr.notes||'')}</textarea>
    <button class="btn" id="tSave">${t('save')}</button>
    ${isNew?'':`<button class="btn danger" id="tDel">${t('del_trade')}</button>`}`);
  const setupVal = () => { const v = $('#tSt').value; if(v !== 'Other') return v; const w = $('#tStO').value.trim(); return SL.find(x => x.toLowerCase() === w.toLowerCase()) || w || 'Other'; };
  // Rakam: '' = khuli trade, NaN = galat number ya Profit/Loss nahi chuna
  const isBE = () => segVal('tPL') === 'BE', side = () => segVal(isBE() ? 'tBS' : 'tPL');
  const plVal = () => { const s = $('#tX').value.trim(); if(!s) return isBE() ? 0 : ''; const v = num(s), d = side(); return v == null || v < 0 || (v > 0 && !d) ? NaN : v * (d === 'LOSS' ? -1 : 1) || 0; };
  const read = () => ({...tr, id: tr.id || uid(), acc: $('#tA').value, date: $('#tD').value, session: $('#tSe').value, setup: setupVal(), dir: segVal('tDir') || 'BUY',
    lots: $('#tL').value.trim(), entryTime: $('#tEt').value, exitTime: $('#tXt').value,
    pl: plVal(), be: isBE() || undefined, comm: '', rules: segVal('tRu'), emotion: $('#tEm').value, mistake: $('#tMi').value, notes: $('#tN').value});
  const prev = () => { const n = read(), c = calc(n), s = $('#tX').value.trim(), badAmt = s && (num(s) == null || num(s) < 0), beBig = isBE() && num(s) >= BEU() && num(s) > 0;
    $('#tBEw').hidden = !isBE();
    $('#tPrev').innerHTML = stat(t('final_pnl'), c.net == null ? '–' : usd(c.net, true), cls(c.net)) +
      (badAmt ? `<div class="small neg" style="grid-column:1/-1">${t('t_bad_num')}</div>` : beBig ? `<div class="small neg" style="grid-column:1/-1">${t('t_be_big', usd(BEU()))}</div>` : num(s) > 0 && !side() ? `<div class="small neg" style="grid-column:1/-1">${t('t_need_pl')}</div>` : c.net != null ? `<div class="small" style="grid-column:1/-1">${t('result_l')}: <b class="${c.result === 'BE' ? 'gold' : cls(c.net)}">${c.result === 'BE' ? t('breakeven') : c.net > 0 ? t('pnl_profit') : t('pnl_loss')}</b></div>` : ''); };
  bindSeg('tPL', prev); bindSeg('tBS', prev); bindSeg('tDir'); bindSeg('tRu');
  $('#tSt').onchange = () => { const o = $('#tSt').value === 'Other'; $('#tStOw').hidden = !o; if(o) $('#tStO').focus(); };
  $('#tX').oninput = e => { if(/^\s*[-−]/.test(e.target.value)){ e.target.value = e.target.value.replace(/^\s*[-−]/, ''); document.querySelector((isBE() ? '#tBS' : '#tPL') + ' [data-v=LOSS]').click(); } prev(); }; prev();
  $('#tSave').onclick = () => {
    const n = read();
    if(!n.date || !(num(n.lots) > 0)) return toast(t('t_need'));
    if(Number.isNaN(n.pl)) return toast(t(num($('#tX').value) > 0 ? 't_need_pl' : 't_bad_num'));
    if(n.be && n.pl && Math.abs(n.pl) >= BEU()) return toast(t('t_be_big', usd(BEU())));
    n.lots = normNum(n.lots);
    const i = S.trades.findIndex(x=>x.id===n.id); if(i>=0) S.trades[i] = n; else S.trades.push(n);
    if(isNew){ const k = groupState(1); n.chk = k.n + '/' + k.total; }
    if(isNew) S.checks.done = todayChecks().done.filter(id => !id.startsWith('1-'));
    save(); closeSheet(); toast(t('t_trade_saved')); VIEWS[cur](); updateFab();
  };
  if(!isNew) $('#tDel').onclick = () => { if(confirm(t('c_del_trade'))){ S.trades = S.trades.filter(x=>x.id!==tr.id); save(); closeSheet(); toast(t('t_deleted')); VIEWS[cur](); } };
}

// Review ki chhoti trend line: tick kiya trend, warna purana likha bias
const dayTrend = d => { const T = trendCalc(tfOf(d.date)); return T.dir ? `${{bull: '📈', bear: '📉', mixed: '⚖️'}[T.dir]} ${t('tf_res_' + T.dir)}` : esc(d.bias || ''); };
function dayForm(d){
  const saved = S.days.find(x => x.date === d.date); let key = d.date, oldP = (saved && saved.pnl) || {};
  openSheet(`<div class="top"><h2>${t('review_title')}</h2><button class="x" onclick="closeSheet()">✕</button></div>
    <div class="small" id="dSt">💾 ${t('d_auto')}</div>
    <label>${t('date')}</label><input type="date" id="dD" value="${d.date}">
    <div class="small" style="margin-top:8px" id="dHead"></div>
    <div class="pnlbox"><h4>📊 ${t('bias')}</h4><div class="small" style="margin-bottom:4px">${t('tf_hint')}</div><div id="dTf"></div></div>
    <div class="pnlbox" id="dPnl"><h4>💰 ${t('pnl_title')}</h4><div class="small">${t('pnl_note')}</div>
    ${S.accounts.map(a => { const v = oldP[a.id]; return `<div class="pnlrow" data-pa="${esc(a.id)}"><div class="pnlh"><b>${esc(a.name)}</b><span class="small pnlb"></span></div>
      <div class="pnli"><button type="button" class="sg ${v < 0 ? 'neg' : 'pos'}" data-sg="${v < 0 ? -1 : 1}"></button><input inputmode="decimal" placeholder="0.00" aria-label="${esc(a.name)} P&amp;L $" value="${v == null ? '' : Math.abs(v)}"></div><button type="button" class="pnluse" hidden></button></div>`; }).join('')}</div>
    <label>${t('key_levels')}</label><input id="dK" value="${esc(d.levels||'')}" placeholder="PDH / PDL / Asian H-L">
    <label>${t('plan')}</label><textarea id="dP">${esc(d.plan||'')}</textarea>
    <label>${t('mood_l')}</label><div class="moods" id="dM">${MOODS.map(([k, e]) => `<button type="button" data-m="${k}" class="${moodKey(d.mood) === k ? 'on' : ''}" aria-label="${t('mood_' + k)}"><span class="me">${e}</span><span class="ml">${t('mood_' + k)}</span></button>`).join('')}</div>
    <label>${t('good')}</label><textarea id="dG">${esc(d.good||'')}</textarea>
    <label>${t('bad')}</label><textarea id="dW">${esc(d.bad||'')}</textarea>
    <label>${t('lesson')}</label><textarea id="dL">${esc(d.lesson||'')}</textarea>
    <label>${t('focus')}</label><textarea id="dF">${esc(d.focus||'')}</textarea>
    <button class="btn" id="dSave">${t('save')}</button>
    <button class="btn danger" id="dDel" ${saved ? '' : 'hidden'}>${t('del_review')}</button>`);
  const head = () => { const st = dayStats(key, S.trades); $('#dHead').innerHTML = `${t('this_day')}: <b>${st.n}</b> ${t('th_trades')} · <b class="${cls(st.net)}">${usd(st.net,true)}</b>`; }; head();
  document.querySelectorAll('#dM button').forEach(b => b.onclick = () => { const on = b.classList.contains('on'); document.querySelectorAll('#dM button').forEach(x => x.classList.remove('on')); if(!on) b.classList.add('on'); });
  // Har account: Profit/Loss button, rakam, naya balance
  const rows = [...document.querySelectorAll('.pnlrow')], raw = r => r.querySelector('input').value.replace(/[$,\s]/g, '');
  const val = r => { const x = raw(r); if(x === '') return null; const v = num(x); return v == null || !isFinite(v) ? NaN : money(v < 0 ? v : v * +r.querySelector('.sg').dataset.sg) || 0; };
  const sign = (r, g) => { const b = r.querySelector('.sg'); b.dataset.sg = g; b.className = 'sg ' + (g < 0 ? 'neg' : 'pos'); };
  const paint = r => {
    const a = acc(r.dataset.pa), b = r.querySelector('.sg'), v = val(r), use = r.querySelector('.pnluse'), base = money(+a.balance - (oldP[a.id] || 0));
    b.textContent = +b.dataset.sg < 0 ? '− ' + t('pnl_loss') : '+ ' + t('pnl_profit');
    r.querySelector('.pnlb').innerHTML = v == null || isNaN(v) ? usd(base) : `${usd(base)} → <b class="gold">${usd(money(base + v))}</b>`;
    const ts = dayStats(key, S.trades.filter(x => x.acc === a.id && !calc(x).open)), m = money(ts.net);
    use.hidden = !ts.n || v === m; use.textContent = t('pnl_use', usd(m, true));
    use.onclick = () => { sign(r, m < 0 ? -1 : 1); r.querySelector('input').value = Math.abs(m); paint(r); };
  };
  rows.forEach(r => { paint(r); r.querySelector('input').oninput = e => { if(/^\s*-/.test(e.target.value)){ sign(r, -1); e.target.value = e.target.value.replace(/^\s*-/, ''); } paint(r); };
    r.querySelector('.sg').onclick = e => { sign(r, -e.currentTarget.dataset.sg); paint(r); }; });
  // Trend: usi tareekh ka (aaj ka = Home wala hi)
  const paintTf = () => { const v = tfOf(key), T = trendCalc(v); $('#dTf').innerHTML = trendRows(v) + trendRes(v) + (T.marked ? `<div class="tffoot"><span></span><button type="button" class="tfclear" id="dTfC">${t('tf_reset')}</button></div>` : d.bias ? `<div class="small" style="margin-top:6px">${t('d_oldbias', esc(d.bias))}</div>` : ''); };
  $('#dTf').onclick = e => { const b = e.target.closest('[data-tf]'); if(!b && !e.target.closest('#dTfC')) return;
    const v = b ? {...tfOf(key)} : {}; if(b) v[b.dataset.tf] = v[b.dataset.tf] === b.dataset.tfd ? '' : b.dataset.tfd;
    setTf(key, v); paintTf(); touch(); };
  paintTf();
  // Auto-save: har badlav thodi der me save; form band ho, app chhupe ya tareekh badle to turant. Balance me sirf farak judta hai, isliye baar-baar save se double nahi hota
  let dirty = false, timer = 0;
  const collect = () => {
    const pnl = {}; let bad = false; rows.forEach(r => { const id = r.dataset.pa, v = val(r); if(v == null) return; if(isNaN(v)){ bad = true; if(oldP[id] != null) pnl[id] = oldP[id]; } else pnl[id] = v; });
    Object.keys(oldP).forEach(id => { if(!S.accounts.some(a => a.id === id)) pnl[id] = oldP[id]; });
    return {bad, n: {...(S.days.find(x => x.date === key) || {}), pnl, date: key, bias: d.bias || '', levels: $('#dK').value, plan: $('#dP').value, mood: $('#dM button.on') ? $('#dM button.on').dataset.m : '', good: $('#dG').value, bad: $('#dW').value, lesson: $('#dL').value, focus: $('#dF').value}};
  };
  const persist = () => {
    clearTimeout(timer); if(!dirty) return true;
    const {bad, n} = collect(); applyPnl(oldP, n.pnl); oldP = n.pnl;
    S.days = S.days.filter(x => x.date !== key); S.days.push(n); save(); dirty = bad; rows.forEach(paint);
    const st = $('#dSt'); st.className = 'small ' + (bad ? 'neg' : 'pos'); st.textContent = bad ? t('t_bad_num') : t('d_saved', new Date().toLocaleTimeString(t('locale'), {hour: '2-digit', minute: '2-digit'}));
    $('#dDel').hidden = false; return !bad;
  };
  const touch = () => { dirty = true; clearTimeout(timer); timer = setTimeout(persist, 500); };
  DAYF = persist;
  ['dK','dP','dG','dW','dL','dF'].forEach(id => $('#' + id).addEventListener('input', touch));
  $('#dPnl').addEventListener('input', touch);
  $('#dPnl').addEventListener('click', e => { if(e.target.closest('button')) touch(); });
  $('#dM').addEventListener('click', e => { if(e.target.closest('button')) touch(); });
  // Tareekh badli: us din ka review ho to wahi kholo; pehle se bana review apni jagah rahe; abhi shuru kiya hua review nayi tareekh par jaye
  $('#dD').onchange = e => {
    const v = e.target.value; if(!v){ e.target.value = key; return; } if(v === key) return;
    persist(); const ex = S.days.find(x => x.date === v);
    if(ex || saved){ if(ex) toast(t('t_day_open')); DAYF = null; return dayForm(ex || {date: v}); }
    const cur0 = S.days.find(x => x.date === key); S.days = S.days.filter(x => x.date !== key); key = v;
    if(cur0){ S.days.push({...cur0, date: v}); save(); } head(); paintTf(); rows.forEach(paint);
  };
  $('#dSave').onclick = () => { if(!persist()) return toast(t('t_bad_num')); if(!S.days.some(x => x.date === key)){ dirty = true; persist(); } closeSheet(); toast(t('t_review_saved')); };
  $('#dDel').onclick = () => { if(confirm(t('c_del_review') + (Object.values(oldP).some(Boolean) ? ' ' + t('c_del_pnl') : ''))){ clearTimeout(timer); dirty = false; applyPnl(oldP, {}); S.days = S.days.filter(x => x.date !== key); save(); closeSheet(); } };
}

/* ---------- utils ---------- */
function drawEq(c){
  const cv = $('#eq'); if(!cv) return; const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
  cv.width = W*dpr; cv.height = H*dpr; const g = cv.getContext('2d'); g.scale(dpr,dpr);
  const s = [...c].sort((a,b)=>(a.date+(a.entryTime||'')).localeCompare(b.date+(b.entryTime||'')));
  let sum = 0; const pts = [0, ...s.map(x => sum += calc(x).net)];
  const mn = Math.min(...pts), mx = Math.max(...pts), pad = 8, rng = (mx-mn) || 1;
  const X = i => pad + i*(W-2*pad)/Math.max(1, pts.length-1), Y = v => H - pad - (v-mn)*(H-2*pad)/rng;
  g.strokeStyle = '#2A3242'; g.setLineDash([4,4]); g.beginPath(); g.moveTo(pad, Y(0)); g.lineTo(W-pad, Y(0)); g.stroke(); g.setLineDash([]);
  const grad = g.createLinearGradient(0,0,0,H); grad.addColorStop(0,'rgba(212,175,55,.35)'); grad.addColorStop(1,'rgba(212,175,55,0)');
  g.beginPath(); pts.forEach((v,i)=> i?g.lineTo(X(i),Y(v)):g.moveTo(X(i),Y(v))); g.lineTo(X(pts.length-1), H); g.lineTo(X(0), H); g.closePath(); g.fillStyle = grad; g.fill();
  g.beginPath(); pts.forEach((v,i)=> i?g.lineTo(X(i),Y(v)):g.moveTo(X(i),Y(v))); g.strokeStyle = '#D4AF37'; g.lineWidth = 2.2; g.lineJoin = 'round'; g.stroke();
}
function download(name, text, type){ const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type})); a.download = name; document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href); a.remove();}, 500); toast(t('t_download')); }
function exportCsv(){
  const h = ['Account','Date','Session','Setup','Direction','Entry Time','Entry','Stop Loss','Target','Lots','Exit','Exit Time','Comm+Swap $','Risk $','R:R','SL Pips','P&L Pips','Gross $','Net $','R','Result','Rules Followed','Emotion','Mistake','Notes'];
  const q = v => { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g,'""') + '"' : v; };
  const f = v => v == null ? '' : +v.toFixed(2);
  const rows = [...S.trades].sort((a,b)=>(a.date+(a.entryTime||'')).localeCompare(b.date+(b.entryTime||''))).map(x => { const c = calc(x); return [acc(x.acc).name,x.date,x.session,x.setup,x.dir,x.entryTime,x.entry,x.sl,x.tp,x.lots,x.exit,x.exitTime,x.comm,f(c.risk),f(c.rr),f(c.slPips),f(c.pips),f(c.gross),f(c.net),f(c.R),c.result,x.rules,x.emotion,x.mistake,x.notes].map(q).join(','); });
  download(`gold-trades-${today()}.csv`, '\ufeff' + [h.join(','), ...rows].join('\n'), 'text/csv');
}
window.addEventListener('resize', () => { if(cur==='home') { const c = closed(); if(c.length) drawEq(c); } });
if('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(()=>{});
if(navigator.storage && navigator.storage.persist) navigator.storage.persist();
applyStatic();
renderSwitch();
save(); if(navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); go('home');
if(!S.lang) firstRunLang();
