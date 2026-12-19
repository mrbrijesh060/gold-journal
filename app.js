/* Intraday Intelligence (Gold Journal) — app logic. Data localStorage key: goldJournal_v1 */
const KEY = 'goldJournal_v1';
const DEF = {
  settings: {balance: 1000, riskPct: 1, dailyLossPct: 3, maxTrades: 3, contract: 100, minRR: 2},
  lists: {
    setups: ['Breakout','Pullback / Retest','Order Block','FVG','Liquidity Sweep','Premium / Discount','Asian Range Breakout','News Spike Fade','Reversal','Other'],
    sessions: ['Asian','London','New York','London-NY Overlap'],
    emotions: ['Calm','Confident','Fear','Greed','FOMO','Revenge','Bored','Overconfident'],
    mistakes: ['None','Early Entry','Late Entry','No SL','SL Moved','Early Exit','Overtrading','Oversize','Against Plan','Revenge Trade'],
    bias: ['Bullish','Bearish','Sideways','No Clear Bias'],
    checkPre: ['Neend aur mood theek hai — tilt me trade nahi','Economic calendar dekha (CPI, NFP, FOMC kab hai)','DXY aur US yields ka direction dekha','Higher timeframe bias decide kiya','Key levels mark kiye (PDH, PDL, Asian High/Low)','Kaunsa session trade karna hai fix kiya'],
    checkEntry: ['Setup mere playbook me hai','Entry, SL, Target pehle se fix','R:R kam se kam 1:2','Lot size calculator se nikala','Max trades / loss limit cross nahi hue','Spread normal, news 15 min door','FOMO / revenge feeling nahi'],
    rules: ['SL kabhi door nahi karna — sirf trail','Daily loss limit hit = app band, din khatam','2 loss lagatar = 15 minute break','News ke 15 min pehle/baad nayi trade nahi','Friday raat weekend ke liye hold nahi (gap risk)','Har trade usi din journal me likhna']
  },
  accounts: [], sel: 'all',
  trades: [], days: [], checks: {date: '', done: []}
};
const ACC_DEF = {balance: 1000, riskPct: 1, dailyLossPct: 3, maxTrades: 3, contract: 100};
/* Saari lists (setups, checklist, rules...) app ke More → Customise se badli ja sakti hain. */
const LIST_EDIT = [['setups','Setups'],['sessions','Sessions'],['emotions','Emotions'],['mistakes','Mistakes'],['bias','Market Bias options'],['checkPre','Checklist — Din ki taiyari'],['checkEntry','Checklist — Har trade se pehle'],['rules','Golden Rules']];
let S = load();
function load(){
  let d = null; try{ d = JSON.parse(localStorage.getItem(KEY)); }catch(e){}
  const st = d ? {...structuredClone(DEF), ...d, settings:{...DEF.settings,...d.settings}, lists:{...DEF.lists,...d.lists}} : structuredClone(DEF);
  // Purane (1 account) data ko naye multi-account format me badlo
  if(!st.accounts || !st.accounts.length){
    const o = st.settings;
    st.accounts = [1,2,3,4].map(i => ({id: 'a'+i, name: 'Account '+i, ...ACC_DEF, ...(i===1 ? {balance:o.balance, riskPct:o.riskPct, dailyLossPct:o.dailyLossPct, maxTrades:o.maxTrades, contract:o.contract} : {})}));
  }
  st.trades.forEach(t => { if(!t.acc || !st.accounts.some(a=>a.id===t.acc)) t.acc = st.accounts[0].id; });
  if(st.sel !== 'all' && !st.accounts.some(a=>a.id===st.sel)) st.sel = 'all';
  return st;
}
function save(){ localStorage.setItem(KEY, JSON.stringify(S)); }
const acc = id => S.accounts.find(a => a.id === id) || S.accounts[0];
const VT = () => S.sel === 'all' ? S.trades : S.trades.filter(t => t.acc === S.sel);   // jo account chuna hai uski trades
const defAcc = () => S.sel === 'all' ? S.accounts[0].id : S.sel;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = v => (v === '' || v == null || isNaN(+v)) ? null : +v;
const usd = (v, sign) => v == null ? '–' : (v < 0 ? '-' : (sign && v > 0 ? '+' : '')) + '$' + Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const cls = v => v > 0 ? 'pos' : v < 0 ? 'neg' : '';
const pct = v => (v*100).toFixed(1) + '%';
const today = () => { const d = new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
const fmtDate = d => { if(!d) return ''; const [y,m,dd] = d.split('-'); return new Date(y, m-1, dd).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric',weekday:'short'}); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,6);
function toast(t){ const e = $('#toast'); e.textContent = t; e.classList.add('show'); setTimeout(()=>e.classList.remove('show'), 1800); }

function calc(t){
  const cs = acc(t.acc).contract, e = num(t.entry), sl = num(t.sl), tp = num(t.tp), lots = num(t.lots), x = num(t.exit), c = num(t.comm) || 0;
  const r = {};
  r.risk = (e!=null && sl!=null && lots!=null) ? Math.abs(e-sl)*lots*cs : null;
  r.rr = (e!=null && sl!=null && tp!=null && e!==sl) ? Math.abs(tp-e)/Math.abs(e-sl) : null;
  r.slPips = (e!=null && sl!=null) ? Math.abs(e-sl)*10 : null;
  const dir = t.dir === 'SELL' ? -1 : 1;
  r.open = x == null;
  r.pips = (e!=null && x!=null) ? (x-e)*dir*10 : null;
  r.gross = (e!=null && x!=null && lots!=null) ? (x-e)*dir*lots*cs : null;
  r.net = r.gross == null ? null : r.gross - c;
  r.R = (r.net!=null && r.risk) ? r.net/r.risk : null;
  r.result = r.net == null ? 'OPEN' : r.net > 0 ? 'WIN' : r.net < 0 ? 'LOSS' : 'BE';
  return r;
}
const closed = () => VT().filter(t => calc(t).net != null);
function dayStats(d, list){ const ts = (list || VT()).filter(t => t.date === d); const net = ts.reduce((a,t)=>a+(calc(t).net||0),0); return {n: ts.length, net}; }
function limits(id){ const s = acc(id || defAcc()); return {risk: s.balance*s.riskPct/100, daily: s.balance*s.dailyLossPct/100, max: s.maxTrades}; }

/* ---------- views ---------- */
let cur = 'home';
function renderSwitch(){
  $('#accSel').innerHTML = `<option value="all">Sabhi Accounts</option>` + S.accounts.map(a=>`<option value="${a.id}" ${a.id===S.sel?'selected':''}>${esc(a.name)}</option>`).join('');
  $('#accSel').value = S.sel;
}
$('#accSel').onchange = e => { S.sel = e.target.value; save(); VIEWS[cur](); };
function go(v){ cur = v; document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); $('#fab').style.display = (v==='home'||v==='trades') ? '' : 'none'; VIEWS[v](); window.scrollTo(0,0); }
document.querySelectorAll('nav button').forEach(b => b.onclick = () => go(b.dataset.v));
$('#fab').onclick = () => tradeForm();

function group(list, key){
  const m = {};
  list.forEach(t => { const k = t[key] || '—'; const c = calc(t); (m[k] ||= {n:0,w:0,net:0}); m[k].n++; if(c.net>0) m[k].w++; m[k].net += c.net; });
  return Object.entries(m).sort((a,b)=>b[1].net-a[1].net);
}
function groupTable(title, rows, showWR=true){
  if(!rows.length) return '';
  return `<div class="card"><h3>${title}</h3><table><tr><th></th><th>Trades</th>${showWR?'<th>Win %</th>':''}<th>Net P&L</th></tr>${rows.map(([k,v])=>`<tr><td>${esc(k)}</td><td>${v.n}</td>${showWR?`<td>${pct(v.w/v.n)}</td>`:''}<td class="${cls(v.net)}">${usd(v.net)}</td></tr>`).join('')}</table></div>`;
}

const VIEWS = {
home(){
  const c = closed(), cs = c.map(calc);
  const showAcc = S.sel === 'all' ? S.accounts : [acc(S.sel)];
  const n = c.length, wins = cs.filter(x=>x.net>0), loss = cs.filter(x=>x.net<0);
  const net = cs.reduce((a,x)=>a+x.net,0), gw = wins.reduce((a,x)=>a+x.net,0), gl = loss.reduce((a,x)=>a+x.net,0);
  const Rs = cs.filter(x=>x.R!=null).map(x=>x.R);
  const rulesKnown = VT().filter(t=>t.rules), rulesYes = rulesKnown.filter(t=>t.rules==='YES');
  const pnlYes = c.filter(t=>t.rules==='YES').reduce((a,t)=>a+calc(t).net,0), pnlNo = c.filter(t=>t.rules==='NO').reduce((a,t)=>a+calc(t).net,0);
  // Aaj ka status — har account ki apni limit
  let alert = '', todayCards = '';
  showAcc.forEach(A => {
    const L = limits(A.id), td = dayStats(today(), S.trades.filter(t=>t.acc===A.id));
    const usedLoss = td.net < 0 ? Math.min(1, -td.net / L.daily) : 0;
    if(td.n && td.net <= -L.daily) alert += `<div class="alert bad">⛔ ${esc(A.name)}: daily loss limit (${usd(L.daily)}) hit. Aaj is account me trading band.</div>`;
    else if(td.n >= L.max) alert += `<div class="alert bad">⚠️ ${esc(A.name)}: aaj ki max ${L.max} trades poori. Ab aur trade nahi.</div>`;
    todayCards += S.sel === 'all'
      ? `<div class="row"><div><b>${esc(A.name)}</b><div class="small">${td.n}/${L.max} trades · limit bacha ${usd(Math.max(0, L.daily + Math.min(0, td.net)))}</div><div class="bar" style="width:140px"><i style="width:${usedLoss*100}%;background:${usedLoss>=1?'var(--red)':'var(--gold)'}"></i></div></div><b class="${cls(td.net)}">${usd(td.net,true)}</b></div>`
      : `<div class="big ${cls(td.net)}">${usd(td.net,true)}</div>
    <div class="grid" style="margin-top:10px">
      <div class="stat"><div class="k">Trades aaj</div><div class="v">${td.n} / ${L.max}</div></div>
      <div class="stat"><div class="k">Loss limit bacha</div><div class="v">${usd(Math.max(0, L.daily + Math.min(0, td.net)))}</div><div class="bar"><i style="width:${usedLoss*100}%;background:${usedLoss>=1?'var(--red)':'var(--gold)'}"></i></div></div>
    </div>
    <div class="small" style="margin-top:8px">Balance: <b class="gold">${usd(A.balance)}</b> · Risk/trade: <b class="gold">${usd(L.risk)}</b> · Daily limit: <b class="gold">${usd(L.daily)}</b></div>`;
  });
  const tdAll = dayStats(today());
  // monthly
  const months = {}; c.forEach(t => { const k = t.date.slice(0,7); months[k] = (months[k]||0) + calc(t).net; });
  const mrows = Object.entries(months).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,12);
  $('#view').innerHTML = `
  ${alert}
  <div class="card"><h3>Aaj — ${fmtDate(today())}${S.sel==='all'?` · <span class="${cls(tdAll.net)}">${usd(tdAll.net,true)}</span>`:''}</h3>${todayCards}</div>
  ${n ? `
  <div class="card"><h3>Overall Performance</h3>
    <div class="big ${cls(net)}">${usd(net,true)}</div><div class="small">Net P&L (commission/swap ke baad) · ${n} trades</div>
    <div class="grid" style="margin-top:12px">
      <div class="stat"><div class="k">Win Rate</div><div class="v">${pct(wins.length/n)}</div></div>
      <div class="stat"><div class="k">Profit Factor</div><div class="v">${gl ? (gw/Math.abs(gl)).toFixed(2) : '–'}</div></div>
      <div class="stat"><div class="k">Avg Win</div><div class="v pos">${wins.length?usd(gw/wins.length):'–'}</div></div>
      <div class="stat"><div class="k">Avg Loss</div><div class="v neg">${loss.length?usd(gl/loss.length):'–'}</div></div>
      <div class="stat"><div class="k">Expectancy / trade</div><div class="v ${cls(net)}">${usd(net/n)}</div></div>
      <div class="stat"><div class="k">Avg R</div><div class="v">${Rs.length?(Rs.reduce((a,b)=>a+b,0)/Rs.length).toFixed(2)+'R':'–'}</div></div>
      <div class="stat"><div class="k">Biggest Win</div><div class="v pos">${usd(Math.max(...cs.map(x=>x.net)))}</div></div>
      <div class="stat"><div class="k">Biggest Loss</div><div class="v neg">${usd(Math.min(...cs.map(x=>x.net)))}</div></div>
    </div>
  </div>
  <div class="card"><h3>Equity Curve</h3><canvas id="eq"></canvas></div>
  <div class="card"><h3>Discipline</h3>
    <div class="row"><span>Rules follow kiye</span><b>${rulesKnown.length?pct(rulesYes.length/rulesKnown.length):'–'}</b></div>
    <div class="row"><span>P&L jab rules follow kiye</span><b class="${cls(pnlYes)}">${usd(pnlYes)}</b></div>
    <div class="row"><span>P&L jab rules tode</span><b class="${cls(pnlNo)}">${usd(pnlNo)}</b></div>
  </div>
  ${S.sel==='all' ? groupTable('Account-wise', group(c.map(t=>({...t, accName: acc(t.acc).name})),'accName')) : ''}
  ${groupTable('Setup-wise', group(c,'setup'))}
  ${groupTable('Session-wise', group(c,'session'))}
  ${groupTable('Mistakes ki keemat', group(c.filter(t=>t.mistake && t.mistake!=='None'),'mistake'), false)}
  ${mrows.length?`<div class="card"><h3>Monthly P&L</h3>${mrows.map(([k,v])=>{const [y,m]=k.split('-');return `<div class="row"><span>${new Date(y,m-1,1).toLocaleDateString('en-IN',{month:'long',year:'numeric'})}</span><b class="${cls(v)}">${usd(v,true)}</b></div>`}).join('')}</div>`:''}
  ` : `<div class="card empty">Abhi koi closed trade nahi hai.<br>Neeche <b class="gold">+</b> dabakar pehli trade likhiye.</div>`}`;
  if(n) drawEq(c);
},
trades(){
  if(!VT().length){ $('#view').innerHTML = `<div class="empty">Koi trade nahi.<br><b class="gold">+</b> dabakar trade add karein.</div>`; return; }
  const sorted = [...VT()].sort((a,b)=> (b.date+(b.entryTime||'')).localeCompare(a.date+(a.entryTime||'')));
  let html = '', last = '';
  sorted.forEach(t => {
    if(t.date !== last){ last = t.date; const d = dayStats(t.date); html += `<div class="dayh"><span>${fmtDate(t.date)}</span><b class="${cls(d.net)}">${usd(d.net,true)}</b></div>`; }
    const c = calc(t);
    html += `<div class="trade" data-id="${t.id}"><div style="flex:1;min-width:0"><div style="display:flex;gap:6px;align-items:center"><span class="tag ${t.dir}">${t.dir}</span>${c.open?'<span class="tag OPEN">OPEN</span>':''}<b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t.setup||'—')}</b></div>
      <div class="small" style="margin-top:4px">${S.sel==='all'?'<span class="gold">'+esc(acc(t.acc).name)+'</span> · ':''}${esc(t.session||'')} · ${t.lots} lot · ${t.entry} → ${t.exit||'—'}${t.rules==='NO'?' · <span class="neg">rules tode</span>':''}</div></div>
      <div style="text-align:right"><div class="${cls(c.net)}" style="font-weight:700">${c.open?'–':usd(c.net,true)}</div><div class="small">${c.R!=null?c.R.toFixed(2)+'R':''} ${c.pips!=null?'· '+c.pips.toFixed(0)+'p':''}</div></div></div>`;
  });
  $('#view').innerHTML = html;
  document.querySelectorAll('.trade').forEach(e => e.onclick = () => tradeForm(S.trades.find(t=>t.id===e.dataset.id)));
},
calc(){
  const A0 = defAcc();
  $('#view').innerHTML = `<div class="card"><h3>Lot Size Calculator</h3>
    <label>Account</label><select id="cA">${S.accounts.map(a=>`<option value="${a.id}" ${a.id===A0?'selected':''}>${esc(a.name)} — ${usd(a.balance)}</option>`).join('')}</select>
    <div class="f2"><div><label>Entry Price</label><input id="cE" inputmode="decimal" placeholder="4150.00"></div><div><label>Stop Loss</label><input id="cS" inputmode="decimal" placeholder="4156.00"></div></div>
    <div class="f2"><div><label>Target (optional)</label><input id="cT" inputmode="decimal"></div><div><label id="cRl">Risk $</label><input id="cR" inputmode="decimal"></div></div>
    <div id="cOut" style="margin-top:14px"></div></div>
    <div class="card small" id="cNote"></div>`;
  const setAcc = () => { const A = acc($('#cA').value); $('#cR').value = limits(A.id).risk.toFixed(2); $('#cRl').textContent = `Risk $ (${A.riskPct}%)`;
    $('#cNote').textContent = `Formula: Lots = Risk $ ÷ (SL distance × ${A.contract} oz). 1 pip = $0.10 move. Har account ki settings More → Accounts me badlo.`; };
  const run = () => {
    const A = acc($('#cA').value), cs = A.contract;
    const e = num($('#cE').value), s = num($('#cS').value), tp = num($('#cT').value), r = num($('#cR').value);
    if(e==null || s==null || e===s || !r){ $('#cOut').innerHTML = '<div class="small">Entry aur SL daaliye.</div>'; return; }
    const dist = Math.abs(e-s), raw = r/(dist*cs), lots = Math.floor(raw*100+1e-9)/100;
    const actRisk = lots*dist*cs;
    const rr = tp!=null ? Math.abs(tp-e)/dist : null;
    $('#cOut').innerHTML = `<div class="stat" style="text-align:center;padding:16px"><div class="k">Lot Size</div><div class="big ${lots>0?'gold':'neg'}">${lots.toFixed(2)}</div>${lots<=0?'<div class="small neg">SL bahut bada hai — 0.01 lot bhi risk se zyada. Trade skip karein.</div>':''}</div>
      <div class="preview"><div class="stat"><div class="k">SL pips</div><div class="v">${(dist*10).toFixed(0)}</div></div><div class="stat"><div class="k">Actual risk</div><div class="v neg">${usd(actRisk)}</div></div><div class="stat"><div class="k">R:R</div><div class="v ${rr!=null&&rr<S.settings.minRR?'neg':''}">${rr!=null?'1:'+rr.toFixed(2):'–'}</div></div></div>
      ${rr!=null?`<div class="row" style="margin-top:6px"><span>Target hit par profit</span><b class="pos">${usd(lots*Math.abs(tp-e)*cs)}</b></div>`:''}
      ${rr!=null&&rr<S.settings.minRR?`<div class="alert bad" style="margin-top:8px">R:R ${S.settings.minRR} se kam hai — rule ke hisaab se skip.</div>`:''}`;
  };
  $('#cA').onchange = () => { setAcc(); run(); };
  ['cE','cS','cT','cR'].forEach(i => $('#'+i).oninput = run); setAcc(); run();
},
review(){
  const days = [...S.days].sort((a,b)=>b.date.localeCompare(a.date));
  $('#view').innerHTML = `<button class="btn" id="newDay">+ Aaj ka Review likho</button><div style="height:12px"></div>` +
    (days.length ? days.map(d => { const st = dayStats(d.date); return `<div class="trade" data-d="${d.date}"><div style="flex:1;min-width:0"><b>${fmtDate(d.date)}</b><div class="small" style="margin-top:3px">${esc(d.bias||'')} ${d.lesson?'· '+esc(d.lesson):''}</div></div><div style="text-align:right"><b class="${cls(st.net)}">${usd(st.net,true)}</b><div class="small">${st.n} trades${d.mood?' · mood '+d.mood:''}</div></div></div>`; }).join('')
      : `<div class="empty">Har din market se pehle plan aur baad me lesson likhiye.</div>`);
  $('#newDay').onclick = () => dayForm(S.days.find(d=>d.date===today()) || {date: today()});
  document.querySelectorAll('[data-d]').forEach(e => e.onclick = () => dayForm(S.days.find(d=>d.date===e.dataset.d)));
},
more(){
  if(S.checks.date !== today()){ S.checks = {date: today(), done: []}; save(); }
  const s = S.settings;
  const CHECKLIST = [['Din ki taiyari', S.lists.checkPre], ['Har trade se pehle', S.lists.checkEntry]];
  $('#view').innerHTML = CHECKLIST.map(([h, items], gi) => `<div class="card"><h3>☑ ${h}</h3>${items.map((it,i)=>{const id=gi+'-'+i;return `<label class="chk" style="margin:0;color:var(--tx);font-size:14.5px"><input type="checkbox" data-c="${id}" ${S.checks.done.includes(id)?'checked':''}><span>${esc(it)}</span></label>`}).join('')}</div>`).join('') +
  `<div class="small" style="margin:-4px 2px 12px">Checklist har din apne-aap reset hoti hai.</div>
  <div class="card"><h3>Golden Rules</h3>${S.lists.rules.map(r=>`<div class="row" style="justify-content:flex-start">⚡ ${esc(r)}</div>`).join('')}</div>
  <div class="card"><h3>Accounts</h3>
    ${S.accounts.map((a,i)=>`<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px" data-acc="${a.id}">
      <label style="margin-top:0">Account ${i+1} ka naam</label><input data-k="name" value="${esc(a.name)}">
      <div class="f2"><div><label>Balance $</label><input data-k="balance" inputmode="decimal" value="${a.balance}"></div><div><label>Risk / trade %</label><input data-k="riskPct" inputmode="decimal" value="${a.riskPct}"></div></div>
      <div class="f3"><div><label>Daily loss %</label><input data-k="dailyLossPct" inputmode="decimal" value="${a.dailyLossPct}"></div><div><label>Max trades</label><input data-k="maxTrades" inputmode="numeric" value="${a.maxTrades}"></div><div><label>Oz / lot</label><input data-k="contract" inputmode="decimal" value="${a.contract}"></div></div>
      ${S.accounts.length>1?`<button class="btn danger" style="padding:9px;font-size:14px;margin-top:10px" data-delacc="${a.id}">Account hatao</button>`:''}</div>`).join('')}
    <button class="btn ghost" id="addAcc">+ Naya Account</button>
    <label>Minimum R:R (sabhi accounts)</label><input id="sQ" inputmode="decimal" value="${S.settings.minRR}">
    <div class="small" style="margin-top:8px">Zyadatar brokers me 1 lot XAUUSD = 100 oz. Har broker se check karein.</div>
    <button class="btn" id="saveSet">Accounts Save</button></div>
  <div class="card"><h3>Customise (har line = ek item)</h3>
    ${LIST_EDIT.map(([k,lab])=>`<label>${lab}</label><textarea data-l="${k}" rows="4">${esc(S.lists[k].join('\n'))}</textarea>`).join('')}
    <button class="btn" id="saveLists">Customise Save</button>
    <button class="btn ghost" id="resetLists">Default lists wapas lao</button></div>
  <div class="card"><h3>Backup (zaroori!)</h3>
    <div class="small">Saara data sirf is phone ke browser me hai. Har hafte backup file download karke Google Drive / WhatsApp pe save kar lijiye.</div>
    <button class="btn" id="bkJson">Backup Download (.json)</button>
    <button class="btn ghost" id="bkCsv">Trades Excel/CSV me Export</button>
    <button class="btn ghost" id="bkImp">Backup Restore karo</button><input type="file" id="bkFile" accept=".json,application/json" hidden>
    <button class="btn danger" id="wipe">Saara Data Delete</button></div>
  <div class="small" style="text-align:center;margin:10px 0">Intraday Intelligence · Gold Journal · offline · data aapke phone me</div>`;
  document.querySelectorAll('[data-c]').forEach(c => c.onchange = () => { const id = c.dataset.c; S.checks.done = c.checked ? [...new Set([...S.checks.done, id])] : S.checks.done.filter(x=>x!==id); save(); });
  $('#saveSet').onclick = () => {
    const out = []; let bad = false;
    document.querySelectorAll('[data-acc]').forEach(box => { const o = {id: box.dataset.acc}; box.querySelectorAll('[data-k]').forEach(inp => { const k = inp.dataset.k; if(k==='name') o.name = inp.value.trim() || 'Account'; else { const v = num(inp.value); if(v==null || v<=0) bad = true; o[k] = v; } }); out.push(o); });
    const rr = num($('#sQ').value); if(bad || !rr || rr<=0) return toast('Sab values sahi number honi chahiye');
    S.accounts = out; S.settings.minRR = rr; save(); renderSwitch(); toast('Accounts save ho gaye');
  };
  $('#addAcc').onclick = () => { const id = 'a' + uid(); S.accounts.push({id, name: 'Account ' + (S.accounts.length+1), ...ACC_DEF}); save(); renderSwitch(); VIEWS.more(); };
  document.querySelectorAll('[data-delacc]').forEach(b => b.onclick = () => { const id = b.dataset.delacc, n = S.trades.filter(t=>t.acc===id).length;
    if(n) return toast(`Is account me ${n} trades hain — pehle unhe delete/move karein`);
    if(confirm('Yeh account hatayein?')){ S.accounts = S.accounts.filter(a=>a.id!==id); if(S.sel===id) S.sel='all'; save(); renderSwitch(); VIEWS.more(); } });
  $('#saveLists').onclick = () => { document.querySelectorAll('[data-l]').forEach(t => { const v = t.value.split('\n').map(x=>x.trim()).filter(Boolean); if(v.length) S.lists[t.dataset.l] = v; }); save(); toast('Customise save ho gaya'); VIEWS.more(); };
  $('#resetLists').onclick = () => { if(confirm('Saari lists default par wapas? (Trades par asar nahi padega)')){ S.lists = structuredClone(DEF.lists); save(); toast('Default lists wapas'); VIEWS.more(); } };
  $('#bkJson').onclick = () => download(`gold-journal-backup-${today()}.json`, JSON.stringify(S, null, 1), 'application/json');
  $('#bkCsv').onclick = exportCsv;
  $('#bkImp').onclick = () => $('#bkFile').click();
  $('#bkFile').onchange = e => { const f = e.target.files[0]; if(!f) return; const r = new FileReader(); r.onload = () => { try{ const d = JSON.parse(r.result); if(!Array.isArray(d.trades)) throw 0; if(!confirm(`Backup me ${d.trades.length} trades hain. Abhi ka data isse replace ho jayega. Continue?`)) return; localStorage.setItem(KEY, JSON.stringify(d)); S = load(); renderSwitch(); toast('Backup restore ho gaya'); go('home'); }catch(x){ toast('Galat backup file'); } }; r.readAsText(f); };
  $('#wipe').onclick = () => { if(confirm('Saari trades aur reviews hamesha ke liye delete ho jayenge. Pehle backup le liya? Delete karein?') && confirm('Pakka? Yeh wapas nahi aayega.')){ localStorage.removeItem(KEY); S = load(); renderSwitch(); toast('Data delete ho gaya'); go('home'); } };
}
};

/* ---------- forms ---------- */
function opts(list, val, blank=true){ return (blank?'<option value="">—</option>':'') + list.map(x=>`<option ${x===val?'selected':''}>${esc(x)}</option>`).join('') + (val && !list.includes(val) ? `<option selected>${esc(val)}</option>` : ''); }
function openSheet(html){ $('#sheetBox').innerHTML = html; $('#sheet').classList.add('show'); $('#sheetBox').scrollTop = 0; }
function closeSheet(){ $('#sheet').classList.remove('show'); }
$('#sheet').onclick = e => { if(e.target.id === 'sheet') closeSheet(); };
function seg(id, vals, val){ return `<div class="seg" id="${id}">${vals.map(v=>`<button type="button" class="${v} ${v===val?'on':''}" data-v="${v}">${v}</button>`).join('')}</div>`; }
function segVal(id){ const b = document.querySelector(`#${id} button.on`); return b ? b.dataset.v : ''; }
function bindSeg(id, cb){ document.querySelectorAll(`#${id} button`).forEach(b => b.onclick = () => { document.querySelectorAll(`#${id} button`).forEach(x=>x.classList.remove('on')); b.classList.add('on'); cb && cb(); }); }

function tradeForm(t){
  const isNew = !t; t = t || {acc: defAcc(), date: today(), dir: 'BUY', lots: '', comm: '', rules: '', entryTime: new Date().toTimeString().slice(0,5)};
  openSheet(`<div class="top"><h2>${isNew?'Nayi Trade':'Trade Edit'}</h2><button class="x" onclick="closeSheet()">✕</button></div>
    <label>Account</label><select id="tA">${S.accounts.map(a=>`<option value="${a.id}" ${a.id===t.acc?'selected':''}>${esc(a.name)}</option>`).join('')}</select>
    <div class="f2"><div><label>Date</label><input type="date" id="tD" value="${t.date}"></div><div><label>Session</label><select id="tSe">${opts(S.lists.sessions, t.session)}</select></div></div>
    <label>Setup</label><select id="tSt">${opts(S.lists.setups, t.setup)}</select>
    <label>Direction</label>${seg('tDir',['BUY','SELL'],t.dir)}
    <div class="f3"><div><label>Entry</label><input id="tE" inputmode="decimal" value="${t.entry??''}"></div><div><label>Stop Loss</label><input id="tS" inputmode="decimal" value="${t.sl??''}"></div><div><label>Target</label><input id="tT" inputmode="decimal" value="${t.tp??''}"></div></div>
    <div class="f3"><div><label>Lots</label><input id="tL" inputmode="decimal" value="${t.lots??''}" placeholder="0.01"></div><div><label>Entry time</label><input type="time" id="tEt" value="${t.entryTime||''}"></div><div><label>Exit time</label><input type="time" id="tXt" value="${t.exitTime||''}"></div></div>
    <div class="f2"><div><label>Exit Price <span class="small">(khali = open)</span></label><input id="tX" inputmode="decimal" value="${t.exit??''}"></div><div><label>Comm + Swap $</label><input id="tC" inputmode="decimal" value="${t.comm??''}" placeholder="0"></div></div>
    <div class="preview" id="tPrev"></div>
    <label>Rules follow kiye?</label>${seg('tRu',['YES','NO'],t.rules)}
    <div class="f2"><div><label>Emotion</label><select id="tEm">${opts(S.lists.emotions, t.emotion)}</select></div><div><label>Mistake</label><select id="tMi">${opts(S.lists.mistakes, t.mistake)}</select></div></div>
    <label>Notes / Lesson</label><textarea id="tN">${esc(t.notes||'')}</textarea>
    <button class="btn" id="tSave">Save</button>
    ${isNew?'':'<button class="btn danger" id="tDel">Delete Trade</button>'}`);
  const read = () => ({...t, id: t.id || uid(), acc: $('#tA').value, date: $('#tD').value, session: $('#tSe').value, setup: $('#tSt').value, dir: segVal('tDir') || 'BUY',
    entry: $('#tE').value.trim(), sl: $('#tS').value.trim(), tp: $('#tT').value.trim(), lots: $('#tL').value.trim(), entryTime: $('#tEt').value, exitTime: $('#tXt').value,
    exit: $('#tX').value.trim(), comm: $('#tC').value.trim(), rules: segVal('tRu'), emotion: $('#tEm').value, mistake: $('#tMi').value, notes: $('#tN').value});
  const prev = () => { const n = read(), c = calc(n); const L = limits(n.acc);
    $('#tPrev').innerHTML = `<div class="stat"><div class="k">Risk</div><div class="v ${c.risk>L.risk*1.05?'neg':''}">${usd(c.risk)}</div></div><div class="stat"><div class="k">R:R</div><div class="v">${c.rr!=null?'1:'+c.rr.toFixed(2):'–'}</div></div><div class="stat"><div class="k">${c.open?'SL pips':'Net P&L'}</div><div class="v ${c.open?'':cls(c.net)}">${c.open?(c.slPips!=null?c.slPips.toFixed(0):'–'):usd(c.net,true)}</div></div>` +
      (c.risk>L.risk*1.05 ? `<div class="small neg" style="grid-column:1/-1">Risk is account ke ${acc(n.acc).riskPct}% (${usd(L.risk)}) se zyada hai!</div>` : '') +
      (c.rr!=null && c.rr < S.settings.minRR ? `<div class="small neg" style="grid-column:1/-1">R:R minimum 1:${S.settings.minRR} se kam hai.</div>` : ''); };
  bindSeg('tDir', prev); bindSeg('tRu'); $('#tA').onchange = prev;
  ['tE','tS','tT','tL','tX','tC'].forEach(i => $('#'+i).oninput = prev); prev();
  $('#tSave').onclick = () => {
    const n = read();
    if(!n.date || num(n.entry)==null || num(n.lots)==null) return toast('Date, Entry aur Lots zaroori hai');
    if(num(n.sl)==null) return toast('Stop Loss likhna zaroori hai — bina SL trade nahi!');
    const i = S.trades.findIndex(x=>x.id===n.id); if(i>=0) S.trades[i] = n; else S.trades.push(n);
    save(); closeSheet(); toast('Trade save ho gayi'); VIEWS[cur]();
  };
  if(!isNew) $('#tDel').onclick = () => { if(confirm('Yeh trade delete karein?')){ S.trades = S.trades.filter(x=>x.id!==t.id); save(); closeSheet(); toast('Delete ho gayi'); VIEWS[cur](); } };
}

function dayForm(d){
  const st = dayStats(d.date);
  openSheet(`<div class="top"><h2>Daily Review</h2><button class="x" onclick="closeSheet()">✕</button></div>
    <div class="f2"><div><label>Date</label><input type="date" id="dD" value="${d.date}"></div><div><label>Market Bias</label><select id="dB">${opts(S.lists.bias, d.bias)}</select></div></div>
    <div class="small" style="margin-top:8px">Is din: <b>${st.n}</b> trades · <b class="${cls(st.net)}">${usd(st.net,true)}</b></div>
    <label>Key Levels</label><input id="dK" value="${esc(d.levels||'')}" placeholder="PDH / PDL / Asian H-L">
    <label>Aaj ka Plan (market se pehle)</label><textarea id="dP">${esc(d.plan||'')}</textarea>
    <label>Mood (1-10)</label><input id="dM" inputmode="numeric" value="${d.mood||''}">
    <label>Kya achha hua</label><textarea id="dG">${esc(d.good||'')}</textarea>
    <label>Galti kya hui</label><textarea id="dW">${esc(d.bad||'')}</textarea>
    <label>Aaj ka Lesson</label><textarea id="dL">${esc(d.lesson||'')}</textarea>
    <label>Kal ka Focus</label><textarea id="dF">${esc(d.focus||'')}</textarea>
    <button class="btn" id="dSave">Save</button>
    ${S.days.some(x=>x.date===d.date)?'<button class="btn danger" id="dDel">Delete Review</button>':''}`);
  $('#dSave').onclick = () => {
    const n = {date: $('#dD').value, bias: $('#dB').value, levels: $('#dK').value, plan: $('#dP').value, mood: $('#dM').value, good: $('#dG').value, bad: $('#dW').value, lesson: $('#dL').value, focus: $('#dF').value};
    if(!n.date) return toast('Date zaroori hai');
    S.days = S.days.filter(x => x.date !== d.date && x.date !== n.date); S.days.push(n); save(); closeSheet(); toast('Review save ho gaya'); VIEWS[cur]();
  };
  const del = $('#dDel'); if(del) del.onclick = () => { if(confirm('Review delete karein?')){ S.days = S.days.filter(x=>x.date!==d.date); save(); closeSheet(); VIEWS[cur](); } };
}

/* ---------- utils ---------- */
function drawEq(c){
  const cv = $('#eq'); if(!cv) return; const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
  cv.width = W*dpr; cv.height = H*dpr; const g = cv.getContext('2d'); g.scale(dpr,dpr);
  const s = [...c].sort((a,b)=>(a.date+(a.entryTime||'')).localeCompare(b.date+(b.entryTime||'')));
  let acc = 0; const pts = [0, ...s.map(t => acc += calc(t).net)];
  const mn = Math.min(...pts), mx = Math.max(...pts), pad = 8, rng = (mx-mn) || 1;
  const X = i => pad + i*(W-2*pad)/Math.max(1, pts.length-1), Y = v => H - pad - (v-mn)*(H-2*pad)/rng;
  g.strokeStyle = '#2A3242'; g.setLineDash([4,4]); g.beginPath(); g.moveTo(pad, Y(0)); g.lineTo(W-pad, Y(0)); g.stroke(); g.setLineDash([]);
  const grad = g.createLinearGradient(0,0,0,H); grad.addColorStop(0,'rgba(212,175,55,.35)'); grad.addColorStop(1,'rgba(212,175,55,0)');
  g.beginPath(); pts.forEach((v,i)=> i?g.lineTo(X(i),Y(v)):g.moveTo(X(i),Y(v))); g.lineTo(X(pts.length-1), H); g.lineTo(X(0), H); g.closePath(); g.fillStyle = grad; g.fill();
  g.beginPath(); pts.forEach((v,i)=> i?g.lineTo(X(i),Y(v)):g.moveTo(X(i),Y(v))); g.strokeStyle = '#D4AF37'; g.lineWidth = 2.2; g.lineJoin = 'round'; g.stroke();
}
function download(name, text, type){ const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type})); a.download = name; document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href); a.remove();}, 500); toast('Download shuru'); }
function exportCsv(){
  const h = ['Account','Date','Session','Setup','Direction','Entry Time','Entry','Stop Loss','Target','Lots','Exit','Exit Time','Comm+Swap $','Risk $','R:R','SL Pips','P&L Pips','Gross $','Net $','R','Result','Rules Followed','Emotion','Mistake','Notes'];
  const q = v => { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g,'""') + '"' : v; };
  const f = v => v == null ? '' : +v.toFixed(2);
  const rows = [...S.trades].sort((a,b)=>(a.date+(a.entryTime||'')).localeCompare(b.date+(b.entryTime||''))).map(t => { const c = calc(t); return [acc(t.acc).name,t.date,t.session,t.setup,t.dir,t.entryTime,t.entry,t.sl,t.tp,t.lots,t.exit,t.exitTime,t.comm,f(c.risk),f(c.rr),f(c.slPips),f(c.pips),f(c.gross),f(c.net),f(c.R),c.result,t.rules,t.emotion,t.mistake,t.notes].map(q).join(','); });
  download(`gold-trades-${today()}.csv`, '\ufeff' + [h.join(','), ...rows].join('\n'), 'text/csv');
}
window.addEventListener('resize', () => { if(cur==='home') { const c = closed(); if(c.length) drawEq(c); } });
if('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(()=>{});
if(navigator.storage && navigator.storage.persist) navigator.storage.persist();
renderSwitch();
go('home');
