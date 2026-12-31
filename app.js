(() => {
"use strict";
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const N = v => { if (v === "" || v == null) return 0; const n = typeof v === "number" ? v : parseFloat(String(v).replace(/\./g, "").replace(",", ".")); return isFinite(n) ? n : 0; };
const ND = v => { if (v === "" || v == null) return 0; const n = typeof v === "number" ? v : parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : 0; };
const fmtN = n => Math.round(n).toLocaleString("es-CO", {maximumFractionDigits:0});
const money = n => (Math.round(n) < 0 ? "−$" : "$") + fmtN(Math.abs(n));
const moneyOr = n => n == null ? "—" : money(n);
const hrs = h => (Math.round(h * 10) / 10).toLocaleString("es-CO", {maximumFractionDigits:1}) + " h";
const hNum = h => (Math.round(h * 10) / 10).toLocaleString("es-CO", {maximumFractionDigits:1});
const pl = (n, a, b) => n === 1 ? a : b;
const rid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// ---------- fechas ----------
const pad = n => String(n).padStart(2, "0");
const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const parse = s => { const [y, m, d] = String(s).split("-").map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const today = () => iso(new Date());
const addD = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const monday = s => { const d = parse(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); };
const diffD = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const DIAS = ["dom","lun","mar","mié","jue","vie","sáb"];
const DIASL = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
const MES = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const MESL = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const fD = s => { const d = parse(s); return DIAS[d.getDay()] + " " + d.getDate() + " " + MES[d.getMonth()]; };
const fDL = s => { const d = parse(s); return d.getDate() + " " + MES[d.getMonth()] + " " + d.getFullYear(); };
const rangeLabel = (x, y) => { const a = parse(x), b = parse(y);
  return a.getMonth() === b.getMonth() ? `${a.getDate()}–${b.getDate()} ${MES[b.getMonth()]}` : `${a.getDate()} ${MES[a.getMonth()]}–${b.getDate()} ${MES[b.getMonth()]}`; };
const wkLabel = m => rangeLabel(m, addD(m, 6));
const shortD = s => { const d = parse(s); return d.getDate() + " " + MES[d.getMonth()]; };

// ---------- configuración ----------
const FR = ["mañana","tarde","noche","madrugada"];
const FRL = {mañana:"Mañana", tarde:"Tarde", noche:"Noche", madrugada:"Madrugada"};
const EST = {bien:["Bien","ok"], cansado:["Cansado","mid"], muy:["Muy cansado","bad"]};
const MODOL = {vacaciones:"Vacaciones", semestre:"Semestre"};
const DOCS = [["licencia","Licencia de conducción"],["soat","SOAT"],["tecno","Revisión técnico-mecánica"],["seguro","Seguro"]];
const REQ_DEF = ["Documento de identidad","Licencia de conducción vigente","SOAT vigente","Revisión técnico-mecánica vigente","Tarjeta de propiedad del vehículo","Foto de perfil","Cuenta para recibir pagos","Verificación de antecedentes"];
const PALETA = ["#2B2F38","#F2A97A","#7CCBA8","#7FB2E8","#A797E0","#E99AB3","#CDB98F"];
const defTopes = () => ({diarioOn:false, diario:""});
const normTopes = x => ({diarioOn:!!x.diarioOn && ND(x.diario) > 0, diario:x.diario ?? ""}); // un solo límite: horas por día
const defMeta = () => ({tipo:"semana", monto:"", desde:"", hasta:""});
const normMeta = x => ({tipo:["semana","mes","fecha"].includes(x.tipo) ? x.tipo : "semana", monto:x.monto ?? "", desde:x.desde || "", hasta:x.hasta || ""});
const defModo = () => ({franjas:[], metaHoras:"", metaNeta:"", topes:defTopes(), meta:defMeta()});
const defConfig = () => ({
  modo:"vacaciones",
  apps:[{id:"uber",nombre:"Uber",color:"#2B2F38",activa:true,com:0},{id:"didi",nombre:"DiDi",color:"#F2A97A",activa:true,com:0},{id:"indrive",nombre:"InDrive",color:"#7CCBA8",activa:true,com:0}],
  modos:{vacaciones:defModo(), semestre:defModo()},
  desgasteKm:"", docs:{}, odo:{km:"", fecha:""}, insc:{}, epocas:[], periodos:[], meta:defMeta(),
  carro:{marca:"", modelo:"", anio:"", kmgIA:"", kmgMin:"", kmgMax:"", kmgNota:"", kmgKey:"", tanqueIA:"", tanqueGal:"", rayasTotal:"", precioRef:"", kmgRef:"", kmgUsar:"", kmgRech:""}, enCurso:null, caja:null
});
function mergeConfig(d) {
  const c = defConfig(); if (!d) return c;
  if (d.modo === "semestre" || d.modo === "vacaciones") c.modo = d.modo;
  if (Array.isArray(d.apps) && d.apps.length) c.apps = d.apps.filter(a => a && a.id).map(a => ({id:a.id, nombre:a.nombre || "App", color:a.color || "#A797E0", activa:a.activa !== false, com:N(a.com)}));
  ["vacaciones","semestre"].forEach(m => { const x = (d.modos || {})[m] || {}; c.modos[m] = {franjas:Array.isArray(x.franjas) ? x.franjas : [], metaHoras:x.metaHoras ?? "", metaNeta:x.metaNeta ?? "",
    topes:normTopes(x.topes || d.topes || {}),
    meta:normMeta(x.meta || d.meta || {monto:N(x.metaNeta) || ""})}; }); // los límites y la meta antiguos (iguales para las dos) pasan a cada época
  c.desgasteKm = d.desgasteKm ?? ""; c.docs = d.docs || {}; c.odo = Object.assign(c.odo, d.odo || {}); c.insc = d.insc || {};
  c.periodos = Array.isArray(d.periodos) ? d.periodos.filter(x => x && x.id && (x.modo === "vacaciones" || x.modo === "semestre")) : [];
  c.epocas = Array.isArray(d.epocas) ? d.epocas.filter(e => e && (e.modo === "vacaciones" || e.modo === "semestre") && e.desde) : [];
  c.meta = normMeta(d.meta || {}); // meta única de antes: ya no se edita, cada época tiene la suya
  c.carro = Object.assign(c.carro, d.carro && typeof d.carro === "object" ? d.carro : {});
  const ec = d.enCurso; c.enCurso = ec && ec.fecha && ec.inicio ? {fecha:ec.fecha, inicio:ec.inicio, kmIni:N(ec.kmIni) || "", rayasIni:ec.rayasIni === "" || ec.rayasIni == null ? "" : ND(ec.rayasIni), desde:N(ec.desde) || 0,
    terminado:!!ec.terminado, fin:ec.fin || "", kmFin:N(ec.kmFin) || "", rayasFin:ec.rayasFin === "" || ec.rayasFin == null ? "" : ND(ec.rayasFin)} : null;
  const cj = d.caja; c.caja = cj && N(cj.desde) ? {efectivo:N(cj.efectivo), banco:N(cj.banco), didi:N(cj.didi), desde:N(cj.desde)} : null;
  return c;
}

const COLS = ["turnos","mant","pagos","tanqueos","retiros","movs"];
let S = {turnos:[], mant:[], pagos:[], tanqueos:[], retiros:[], movs:[]};
let C = defConfig();
let store = null, mode = "cargando";
let view = "hoy", cfgModo = null;

const appById = id => C.apps.find(a => a.id === id);
const appName = id => (appById(id) || {nombre:"App borrada"}).nombre;
const appColor = id => (appById(id) || {color:"#A797E0"}).color;
const tag = id => `<span class="tag" style="--ac:${esc(appColor(id))}"><i></i>${esc(appName(id))}</span>`;

// ---------- épocas y ventanas ----------
// La ventana es la época que estás viendo; al abrir el dashboard es tu época actual.
let ventanaSel = null;
const VEN = () => ventanaSel || C.modo;
const epTurno = t => t.modo || "vacaciones";
const TV = () => S.turnos.filter(t => epTurno(t) === VEN());
const histEp = () => (C.epocas || []).slice().sort((a, b) => a.desde < b.desde ? -1 : a.desde > b.desde ? 1 : 0);
const realEp = h => h.filter(e => e.desde > "2001");
const otraEp = m => m === "vacaciones" ? "semestre" : "vacaciones";
const perOk = x => x.desde && x.hasta && x.desde <= x.hasta;
const perSort = arr => arr.filter(perOk).sort((a, b) => a.desde < b.desde ? -1 : a.desde > b.desde ? 1 : 0);
// período del calendario que cubre una fecha (si se cruzan, gana el que empieza después)
function periodoDe(fecha, per) { let p = null; perSort(per || C.periodos || []).forEach(x => { if (x.desde <= fecha && fecha <= x.hasta) p = x; }); return p; }
// línea de tiempo: cambios rápidos + inicio y fin de cada período (al terminar uno sigue la época contraria)
function eventosEp(per) { const ev = histEp().map(e => ({d:e.desde, m:e.modo, k:"rapido"}));
  perSort(per || C.periodos || []).forEach(x => { ev.push({d:x.desde, m:x.modo, k:"inicio", x}); ev.push({d:addD(x.hasta, 1), m:otraEp(x.modo), k:"fin", x}); });
  return ev.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0); }
function epocaDe(fecha, per) {
  const p = periodoDe(fecha, per); if (p) return p.modo;
  let m = null; eventosEp(per).forEach(e => { if (e.d <= fecha) m = e.m; }); if (m) return m;
  const first = perSort(per || C.periodos || [])[0]; if (first) return otraEp(first.modo);
  return C.modo;
}
const hayCalendario = () => (C.epocas || []).length > 0 || perSort(C.periodos || []).length > 0;
function motivoActual() {
  const t0 = today(), p = periodoDe(t0);
  if (p) return {txt:`según tus fechas, del ${fDL(p.desde)} al ${fDL(p.hasta)}`, p};
  const e = eventosEp().filter(x => x.d <= t0).pop();
  if (!e || e.d < "2001") return {txt:""};
  return {txt:e.k === "fin" ? `desde el ${fDL(e.d)}, cuando terminó tu ${MODOL[e.x.modo].toLowerCase()}` : `desde el ${fDL(e.d)}`};
}
function desdeActual() { const e = eventosEp().filter(x => x.d <= today()).pop(); return e && e.d > "2001" ? e.d : null; }

// ---------- cálculos ----------
function calc(t) {
  const apps = (t.apps || []).filter(a => a && a.app);
  const ing = apps.reduce((s, a) => s + N(a.ingreso), 0);
  const viajes = apps.reduce((s, a) => s + N(a.viajes), 0);
  const des = N(t.km) * N(t.desKm);
  const gastos = N(t.gasolina) + N(t.otros) + des;
  const h = ND(t.horas);
  let com = 0;
  const per = apps.map(a => { const i = N(a.ingreso); const c = i * ND(a.pct) / 100; com += c;
    const w = ing > 0 ? i / ing : 1 / apps.length;
    return {app:a.app, ing:i, viajes:N(a.viajes), com:c, gastos:gastos * w, neta:i - c - gastos * w, horas:h * w}; });
  const km = N(t.km);
  return {ing, viajes, des, gastos, com, neta:ing - com - gastos, horas:h, per, multi:apps.length > 1, km, ingKm:km > 0 ? ing / km : null, netaKm:km > 0 ? (ing - com - gastos) / km : null};
}
function agg(list) {
  const r = {n:list.length, horas:0, ing:0, com:0, gas:0, otros:0, des:0, neta:0, viajes:0, apps:{}, dias:new Set(), muy:0};
  list.forEach(t => { const c = calc(t);
    r.horas += c.horas; r.ing += c.ing; r.com += c.com; r.gas += N(t.gasolina); r.otros += N(t.otros); r.des += c.des; r.neta += c.neta; r.viajes += c.viajes; r.dias.add(t.fecha);
    if (t.estado === "muy") r.muy++;
    c.per.forEach(p => { const a = r.apps[p.app] || (r.apps[p.app] = {ing:0, viajes:0, neta:0, horas:0, com:0, turnos:0});
      a.ing += p.ing; a.viajes += p.viajes; a.neta += p.neta; a.horas += p.horas; a.com += p.com; a.turnos++; }); });
  r.nh = r.horas > 0 ? r.neta / r.horas : null;
  return r;
}
const nh = (n, h) => h > 0 ? n / h : null;
// DiDi cobra su suscripción del saldo ($29.555 cada $230.000 ganados), así que no está en la neta de sus turnos.
// Solo al comparar apps entre sí se descuenta, para que DiDi no salga favorecida; el resto del dashboard no cambia.
const SUB_DIDI = 29555 / 230000;
const nhApp = (id, x, multi) => nh(x.neta - (multi && id === "didi" ? x.ing * SUB_DIDI : 0), x.horas);
const sortT = arr => arr.slice().sort((a, b) => a.fecha !== b.fecha ? (a.fecha < b.fecha ? -1 : 1)
  : (a.inicio || "") !== (b.inicio || "") ? ((a.inicio || "") < (b.inicio || "") ? -1 : 1) : N(a.creado) - N(b.creado));
const inRange = (t, a, b) => t.fecha >= a && t.fecha <= b;
const franjaDe = hhmm => { const h = parseInt(String(hhmm).split(":")[0], 10); if (!isFinite(h)) return ""; return h < 6 ? "madrugada" : h < 12 ? "mañana" : h < 18 ? "tarde" : "noche"; };
const horasRango = (a, b) => { if (!a || !b) return 0; const [h1, m1] = a.split(":").map(Number), [h2, m2] = b.split(":").map(Number);
  let d = (h2 * 60 + m2) - (h1 * 60 + m1); if (d <= 0) d += 1440; return d / 60; };
const tiempoTxt = t => t.inicio && t.fin ? `${t.inicio}–${t.fin} (${hrs(ND(t.horas))}${N(t.pausa) ? `, pausa ${N(t.pausa)} min` : ""})` : hrs(ND(t.horas));
// horario del turno: el de la mayor parte del tiempo conectado
function franjaMayor(ini, fin) {
  if (!ini || !fin || ini === fin) return franjaDe(ini);
  const [h1, m1] = ini.split(":").map(Number); let mins = Math.round(horasRango(ini, fin) * 60), t = h1 * 60 + m1; const c = {};
  for (let i = 0; i < mins; i += 5) { const f = franjaDe(pad(Math.floor(((t + i) % 1440) / 60)) + ":00"); c[f] = (c[f] || 0) + 5; }
  let best = franjaDe(ini); Object.keys(c).forEach(f => { if (c[f] > (c[best] || 0)) best = f; }); return best;
}
const hm = h => { const m = Math.round(h * 60), H = Math.floor(m / 60), r = m % 60; return H ? `${H} h${r ? " " + r + " min" : ""}` : `${r} min`; };
const nowHM = () => { const d = new Date(); return pad(d.getHours()) + ":" + pad(d.getMinutes()); };
function muySeguidos() { const st = sortT(S.turnos); const l = st.slice(-2); return l.length === 2 && l.every(t => t.estado === "muy"); }
function docsInfo() { return DOCS.map(([k, l]) => { const f = (C.docs || {})[k] || ""; return {k, l, f, d:f ? diffD(today(), f) : null}; }); }
function odoEst() { const o = C.odo || {}; if (!N(o.km)) return null;
  return N(o.km) + S.turnos.filter(t => o.fecha && t.fecha > o.fecha).reduce((s, t) => s + N(t.km), 0); }
function mantProx() {
  const latest = {}; S.mant.forEach(m => { const k = String(m.servicio || "").trim().toLowerCase(); if (!k) return;
    if (!latest[k] || (m.fecha || "") > (latest[k].fecha || "")) latest[k] = m; });
  const odo = odoEst(), out = [];
  Object.values(latest).forEach(m => { const r = [];
    let lvl = null;
    if (m.proxFecha) { const d = diffD(today(), m.proxFecha); if (d <= 15) { r.push(d < 0 ? `se pasó hace ${-d} ${pl(-d,"día","días")}` : d === 0 ? "es hoy" : `faltan ${d} ${pl(d,"día","días")}`); lvl = d <= 0 ? "bad" : "mid"; } }
    if (N(m.proxKm) && odo != null) { const k = N(m.proxKm) - odo; if (k <= 500) { r.push(k < 0 ? `te pasaste ${fmtN(-k)} km` : `faltan ${fmtN(k)} km`); lvl = (k <= 0 || lvl === "bad") ? "bad" : "mid"; } }
    if (r.length) out.push({m, txt:r.join(" y "), lvl}); });
  return out;
}

// ---------- utilidades de interfaz ----------
let toastT;
function toast(msg) { const e = $("toast"); e.textContent = msg; e.style.display = "block"; clearTimeout(toastT); toastT = setTimeout(() => e.style.display = "none", 2600); }
function note(msg, bad) { const n = $("notice"); n.textContent = msg; n.classList.toggle("show", !!msg); n.classList.toggle("bad", !!(msg && bad)); }
function undoToast(msg, undo) { const e = $("toast"); e.innerHTML = `<span>${esc(msg)}</span><button type="button" class="undo">Deshacer</button>`; e.style.display = "block"; clearTimeout(toastT);
  e.querySelector(".undo").onclick = () => { clearTimeout(toastT); e.style.display = "none"; undo(); };
  toastT = setTimeout(() => e.style.display = "none", 10000); }
async function copyText(txt, okMsg) {
  try { await navigator.clipboard.writeText(txt); toast(okMsg); return true; }
  catch (e) { if (view !== "hoy") showView("hoy"); const o = $("pn-out"); o.value = txt; o.classList.remove("hide"); o.scrollIntoView({block:"center"}); o.focus(); o.select(); toast("Selecciona el texto y cópialo."); return false; }
}
const kpi = (lab, val, sub, bg, cls) => `<div class="kpi bg-${bg} ${cls || ""}"><div class="lab">${lab}</div><div class="val m">${val}</div><div class="sub">${sub || ""}</div></div>`;
const editing = el => { const a = document.activeElement; return a && el.contains(a) && a.matches("input,select,textarea"); };
function setSeg(id, v, attr) { document.querySelectorAll(`#${id} button`).forEach(b => b.setAttribute("aria-pressed", String(b.dataset[attr || "v"] === v))); }
const moneyFmtInput = el => { const d = el.value.replace(/\D/g, ""); el.value = d ? fmtN(+d) : ""; };
const mVal = v => v === "" || v == null ? "" : fmtN(N(v));

// ---------- gráficos ----------
const shortM = n => { const a = Math.abs(n), s = n < 0 ? "−" : "";
  if (a >= 1e6) return s + "$" + (Math.round(a / 1e5) / 10).toLocaleString("es-CO") + " M";
  if (a >= 1e3) return s + "$" + Math.round(a / 1e3) + " mil"; return s + "$" + Math.round(a); };
function niceMax(v) { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); const f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }
function chart(el, o) {
  const W = Math.max(280, el.clientWidth || 600), H = 220, L = 6, R = 56, T = 12, B = 28;
  const key = JSON.stringify([W, o.type, o.stacked, o.labels, o.series.map(x => [x.color, x.values]), o.colors, o.extra]);
  if (el._k === key) return; el._k = key;
  const has = o.series.some(s => s.values.some(v => v != null && v !== 0));
  if (!has) { el.innerHTML = `<div class="empty">Aún no hay datos para este gráfico.</div>`; return; }
  const n = o.labels.length;
  let mx = 0, mn = 0;
  if (o.stacked) o.labels.forEach((_, i) => { let p = 0, q = 0; o.series.forEach(s => { const v = s.values[i] || 0; if (v > 0) p += v; else q += v; }); mx = Math.max(mx, p); mn = Math.min(mn, q); });
  else o.series.forEach(s => s.values.forEach(v => { if (v != null) { mx = Math.max(mx, v); mn = Math.min(mn, v); } }));
  // solo 2 o 3 guías finas, con los números a la derecha
  const step = niceMax(Math.max(mx, -mn, 1) / 2);
  const top = Math.max(step, Math.ceil(mx / step) * step), bot = mn < 0 ? -Math.ceil(-mn / step) * step : 0;
  const y = v => T + (top - v) / (top - bot) * (H - T - B);
  const x0 = L, cw = (W - L - R) / n;
  let g = "";
  for (let v = bot; v <= top + 1e-9; v += step) { const yy = y(v);
    g += `<line x1="${L}" x2="${W - R + 4}" y1="${yy}" y2="${yy}" stroke="var(--line)" stroke-width="1"${v === 0 ? "" : ' stroke-dasharray="2 3"'}/><text x="${W - R + 10}" y="${yy + 4}" text-anchor="start" font-size="11" fill="var(--tert)">${esc(shortM(v))}</text>`; }
  const lstep = Math.ceil(n / Math.max(1, Math.floor((W - L - R) / 46)));
  o.labels.forEach((lb, i) => { if (i % lstep === 0 || i === n - 1) g += `<text x="${x0 + cw * i + cw / 2}" y="${H - 8}" text-anchor="middle" font-size="11" fill="var(--tert)">${esc(lb)}</text>`; });
  const tipCol = i => esc(o.labels[i] + "\n" + o.series.map(s => s.values[i] == null ? "" : (o.series.length > 1 ? s.name + ": " : o.tipLabel ? o.tipLabel + ": " : "") + money(s.values[i]) + (o.unit || "")).filter(Boolean).join("\n") + (o.extra && o.extra[i] ? "\n" + o.extra[i] : ""));
  // barra con esquinas superiores redondeadas
  const bar = (x, y1, w, h, r, fill, cls) => { r = Math.max(0, Math.min(r, w / 2, h)); return `<path class="${cls || "bar"}" d="M${x} ${y1 + h}V${y1 + r}Q${x} ${y1} ${x + r} ${y1}H${x + w - r}Q${x + w} ${y1} ${x + w} ${y1 + r}V${y1 + h}Z" fill="${fill}"/>`; };
  if (o.type === "line") {
    const s = o.series[0], pts = s.values.map((v, i) => v == null ? null : [x0 + cw * i + cw / 2, y(v)]).filter(Boolean);
    let d = ""; pts.forEach((p, i) => { if (!i) { d = `M${p[0]} ${p[1]}`; return; } const p0 = pts[i - 2] || pts[i - 1], p1 = pts[i - 1], p3 = pts[i + 1] || p;
      d += `C${p1[0] + (p[0] - p0[0]) / 6} ${p1[1] + (p[1] - p0[1]) / 6} ${p[0] - (p3[0] - p1[0]) / 6} ${p[1] - (p3[1] - p1[1]) / 6} ${p[0]} ${p[1]}`; });
    const gid = "g" + Math.random().toString(36).slice(2, 7), last = pts[pts.length - 1];
    if (pts.length > 1) g += `<defs><linearGradient id="${gid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#34C759" stop-opacity=".28"/><stop offset="1" stop-color="#34C759" stop-opacity="0"/></linearGradient></defs><path d="${d}L${last[0]} ${y(Math.max(bot, 0))}L${pts[0][0]} ${y(Math.max(bot, 0))}Z" fill="url(#${gid})"/>`;
    g += `<path class="ln" style="--len:${W * 3}" d="${d}" fill="none" stroke="var(--green-ink)" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>`;
    if (last) g += `<circle cx="${last[0]}" cy="${last[1]}" r="5.5" fill="var(--green-ink)" stroke="var(--surface)" stroke-width="2.5"/>`;
  } else {
    const bw = Math.min(40, cw * .6);
    o.labels.forEach((lb, i) => {
      const cx = x0 + cw * i + cw / 2;
      if (o.stacked) { let p = 0; const segs = o.series.filter(s => (s.values[i] || 0) > 0);
        o.series.forEach(s => { const v = s.values[i] || 0; if (v <= 0) return; const y1 = y(p + v), y2 = y(p), topSeg = s === segs[segs.length - 1];
          g += topSeg ? bar(cx - bw / 2, y1, bw, Math.max(1, y2 - y1), 6, s.color) : `<rect class="bar" x="${cx - bw / 2}" y="${y1}" width="${bw}" height="${Math.max(1, y2 - y1)}" fill="${s.color}"/>`; p += v; });
      } else { const k = o.series.length, w = bw / k;
        o.series.forEach((s, j) => { const v = s.values[i]; if (v == null) return; const c = (o.colors && o.colors[i]) || s.color;
          const y1 = y(Math.max(0, v)), y2 = y(Math.min(0, v));
          g += bar(cx - bw / 2 + j * w + (k > 1 ? 1 : 0), y1, w - (k > 1 ? 2 : 0), Math.max(1, y2 - y1), 6, v < 0 ? "var(--red)" : c); });
      }
    });
  }
  // toda la columna sirve de zona táctil
  o.labels.forEach((lb, i) => { g += `<rect class="zone" x="${x0 + cw * i}" y="${T}" width="${cw}" height="${H - T - B}" data-tip="${tipCol(i)}"/>`; });
  const cs = getComputedStyle(document.documentElement);
  g = g.replace(/var\(--([\w-]+)\)/g, (m, k) => (cs.getPropertyValue("--" + k) || "").trim() || "#999");
  el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || "Gráfico")}" style="font-family:var(--text)">${g}</svg>`;
}
const tip = $("tip");
document.addEventListener("pointerover", e => { const t = e.target.closest && e.target.closest("[data-tip]"); if (!t) { tip.style.display = "none"; return; }
  tip.textContent = t.getAttribute("data-tip"); tip.style.display = "block";
  const r = t.getBoundingClientRect(); const tw = tip.offsetWidth;
  tip.style.left = Math.min(window.innerWidth - tw - 8, Math.max(8, r.left + r.width / 2 - tw / 2)) + "px";
  tip.style.top = Math.max(8, r.top - tip.offsetHeight - 8) + "px"; });
document.addEventListener("scroll", () => tip.style.display = "none", {passive:true});

// ---------- HOY ----------
function renderHoy() {
  const t0 = today(), wk = monday(t0), V = VEN(), TL = TV();
  const aH = agg(TL.filter(t => t.fecha === t0));
  const tW = TL.filter(t => monday(t.fecha) === wk), aW = agg(tW);
  $("hoy-kpis").innerHTML =
    kpi("Horas de hoy", hNum(aH.horas) + "<small>h</small>", aH.n ? `${aH.n} ${pl(aH.n,"turno","turnos")}` : "", "cielo", "sm") +
    kpi("Neta de hoy", money(aH.neta), aH.n ? "Ingreso " + money(aH.ing) : "", "menta", "sm") +
    kpi("Neta/hora", moneyOr(aW.nh), hrs(aW.horas) + " esta semana", "lavanda", "sm");
  const av = [];
  if (muySeguidos()) av.push(["bad", "Descansa antes del próximo turno", "Terminaste muy cansado tus dos últimos turnos. No conduzcas con sueño."]);
  // tanque bajo: tanquear cuando quedan 2 o 3 rayas
  { const cs = consumo(), nv = nivelAhora(cs.kmg);
    if (nv) { const tot = nv.ti.tot, umbral = tot >= 6 ? 3 : Math.max(1, Math.round(tot * 0.375)), ry = Math.round(nv.rayas * 10) / 10;
      if (ry <= umbral) { const rp = porReponer(), pr = precioEn(), gal = rp.gal > 0.1 ? rp.gal : nv.ti.cap - nv.gal, por = rp.gal > 0.1 ? "" : " para llenar el tanque";
        av.push([ry <= Math.min(1, umbral) ? "bad" : "mid", "Tanquea pronto",
          `Quedan ≈ ${rayTxt(ry)} de ${tot} rayas${cs.kmg ? ` (≈ ${fmtN(nv.gal * cs.kmg)} km)` : ""}. Echa ≈ ${dec2(gal)} gal${rp.gal > 0.1 && rp.pesos ? ` (≈ ${money(Math.round(rp.pesos / 100) * 100)})` : pr ? ` (≈ ${money(Math.round(gal * pr.precio / 100) * 100)})` : ""}${por}.`]); } } }
  $("hoy-avisos").innerHTML = av.map(([c, h, p]) => `<div class="av ${c}"><strong>${esc(h)}</strong>${esc(p)}</div>`).join("");  // el aviso de consumo medido va solo en la pestaña Gasolina
  // semana
  const M = C.modos[V];
  $("sem-h").textContent = wkLabel(wk);
  const vals = [...Array(7)].map((_, i) => { const d = addD(wk, i); return {d, a:agg(tW.filter(t => t.fecha === d))}; });
  const mx = Math.max(1, ...vals.map(v => Math.abs(v.a.neta)));
  $("sem-week").innerHTML = vals.map((v, i) => { const hgt = v.a.n ? Math.max(6, Math.abs(v.a.neta) / mx * 88) : 4;
    return `<div class="d ${v.d === t0 ? "today" : ""}"><div class="b ${!v.a.n ? "zero" : v.a.neta < 0 ? "neg" : ""}" style="height:${hgt}px" data-tip="${esc(fD(v.d) + "\n" + (v.a.n ? money(v.a.neta) + " neta · " + hrs(v.a.horas) : "Sin turnos"))}"></div><span class="l">${"LMXJVSD"[i]}</span></div>`; }).join("");
  $("sem-stats").innerHTML = [["Horas", hrs(aW.horas)], ["Ganancia neta", money(aW.neta), 1], ["Ingreso", money(aW.ing)], ["Turnos", aW.n]]
    .map(([k, v, h]) => `<div class="stat ${h ? "hl" : ""}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join("");
  let mt = "";
  setHTML($("sem-metas"), mt);
  renderMeta();
  const hoyT = sortT(TL.filter(t => t.fecha === t0)).reverse();
  $("hoy-list").innerHTML = hoyT.length ? hoyT.map(turnoRow).join("") : `<div class="empty">${V === C.modo ? "Sin turnos hoy." : `Hoy no tienes turnos de ${MODOL[V].toLowerCase()}.`}</div>`;
  renderRun(); renderLim(); renderCmp(); renderRinde(); renderAcum(); renderGasHoy(); renderIA();
}
function turnoRow(t) {
  const c = calc(t), e = EST[t.estado] || EST.bien, rp = c.km ? reponerDe(c.km, t.gasolina, t.fecha) : null, cub = tanqDe(t);
  const tiempo = t.inicio && t.fin ? `${t.inicio}–${t.fin}` : "";
  const cel = (k, v, hl) => `<div class="${hl ? "hl" : ""}"><span>${k}</span><b>${v}</b></div>`;
  const cells = [cel("Neta por hora", c.horas > 0 ? money(c.neta / c.horas) : "—", 1), cel("Ingreso", money(c.ing))].concat(c.viajes ? [cel("Viajes", String(c.viajes))] : [])
    .concat(c.km ? [cel("Km", fmtN(c.km)), cel("Pago por km", money(c.ingKm)), cel("Neta por km", money(c.netaKm), 1)] : []);
  return `<button type="button" class="row tap trow" data-edit="${esc(t.id)}">
    <div class="tr-top"><span class="t">${esc(fD(t.fecha))}${t.franja ? " · " + FRL[t.franja] : ""}</span><span class="neta ${c.neta < 0 ? "neg" : ""}">${money(c.neta)}</span></div>
    <div class="tr-time"><span>${esc(tiempo ? tiempo + " · " : "")}${hm(c.horas)}${N(t.pausa) ? ` · pausa ${N(t.pausa)} min` : ""}</span><span class="pills">${c.per.map(p => tag(p.app)).join("")}<span class="pill ${e[1]}">${e[0]}</span></span></div>
    <div class="tr-grid">${cells.join("")}</div>
    ${rp && !cub ? `<div class="tr-tq">${IFUEL_S}<span>Tanquear ≈ <b>${dec2(rp.gal)} gal</b></span><b class="v">${money(rp.pesos)}</b></div>` : ""}
    </button>`;
}
const modoPill = m => m ? `<span class="pill ${m === "semestre" ? "sem" : "vac"}">${MODOL[m]}</span>` : "";
// ---------- anillo tipo Actividad: verde si se cumple o vas al día, naranja a medias, rojo si va mal ----------
function ring(p, color, center, under, size) {
  size = size || 100; const st = 11, r = (size - st) / 2, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, p)), off = c * (1 - f);
  return `<div class="gr" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-opacity=".15" stroke-width="${st}"/>
    <circle class="gp" style="--c:${c}" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${st}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}"/></svg>
    <div class="gc"><b>${center}</b><span>${under}</span></div></div>`;
}
function ringMeta(p, esperado, center, under, nombre, detalle) {
  const [col, txt] = p >= 1 ? ["var(--green)", "Meta cumplida"] : p >= esperado * .9 ? ["var(--green)", "Vas al día"] : p >= esperado * .6 ? ["var(--orange)", "Vas un poco atrás"] : ["var(--red)", "Vas atrasado"];
  const c = getComputedStyle(document.documentElement).getPropertyValue(col.slice(4, -1)).trim() || "#34C759";
  return `<div class="pring">${ring(p, c, center, under, 88)}<div><div class="gm"><i style="background:${c}"></i><span>${nombre ? nombre + ": " : ""}${txt}</span></div><div class="gsub">${detalle} · ${Math.round(p * 100)} %</div></div></div>`;
}
const setHTML = (el, html) => { if (el._h !== html) { el.innerHTML = html; el._h = html; } };
const sumh = (id, cap, val, unit, rg) => { const el = $(id); if (el) setHTML(el, val == null ? "" : `<span class="cap">${esc(cap)}</span><div class="sumv"><b>${val}</b>${unit ? `<span>${esc(unit)}</span>` : ""}</div>${rg ? `<span class="rg">${esc(rg)}</span>` : ""}`); };

// ---------- META ECONÓMICA: semanal, mensual o hasta una fecha ----------
function metaPeriodo(m) {
  const t0 = today();
  if (m.tipo === "mes") { const d = parse(t0), a = iso(new Date(d.getFullYear(), d.getMonth(), 1)), b = iso(new Date(d.getFullYear(), d.getMonth() + 1, 0));
    return {a, b, nombre:`Meta de ${MESL[d.getMonth()]}`, renueva:"Se renueva cada mes."}; }
  if (m.tipo === "fecha") { const a = m.desde || t0, b = m.hasta || t0; return {a, b, nombre:`Meta al ${shortD(b)}`, renueva:""}; }
  const a = monday(t0); return {a, b:addD(a, 6), nombre:"Meta de la semana", renueva:"Se renueva cada lunes."};
}
// meta de una época: cuenta solo los turnos de esa época
function metaInfo(e) {
  e = e || VEN();
  const m = C.modos[e].meta, monto = N(m.monto);
  if (!monto || (m.tipo === "fecha" && (!m.hasta || (m.desde && m.desde > m.hasta)))) return null;
  const P = metaPeriodo(m), t0 = today();
  const suyos = S.turnos.filter(t => epTurno(t) === e);
  const a = agg(suyos.filter(t => t.fecha >= P.a && t.fecha <= P.b)); a.sub = subsEn(P.a, P.b, e); a.neta -= a.sub;
  const falta = monto - a.neta, terminado = t0 > P.b, empezo = t0 >= P.a;
  const totalD = diffD(P.a, P.b) + 1, pasados = terminado ? totalD : empezo ? diffD(P.a, t0) + 1 : 0, quedan = terminado ? 0 : totalD - pasados + (empezo ? 1 : 0);
  // ritmo para calcular cuánto falta: el de este periodo (si ya llevas 2 h), si no tu promedio en esa época, si no todo tu registro
  const ep = agg(suyos), all = agg(S.turnos);
  const [rate, fuente] = a.horas >= 2 && a.nh > 0 ? [a.nh, "tu ritmo en este periodo"] : ep.nh > 0 ? [ep.nh, `tu promedio en ${MODOL[e].toLowerCase()}`] : all.nh > 0 ? [all.nh, "tu promedio"] : [null, ""];
  const turnoH = all.n ? all.horas / all.n : null;
  const res = {e, m, P, monto, a, falta, terminado, empezo, totalD, pasados, quedan, rate, fuente, turnoH};
  // la cuota de hoy se fija con lo que faltaba al empezar el día: no baja mientras trabajas hoy; mañana se recalcula con lo que hiciste
  const hoyN = empezo && !terminado ? agg(suyos.filter(t => t.fecha === t0)).neta : 0;
  const faltaIni = falta + hoyN; res.hoyN = hoyN;
  if (falta > 0 && quedan > 0) { res.diaM = faltaIni / quedan; res.semanas = quedan / 7; if (quedan > 7) res.semM = res.diaM * 7; }
  if (rate && falta > 0 && quedan > 0) { res.h = falta / rate; res.porDia = faltaIni / rate / quedan; res.turnos = turnoH ? Math.ceil(res.h / turnoH) : null; }
  return res;
}
function renderMeta() {
  const el = $("hoy-meta-card"), I = metaInfo();
  if (!I) { setHTML(el, `<div class="h2row"><h2>Meta económica</h2><button class="ico btn small" type="button" data-go-metas aria-label="Definir meta" title="Definir meta"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div><p class="empty izq">Sin meta en ${MODOL[VEN()].toLowerCase()}.</p>`); return; }
  const {P, monto, a, falta} = I;
  let h = `<div class="wk-h"><h2>${esc(P.nombre)}</h2><button class="ico btn ghost small" type="button" data-go-metas aria-label="Cambiar meta" title="Cambiar meta"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/></svg></button></div>`;
  const esperado = I.totalD ? Math.max(0, I.pasados - 1) / I.totalD : 1; // hoy aún no termina
  h += `<div class="rings">${ringMeta(a.neta / monto, esperado || .01, shortM(a.neta), `de ${shortM(monto)}`, "", `${money(a.neta)}`)}</div>`;
  if (falta <= 0) h += `<div class="proj ok"><span class="ii"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><div><div class="pk">${esc(P.nombre)}</div><div class="pv">¡Cumplida!</div><p>Llevas ${money(a.neta)} de ${money(monto)}${falta < 0 ? `: ${money(-falta)} de más` : ""}.</p></div></div>`;
  else if (I.terminado) h += `<div class="meta-res">Este periodo terminó el ${esc(fDL(P.b))}. Lograste <b>${money(a.neta)}</b> de ${money(monto)} (${Math.round(a.neta / monto * 100)} %). Te faltaron ${money(falta)}.</div>`;
  else {
  }
  if (falta <= 0 || I.terminado) {}
  else if (!I.rate) h += `<div class="proj"><span class="ii"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg></span><div><div class="pk">Te faltan ${money(falta)}</div><div class="pv">${money(I.diaM)} <small>por día</small></div><p>${I.quedan} ${pl(I.quedan,"día","días")}. Con tus turnos se calculan las horas.</p></div></div>`;
  else {
    const T = C.modos[I.e].topes || {};
    let w = "";
    if (T.diarioOn && ND(T.diario) > 0 && I.porDia > ND(T.diario)) w += ` Son más de tus ${hrs(ND(T.diario))} diarias: necesitarías más días o subir tu neta por hora.`;
    const dias = I.quedan === 1 ? "lo que queda de hoy" : `los ${I.quedan} días que quedan, contando hoy`;
    h += `<div class="proj"><span class="ii"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg></span><div><div class="pk">Te faltan ${money(falta)}</div><div class="pv">≈ ${hm(I.h)} <small></small></div>
      <p><b>${money(I.diaM)}</b> · ${hm(I.porDia)} por día · ${I.quedan} ${pl(I.quedan,"día","días")}${I.hoyN > 0 ? `<br>${I.hoyN >= I.diaM ? "Hoy ya cumpliste" : `Hoy: ${money(I.hoyN)}, faltan ${money(I.diaM - I.hoyN)}`}` : ""}${w ? `<span class="warn">${esc(w.trim())}</span>` : ""}</p></div></div>`;
    if (!I.empezo) h += `<p class="hint">La meta empieza el ${esc(fDL(P.a))}.</p>`;
  }
  setHTML(el, h);
}
function metaTexto() {
  const I = metaInfo(); if (!I) return `Meta económica (${MODOL[VEN()].toLowerCase()}): sin meta definida.`;
  let t = `Meta económica (${MODOL[I.e].toLowerCase()}, ${I.P.nombre.toLowerCase()}, ${rangeLabel(I.P.a, I.P.b)}): ${money(I.monto)} de ganancia neta · llevas ${money(I.a.neta)} (${Math.round(I.a.neta / I.monto * 100)} %)`;
  if (I.falta <= 0) t += " · cumplida.";
  else if (I.terminado) t += ` · terminó sin cumplirse; faltaron ${money(I.falta)}.`;
  else if (I.h) t += ` · faltan ${money(I.falta)}: ${money(I.diaM)} por día${I.semM ? ` / ${money(I.semM)} por semana` : ""} = unas ${hm(I.h)} más, ${hm(I.porDia)} por día en ${I.quedan} ${pl(I.quedan,"día","días")} (con ${I.fuente}, ${money(I.rate)}/h).`;
  else t += ` · faltan ${money(I.falta)}: ${money(I.diaM)} por día${I.semM ? ` / ${money(I.semM)} por semana` : ""}.`;
  return t;
}

// ---------- COMPARACIÓN ENTRE ÉPOCAS (esperado vs real) ----------
function epStats(m) {
  const list = S.turnos.filter(t => epTurno(t) === m), a = agg(list), weeks = new Set(list.map(t => monday(t.fecha))).size, M = C.modos[m];
  const frA = FR.map(f => agg(list.filter(t => t.franja === f)));
  const fr = bestOf(FR.map((f, i) => ({id:f, a:frA[i]})));
  const multiA = Object.keys(a.apps).length > 1, ap = bestOf(Object.entries(a.apps).map(([id, x]) => ({id, a:{nh:nhApp(id, x, multiA), horas:x.horas}})));
  return {m, list, M, a, weeks, frA, fr, ap, hW:weeks ? a.horas / weeks : null, nW:weeks ? a.neta / weeks : null,
    porViaje:a.viajes ? a.ing / a.viajes : null, viajesH:a.horas ? a.viajes / a.horas : null};
}
// ---------- TURNOS ----------
function renderTurnos() {
  const byW = {};
  TV().forEach(t => (byW[monday(t.fecha)] = byW[monday(t.fecha)] || []).push(t));
  const ws = Object.keys(byW).sort().reverse();
  if (!ws.length) { $("turnos-list").innerHTML = `<div class="card"><div class="empty">Aún no tienes turnos de ${MODOL[VEN()].toLowerCase()}.</div></div>`; return; }
  $("turnos-list").innerHTML = ws.map(w => { const list = sortT(byW[w]).reverse(), a = agg(list);
    const st = [["Horas", hrs(a.horas)], ["Ingreso", money(a.ing)]].concat(a.viajes ? [["Viajes", a.viajes]] : [], [["Gasolina", money(a.gas)]], a.otros ? [["Otros gastos", money(a.otros)]] : []);
    if (a.com) st.push(["Comisiones", money(a.com)]);
    if (a.des) st.push(["Desgaste", money(a.des)]);
    st.push(["Ganancia neta", money(a.neta), 1]);
    const apps = Object.entries(a.apps).sort((x, y) => y[1].ing - x[1].ing);
    return `<div class="card">
      <div class="wk-h"><h2>Semana ${esc(wkLabel(w))}</h2><span class="nh">${moneyOr(a.nh)}/h</span></div>
      <div class="stats wk-st">${st.map(([k, v, h]) => `<div class="stat ${h ? "hl" : ""}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join("")}</div>
      ${apps.length > 1 ? `<div class="appline">${apps.map(([id, x]) => `<span class="tag" style="--ac:${esc(appColor(id))}"><i></i>${esc(appName(id))}: ${money(x.ing)} · ${x.viajes} ${pl(x.viajes,"viaje","viajes")}</span>`).join("")}</div>` : ""}
      <div class="list">${list.map(turnoRow).join("")}</div></div>`; }).join("");
}

// ---------- APPS ----------
function weeksBack(n, list) { list = list || S.turnos; const cur = monday(today()); let first = cur;
  if (list.length) first = monday(sortT(list)[0].fecha);
  const out = []; for (let i = n - 1; i >= 0; i--) { const w = addD(cur, -7 * i); if (w >= first || i === 0) out.push(w); } return out; }
// ---------- PANEL ----------
function bestOf(groups, minH) { let b = null, w = null;
  groups.forEach(g => { if (g.a.horas < (minH || 0) || g.a.nh == null) return; if (!b || g.a.nh > b.a.nh) b = g; if (!w || g.a.nh < w.a.nh) w = g; }); return {b, w}; }
function periodos() { const cur = monday(today()), out = [];
  out.push({k:"w0", a:cur, b:addD(cur, 6), lb:`Esta semana (${wkLabel(cur)})`});
  out.push({k:"w1", a:addD(cur, -7), b:addD(cur, -1), lb:`Semana pasada (${wkLabel(addD(cur, -7))})`});
  out.push({k:"w4", a:addD(cur, -21), b:addD(cur, 6), lb:`Últimas 4 semanas (${rangeLabel(addD(cur, -21), addD(cur, 6))})`});
  return out; }
const perSel = () => periodos()[0];
function finLine(p) { p = p || perSel(); const a = agg(S.turnos.filter(t => inRange(t, p.a, p.b)));
  return `Conducción semana ${rangeLabel(p.a, p.b)} ${parse(p.b).getFullYear()}: ganancia neta ${money(a.neta)}`; }
function buildSummary(p) {
  p = p || perSel();
  const V = VEN(), L = [], list = sortT(TV().filter(t => inRange(t, p.a, p.b))), a = agg(list), M = C.modos[V];
  L.push(`CONDUCCIÓN · ${MODOL[V].toUpperCase()} · ${p.lb} · del ${fDL(p.a)} al ${fDL(p.b)}`);
  L.push(`Época actual: ${MODOL[C.modo]}${desdeActual() ? " desde el " + fDL(desdeActual()) : ""}. Este resumen incluye solo los turnos de ${MODOL[V].toLowerCase()}. Montos en pesos colombianos.`);
  L.push(`Cálculo: neta = ingreso que muestran las apps − comisiones configuradas − gasolina − otros gastos − desgaste por km (${N(C.desgasteKm) ? money(N(C.desgasteKm)) + " por km" : "sin desgaste configurado"}).`);
  L.push("");
  L.push(`TOTALES: ${a.n} ${pl(a.n,"turno","turnos")}, ${hrs(a.horas)}, ${a.dias.size} ${pl(a.dias.size,"día conducido","días conducidos")}, ${a.viajes} viajes.`);
  L.push(`Ingreso ${money(a.ing)} · comisiones ${money(a.com)} · gasolina ${money(a.gas)} · otros ${money(a.otros)} · desgaste ${money(a.des)}.`);
  L.push(`Ganancia neta ${money(a.neta)} · neta por hora ${moneyOr(a.nh)}.`);
  L.push(metaTexto());
  { const k = kmAgg(list), cs = consumo(), pr = precioEn(), ac = acumulado();
    L.push(`Kilometraje: ${k.km ? `${fmtN(k.km)} km en ${k.n} ${pl(k.n,"turno","turnos")} con tablero · pago por km ${money(k.ingKm)} · neta por km ${money(k.netaKm)}${k.gasKm ? ` · gasolina por km ${money(k.gasKm)}` : ""}` : "sin kilometraje registrado"}.`);
    L.push(`Gasolina: consumo ${cs.kmg ? dec1(cs.kmg) + " km/gal (" + cs.detalle + ")" : "sin datos"} · galón ${pr ? money(pr.precio) + " (" + fDL(pr.fecha) + ")" : "sin tanqueos"}.`);
    L.push(`Acumulado: ganado ${money(ac.ganado)} · retirado ${money(ac.retirado)} · disponible ${money(ac.saldo)}.`);
    const LG = lugares(); if (LG) L.push(`Dónde está la plata: efectivo ${money(LG.efectivo)} · banco ${money(LG.banco)} · saldo DiDi ${money(LG.didi)} · total ${money(lugTotal(LG))}.`); }
  const T = M.topes || {}; if (T.diarioOn && ND(T.diario)) L.push(`Límite diario en ${MODOL[V].toLowerCase()}: ${hrs(ND(T.diario))}.`);
  L.push(""); L.push("TURNOS:");
  if (!list.length) L.push("- Sin turnos en este periodo.");
  list.forEach(t => { const c = calc(t);
    L.push(`- ${fD(t.fecha)} · ${FRL[t.franja] || "sin horario"} · ${tiempoTxt(t)} · ${c.per.map(x => `${appName(x.app)} ${money(x.ing)} (${x.viajes} ${pl(x.viajes,"viaje","viajes")})`).join(" + ")} · gasolina ${money(N(t.gasolina))} · otros ${money(N(t.otros))}${N(t.km) ? ` · ${fmtN(N(t.km))} km` : ""} · neta ${money(c.neta)} · ${c.horas ? money(c.neta / c.horas) + "/h" : "sin horas"} · terminó ${(EST[t.estado] || EST.bien)[0].toLowerCase()}`); });
  L.push(""); L.push("POR APP (horas y gastos repartidos según lo que pagó cada app en turnos con varias):");
  Object.entries(a.apps).sort((x, y) => y[1].ing - x[1].ing).forEach(([id, x]) =>
    L.push(`- ${appName(id)}: ingreso ${money(x.ing)} (${a.ing ? Math.round(x.ing / a.ing * 100) : 0}%), ${x.viajes} viajes, ${x.viajes ? money(x.ing / x.viajes) : "—"} por viaje, neta ${money(x.neta)}, neta por hora estimada ${moneyOr(nh(x.neta, x.horas))}.`));
  const one = agg(list.filter(t => (t.apps || []).length === 1)), many = agg(list.filter(t => (t.apps || []).length > 1));
  const ph = a => a.nh == null ? "sin datos" : money(a.nh) + "/h";
  L.push(`Una sola app: ${ph(one)} en ${one.n} ${pl(one.n,"turno","turnos")} · Varias a la vez: ${ph(many)} en ${many.n} ${pl(many.n,"turno","turnos")}.`);
  L.push("");
  const frs = bestOf(FR.map(f => ({id:f, a:agg(list.filter(t => t.franja === f))})));
  L.push(`HORARIOS: ${FR.map(f => { const x = agg(list.filter(t => t.franja === f)); return `${FRL[f]} ${x.n ? moneyOr(x.nh) + "/h (" + hrs(x.horas) + ")" : "sin turnos"}`; }).join(" · ")}.`);
  L.push(`Mejor horario: ${frs.b ? FRL[frs.b.id] + " " + money(frs.b.a.nh) + "/h" : "—"} · Peor horario: ${frs.w && frs.w !== frs.b ? FRL[frs.w.id] + " " + money(frs.w.a.nh) + "/h" : "—"}.`);
  L.push("");
  const muy = list.filter(t => t.estado === "muy");
  let streak = 0, maxS = 0; list.forEach(t => { streak = t.estado === "muy" ? streak + 1 : 0; maxS = Math.max(maxS, streak); });
  L.push(`CANSANCIO (${MODOL[V].toLowerCase()}): ${muy.length ? `terminó muy cansado en ${muy.length} ${pl(muy.length,"turno","turnos")} (${muy.map(t => fD(t.fecha) + (t.franja ? " " + FRL[t.franja].toLowerCase() : "")).join(", ")})` : "ningún turno terminado muy cansado"}${maxS >= 2 ? `; ${maxS} turnos seguidos muy cansado` : ""}. Cansado: ${list.filter(t => t.estado === "cansado").length}.`);
  L.push(""); L.push("COMPARACIÓN ENTRE ÉPOCAS (todo el registro):");
  ["vacaciones","semestre"].forEach(m => { const e = epStats(m);
    L.push(e.a.n ? `- ${MODOL[m]}: ${e.a.n} ${pl(e.a.n,"turno","turnos")} en ${e.weeks} ${pl(e.weeks,"semana","semanas")} · ${hrs(e.hW)} y ${money(e.nW)} de neta por semana · neta por hora ${moneyOr(e.a.nh)} · ${e.porViaje ? money(e.porViaje) : "—"} por viaje · mejor horario ${e.fr.b ? FRL[e.fr.b.id] : "—"} · mejor app ${e.ap.b ? appName(e.ap.b.id) : "—"} · muy cansado en ${e.a.muy} de ${e.a.n}.`
      : `- ${MODOL[m]}: sin turnos todavía.`); });
  const hh = realEp(histEp()); if (hh.length) L.push(`Cambios de época: ${hh.map(e => MODOL[e.modo].toLowerCase() + " desde el " + fDL(e.desde)).join("; ")}.`);
  return L.join("\n");
}
function csv() {
  const sep = ";", q = v => { const s = String(v == null ? "" : v); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const dec = n => String(Math.round(n * 100) / 100).replace(".", ",");
  const H = ["fecha","dia","semana","epoca","horario","inicio","fin","pausa_min","horas_turno","app","ingreso_app","viajes_app","comision_app","gastos_asignados_app","neta_app","horas_app_est","apps_en_turno","ingreso_total_turno","gasolina","otros_gastos","km","desgaste","neta_turno","neta_hora_turno","termino"];
  const rows = [H.join(sep)];
  sortT(S.turnos).forEach(t => { const c = calc(t);
    c.per.forEach(p => rows.push([t.fecha, DIASL[parse(t.fecha).getDay()], wkLabel(monday(t.fecha)), MODOL[epTurno(t)], FRL[t.franja] || "", t.inicio || "", t.fin || "", N(t.pausa) || "", dec(c.horas),
      appName(p.app), Math.round(p.ing), p.viajes, Math.round(p.com), Math.round(p.gastos), Math.round(p.neta), dec(p.horas), c.per.length,
      Math.round(c.ing), Math.round(N(t.gasolina)), Math.round(N(t.otros)), N(t.km) || "", Math.round(c.des), Math.round(c.neta), c.horas ? Math.round(c.neta / c.horas) : "", (EST[t.estado] || EST.bien)[0]].map(q).join(sep))); });
  return "\ufeff" + rows.join("\r\n");
}

// ---------- INSCRIPCIÓN ----------
const inscOf = id => C.insc[id] || {items:REQ_DEF.map((t, i) => ({id:"r" + i, t, e:"pendiente", n:""})), desde:""};
const INSC_AB = new Set();
$("insc-list").addEventListener("click", e => { const b = e.target.closest("[data-insc-tg]"); if (!b) return; const id = b.dataset.inscTg;
  INSC_AB.has(id) ? INSC_AB.delete(id) : INSC_AB.add(id); const c = b.closest(".insc-c"); c.classList.toggle("cerr", !INSC_AB.has(id)); b.setAttribute("aria-expanded", String(INSC_AB.has(id))); }, true);
function renderInsc() {
  const el = $("insc-list");
  morph(el, C.apps.filter(a => a.activa || (C.insc[a.id] || {}).desde).map(a => { const x = inscOf(a.id), done = x.items.filter(i => i.e === "listo").length;
    const ab = INSC_AB.has(a.id);
    return `<div class="card insc-c ${ab ? "" : "cerr"}" data-insc="${esc(a.id)}">
      <button type="button" class="wk-h insc-tg" data-insc-tg="${esc(a.id)}" aria-expanded="${ab}"><h2>${tag(a.id)}</h2><span class="muted" style="font-size:13px;font-weight:600">${done} de ${x.items.length} listos <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span></button>
      <div class="progress"><i style="width:${x.items.length ? done / x.items.length * 100 : 0}%;background:${esc(a.color)}"></i></div>
      ${x.desde ? `<div class="av ok" style="margin-top:12px"><strong>${esc(a.nombre)} activa desde ${esc(fDL(x.desde))}</strong><label style="font-size:13px">Fecha de activación <input class="inp sm" type="date" data-k="desde" value="${esc(x.desde)}" style="margin-top:6px"></label></div>` : ""}
      <ul class="ck-list">${x.items.map(i => `<li class="ck ${i.e === "listo" ? "done" : ""}" data-r="${esc(i.id)}">
        <label class="ck-box"><input type="checkbox" data-k="e"${i.e === "listo" ? " checked" : ""} aria-label="Listo: ${esc(i.t)}"><span></span></label>
        <input class="ck-t" data-k="t" value="${esc(i.t)}" aria-label="Requisito">
        <button class="xb" type="button" data-k="del" aria-label="Quitar requisito">×</button>
        ${i.n || i.showN ? `<input class="ck-n" data-k="n" value="${esc(i.n)}" placeholder="Nota" aria-label="Nota">` : ""}</li>`).join("")}</ul>
      <div class="actions"><button class="btn ghost small" type="button" data-k="add">Agregar requisito</button></div></div>`; }).join(""));
}
function saveInsc(appId, x) {
  const all = x.items.length > 0 && x.items.every(i => i.e === "listo");
  if (all && !x.desde) x.desde = today(); if (!all) x.desde = "";
  C.insc = Object.assign({}, C.insc, {[appId]:x}); saveConfig();
}

// ---------- actualizar listas sin reconstruir los campos ----------
function sameKids(a, b) {
  if (a.childNodes.length !== b.childNodes.length) return false;
  for (let i = 0; i < a.childNodes.length; i++) { const x = a.childNodes[i], y = b.childNodes[i];
    if (x.nodeType !== y.nodeType || x.nodeName !== y.nodeName || (x.nodeType === 1 && x.type !== y.type) || (x.nodeType === 1 && !sameKids(x, y))) return false; }
  return true;
}
function syncNode(a, b) {
  if (a.nodeType === 3) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
  if (a.nodeType !== 1) return;
  [...a.attributes].forEach(at => { if (!b.hasAttribute(at.name)) a.removeAttribute(at.name); });
  [...b.attributes].forEach(at => { if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value); });
  if (a.matches("input,select,textarea") && a !== document.activeElement) {
    if (a.type === "checkbox") a.checked = b.hasAttribute("checked");
    else if (a.tagName === "SELECT") { const o = b.querySelector("option[selected]"); a.value = o ? o.value : (b.options[0] || {}).value || ""; }
    else a.value = b.getAttribute("value") || "";
  }
  for (let i = 0; i < a.childNodes.length; i++) syncNode(a.childNodes[i], b.childNodes[i]);
}
function morph(el, html) {
  const t = document.createElement(el.tagName); t.innerHTML = html;
  if (!sameKids(el, t)) { el.innerHTML = html; return; }
  for (let i = 0; i < el.childNodes.length; i++) syncNode(el.childNodes[i], t.childNodes[i]);
}
const setVal = (id, v) => { const e = $(id); if (e !== document.activeElement && e.value !== v) e.value = v; };

// ---------- LÍMITE DIARIO ----------
let limMueve = false;
const limCol = p => p >= 1 ? "var(--red)" : p >= .8 ? "var(--orange)" : "var(--green)";
function pintaLim() {
  const e = $("cfg-lim"), v = Number(e.value);
  $("lim-v").textContent = v ? hrs(v) : "Sin límite";
  e.setAttribute("aria-valuetext", v ? hrs(v) + " por día" : "Sin límite");
  e.style.setProperty("--p", v / 16); e.style.setProperty("--lc", v > 11 ? "var(--red)" : v > 8 ? "var(--orange)" : "var(--green)");
}
// barra de Hoy: suma todos los turnos del día, en cualquier época, y el turno en curso
function renderLim() {
  const r = C.enCurso, d = r ? r.fecha : today(), T = C.modos[epocaDe(d)].topes, max = T.diarioOn ? ND(T.diario) : 0;
  $("hoy-lim").classList.toggle("hide", !max); if (!max) return;
  const h = agg(S.turnos.filter(t => t.fecha === d)).horas + (!r ? 0 : r.terminado ? horasRango(r.inicio, r.fin) : runMins(r) / 60), p = h / max, m = Math.round((max - h) * 60);
  $("hl-v").innerHTML = `<b>${hrs(h)}</b> de ${hrs(max)}`;
  $("hl-t").textContent = m > 0 ? `${m === 1 || (m >= 60 && m < 120) ? "Te queda" : "Te quedan"} ${hm(m / 60)}` : m === 0 ? "Llegaste a tu límite. Descansa." : `Te pasaste ${hm(-m / 60)}. Descansa.`;
  $("hl-b").style.width = Math.min(100, p * 100) + "%"; $("hl-b").style.background = limCol(p);
  $("hl-p").setAttribute("aria-valuenow", String(Math.min(100, Math.round(p * 100)))); $("hoy-lim").classList.toggle("pasado", m <= 0);
}

// ---------- CONFIGURACIÓN ----------
function renderConfig() {
  const el = $("view-config");
  if (!cfgModo) cfgModo = C.modo;
  const D = mode === "db" ? "Se guardan en tu cuenta de Firebase, la misma de Finanzas. Los ves en cualquier dispositivo donde inicies sesión." : "Conectando con tu cuenta…";
  $("cfg-datos").textContent = D;
  morph($("cfg-apps"), C.apps.map(a => `<div class="cfg-app" data-app="${esc(a.id)}">
      <input type="color" data-k="color" value="${esc(a.color)}" aria-label="Color de ${esc(a.nombre)}">
      <input class="inp sm" data-k="nombre" value="${esc(a.nombre)}" aria-label="Nombre">
      <div class="pct"><input class="inp sm" data-k="com" inputmode="decimal" value="${a.com ? esc(String(a.com).replace(".", ",")) : ""}" placeholder="0" aria-label="Comisión de ${esc(a.nombre)} en porcentaje"><span>%</span></div>
      <label class="on"><input type="checkbox" data-k="activa"${a.activa ? " checked" : ""}> Activa</label></div>`).join(""));
  setSeg("cfg-modo", cfgModo, "m");
  const M = C.modos[cfgModo];
  morph($("cfg-fr"), M.franjas.length ? M.franjas.map((f, i) => `<div class="fr-row" data-fr="${i}"><input class="inp sm nm" data-k="nombre" value="${esc(f.nombre)}" placeholder="Nombre" aria-label="Nombre del horario"><input class="inp sm" type="time" data-k="ini" value="${esc(f.ini)}" aria-label="Inicio"><input class="inp sm" type="time" data-k="fin" value="${esc(f.fin)}" aria-label="Fin"><button class="xb" type="button" data-k="del" aria-label="Quitar horario">×</button></div>`).join("")
    : `<p class="hint">Sin horarios en ${MODOL[cfgModo].toLowerCase()}.</p>`);
  $("fr-lb").textContent = "Horarios habituales";
  const MT = M.meta;
  setSeg("meta-tipo", MT.tipo || "semana", "t");
  $("meta-fechas").classList.toggle("hide", MT.tipo !== "fecha");
  setVal("meta-monto", mVal(MT.monto)); setVal("meta-desde", MT.desde || ""); setVal("meta-hasta", MT.hasta || "");
  { const I = metaInfo(cfgModo), P = metaPeriodo(MT);
    $("meta-err").textContent = MT.tipo === "fecha" && MT.desde && MT.hasta && MT.desde > MT.hasta ? "La fecha final va después de la inicial." : "";
    $("meta-per").textContent = !N(MT.monto) ? `Sin meta en ${MODOL[cfgModo].toLowerCase()}.` : MT.tipo === "fecha" && !MT.hasta ? "Elige hasta qué fecha." :
      `Cuenta del ${fDL(P.a)} al ${fDL(P.b)}.${P.renueva ? " " + P.renueva : ""}` + (I ? ` Llevas ${money(I.a.neta)} de ${money(I.monto)}.` : ""); }
  $("meta-quitar").classList.toggle("hide", !N(MT.monto));
  $("mh-lb").textContent = `Meta semanal de horas (${MODOL[cfgModo].toLowerCase()})`;
  $("mn-lb").textContent = `Meta semanal de neta (${MODOL[cfgModo].toLowerCase()})`;
  setVal("cfg-mh", M.metaHoras === "" ? "" : String(M.metaHoras).replace(".", ","));
  setVal("cfg-mn", mVal(M.metaNeta));
  const TP = M.topes || defTopes();
  $("lim-lb").textContent = "Límite diario";
  if (!limMueve) $("cfg-lim").value = TP.diarioOn ? Math.min(16, ND(TP.diario)) : 0;
  pintaLim();
  setVal("cfg-des", mVal(C.desgasteKm));
}

// ---------- render general ----------
const EPI = {vacaciones:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/></svg>', semestre:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.5C10.3 5.2 7.9 4.5 4 4.5v13c3.9 0 6.3.7 8 2 1.7-1.3 4.1-2 8-2v-13c-3.9 0-6.3.7-8 2z"/><path d="M12 6.5v13"/></svg>'};
function renderVentana() {
  if (hayCalendario()) C.modo = epocaDe(today()); // la época actual sale de tus fechas
  const V = VEN(), ver = V !== C.modo; document.body.dataset.ventana = V;
  const b = $("ep-btn"); b.classList.toggle("ver", ver);
  $("ep-ico").innerHTML = EPI[V];
  const mo = motivoActual(), por = mo.p ? ` Hasta el ${fDL(mo.p.hasta)}, según tus fechas.` : "";
  b.title = ver ? `Estás viendo ${MODOL[V]}. Toca para volver a ${MODOL[C.modo]}` : `Estoy en ${MODOL[V]}.${por} Toca para cambiar la época o sus fechas`; b.setAttribute("aria-label", b.title);
  $("ep-sub").classList.toggle("hide", !ver); $("ep-sub").textContent = ver ? `Solo estás viendo ${MODOL[V].toLowerCase()}. Tu época actual es ${MODOL[C.modo].toLowerCase()}.` : "";
}
function render() {
  renderVentana();
  renderHoy(); renderTurnos(); renderActivas(); renderGas(); renderInsc(); renderConfig();
  if (!$("sh-turno").classList.contains("hide")) refreshForm(false);
}
let prevView = "hoy";
const AUX = ["config","metas"];
function showView(v) {
  if (!AUX.includes(v)) prevView = v;
  if (v === "metas" && view !== "metas") { cfgModo = VEN(); $("cfg-fr").innerHTML = ""; }
  view = v;
  document.querySelectorAll(".view").forEach(s => s.classList.toggle("on", s.id === "view-" + v));
  document.querySelectorAll("nav.menu [data-view]").forEach(b => b.setAttribute("aria-selected", String(b.dataset.view === v)));
  document.querySelectorAll("nav.tabs-bottom [data-view]").forEach(b => b.setAttribute("aria-selected", String(b.dataset.view === v)));
  $("btn-gear").setAttribute("aria-pressed", String(v === "config"));
  $("btn-metas").setAttribute("aria-pressed", String(v === "metas"));
  $("fab").classList.toggle("hide", v !== "turnos");

  window.scrollTo(0, 0); render();
}


// ---------- almacenamiento ----------
// Hora de cada cambio de ajuste (por campo): decide cuál gana si dos dispositivos cambian lo mismo.
const cfgTs = {};
let cfgPrev = JSON.parse(JSON.stringify(C));
const cfgJ = v => JSON.stringify(v === undefined ? null : v);
// cada ajuste de una época se sincroniza por separado (horarios, metas y límites), para que dos dispositivos no se pisen
const MODO_SUB = ["franjas","metaHoras","metaNeta","topes","meta"];
const CFG_KEYS = Object.keys(defConfig()).filter(k => k !== "modos").concat(...["vacaciones","semestre"].map(m => MODO_SUB.map(x => `modos~${m}~${x}`)));
const gp = (o, k) => k.split("~").reduce((a, x) => a == null ? undefined : a[x], o);
const sp = (o, k, v) => { const ps = k.split("~"); let a = o; for (let i = 0; i < ps.length - 1; i++) { if (a[ps[i]] == null || typeof a[ps[i]] !== "object") a[ps[i]] = {}; a = a[ps[i]]; } a[ps[ps.length - 1]] = v; };
function stampConfig() {
  if (cfgPrev) CFG_KEYS.forEach(k => { if (cfgJ(gp(C, k)) !== cfgJ(gp(cfgPrev, k))) cfgTs[k] = Date.now(); });
  cfgPrev = JSON.parse(JSON.stringify(C));
}
const DEL_MS = 10000;

// Cola local: lo que registras se guarda primero en este dispositivo y se sube en orden.
function makeQueue(key) {
  let mem = [];
  const read = () => { try { const o = JSON.parse(localStorage.getItem(key)); mem = Array.isArray(o) ? o : []; } catch(e) {} return mem; };
  const write = arr => { mem = arr; try { if (arr.length) localStorage.setItem(key, JSON.stringify(arr)); else localStorage.removeItem(key); } catch(e) {} };
  return {key, all:read, push:op => write(read().concat(op)), remove:q => write(read().filter(o => o.q !== q)), has:q => read().some(o => o.q === q)};
}

const noLee = e => e && e.code === "permission-denied" ? "Las reglas de Firebase no dejan leer los datos de Conducción. Hay que permitir la ruta usuarios/{tu usuario}/conduccion." : "No se pudieron leer tus datos. Recarga la página más tarde.";
async function initStore() {
  let con = null;
  try { con = await window.Nube.conectar(); } catch (e) { document.body.classList.remove("espera"); note("No se pudo iniciar la conexión con tu cuenta. Recarga la página.", true); return; }
  const {base, id} = con;
  mode = "db";
  const refs = {}, raw = Object.fromEntries(COLS.map(c => [c, []]));
  const Q = makeQueue("conduccion-cola-" + id);
  let failing = false, failQuota = false, retryT = null, dueT = null;
  const timer = setTimeout(() => { if (!failing) note("Aún no se conecta con tus datos guardados. Lo que ves puede no estar actualizado."); }, 10000);
  const clear = snap => { if (!snap.metadata || !snap.metadata.fromCache) { clearTimeout(timer); if (!failing) note(""); } };

  // ---- registros (turnos, mantenimiento, pagos) ----
  const overlay = c => { let arr = raw[c].slice();
    Q.all().forEach(o => { if (o.c !== c) return; const cur = arr.find(x => x.id === o.k);
      if (cur && N(cur.editado) > o.t) return; // en el servidor hay un cambio más reciente
      arr = arr.filter(x => x.id !== o.k); if (o.op === "set") arr.push(Object.assign({}, o.b, {id:o.k})); });
    S[c] = arr; };
  const refresh = () => { COLS.forEach(overlay); updateSync(); render(); };
  const queued = () => Q.all().filter(o => !(o.nb > Date.now())).length;

  // ---- ajustes: solo los campos cambiados, nunca antes de cargar lo guardado ----
  const CK = "conduccion-ajustes-" + id;
  let srv = mergeConfig(null), srvTs = {}, baseExists = false, cfgLoaded = false, flushT = null, q = Promise.resolve();
  try { const p = JSON.parse(localStorage.getItem(CK));
    if (p && p.v) { Object.keys(p.v).forEach(k => { if (CFG_KEYS.includes(k)) { sp(C, k, p.v[k]); cfgTs[k] = N((p.ts || {})[k]) || Date.now(); } }); C = mergeConfig(C); } } catch(e) {}
  cfgPrev = JSON.parse(JSON.stringify(C));
  const dirty = () => CFG_KEYS.filter(k => cfgJ(gp(C, k)) !== cfgJ(gp(srv, k)) && cfgTs[k]);
  const savePend = () => { try { const d = dirty(); if (d.length) { const v = {}, t = {}; d.forEach(k => { v[k] = gp(C, k); t[k] = cfgTs[k]; }); localStorage.setItem(CK, JSON.stringify({v, ts:t})); } else localStorage.removeItem(CK); } catch(e) {} };

  const pending = () => queued() + dirty().length;
  let syncShowT = null;
  function updateSync() {
    const n = pending(), el = $("sync-pill");
    if (!n) { clearTimeout(syncShowT); syncShowT = null; el.classList.add("hide"); return; }
    el.textContent = `${n} ${pl(n,"cambio sin subir","cambios sin subir")}`;
    el.classList.toggle("bad", failing); el.classList.toggle("mid", !failing);
    if (failing) el.classList.remove("hide");
    else if (el.classList.contains("hide") && !syncShowT) syncShowT = setTimeout(() => { syncShowT = null; if (pending()) el.classList.remove("hide"); }, 1500);
  }
  const setFail = e => { failing = true; failQuota = !!(e && e.code === "quota_exceeded"); const n = pending();
    note((failQuota ? "Se llenó el espacio de datos de tu cuenta." : "No se pudo subir a tu cuenta (sin conexión o error del servidor).") +
      ` ${n} ${pl(n,"cambio sigue guardado","cambios siguen guardados")} en este dispositivo y se ${pl(n,"subirá","subirán")} solo${pl(n,"","s")}${failQuota ? " cuando haya espacio" : " al volver la conexión"}. No cierres sesión ni borres los datos del navegador.`, true);
    updateSync(); clearTimeout(retryT); retryT = setTimeout(retry, 30000); };
  const clearFail = () => { if (failing && !pending()) { failing = false; failQuota = false; note(""); } updateSync(); };

  let draining = false;
  async function drainNow() {
    const skip = new Set();
    for (const o of Q.all()) {
      const key = o.c + "/" + o.k;
      if (skip.has(key)) continue;
      if (o.nb && o.nb > Date.now()) { skip.add(key); continue; } // aún en los 10 s de "Deshacer"
      if (!Q.has(o.q)) continue;
      const ref = refs[o.c].doc(o.k);
      try {
        const g = await ref.get();
        const cur = g && g.exists ? g.data() : null;
        if (!(cur && N(cur.editado) > o.t)) { if (o.op === "set") await ref.set(o.b); else await ref.delete(); }
      } catch (e) { setFail(e); return false; }
      Q.remove(o.q);
    }
    return true;
  }
  async function drain() {
    if (draining) return; draining = true;
    try { const ok = navigator.locks ? await navigator.locks.request("conduccion-subida", drainNow) : await drainNow(); if (ok) clearFail(); }
    finally { draining = false; scheduleDue(); refresh(); }
  }
  function scheduleDue() { clearTimeout(dueT); const nb = Q.all().map(o => o.nb).filter(x => x > Date.now()); if (nb.length) dueT = setTimeout(drain, Math.min(...nb) - Date.now() + 50); }

  const flush = () => {
    clearTimeout(flushT); flushT = null; savePend(); updateSync();
    if (!cfgLoaded) return q;
    if (!dirty().length) { clearFail(); return q; }
    q = q.catch(() => {}).then(async () => {
      // antes de subir, se lee lo que hay en el servidor: si otro dispositivo cambió el mismo ajuste después, gana ese
      const g = await base.get(); const d = g && g.exists ? g.data() : null;
      baseExists = !!(g && g.exists); srv = mergeConfig(d); srvTs = (d && d._ts) || {};
      let adopted = false;
      dirty().forEach(k => { if (N(srvTs[k]) > N(cfgTs[k])) { sp(C, k, JSON.parse(cfgJ(gp(srv, k)))); adopted = true; } });
      if (adopted) { cfgPrev = JSON.parse(JSON.stringify(C)); render(); }
      const keys = dirty(); if (!keys.length) return;
      const payload = {_ts:{}}; keys.forEach(k => { sp(payload, k, JSON.parse(cfgJ(gp(C, k)))); payload._ts[k] = cfgTs[k]; });
      const full = Object.assign(JSON.parse(JSON.stringify(C)), {_ts:Object.assign({}, srvTs, payload._ts)});
      await (baseExists ? base.update(payload).catch(e => { if (e && e.code === "invalid_argument") return base.set(full); throw e; }) : base.set(full));
      baseExists = true;
      keys.forEach(k => { if (cfgJ(gp(C, k)) === cfgJ(gp(payload, k))) { sp(srv, k, JSON.parse(cfgJ(gp(payload, k)))); srvTs[k] = payload._ts[k]; } });
    }).then(() => { savePend(); clearFail(); if (dirty().length) { clearTimeout(flushT); flushT = setTimeout(flush, 350); } }).catch(setFail);
    return q;
  };

  COLS.forEach(c => { refs[c] = base.collection(c);
    refs[c].onSnapshot(s => { raw[c] = s.docs.map(d => Object.assign({}, d.data(), {id:d.id})); overlay(c); clear(s); updateSync(); render(); },
      e => { clearTimeout(timer); note(noLee(e), true); }); });
  base.onSnapshot(s => {
    if (!cfgLoaded && !s.exists && s.metadata && s.metadata.fromCache) return; // un caché vacío no prueba que no haya datos
    const keep = dirty();
    const d = s.exists ? s.data() : null;
    baseExists = !!s.exists; srv = mergeConfig(d); srvTs = (d && d._ts) || {};
    const nc = mergeConfig(d);
    keep.forEach(k => { if (!(N(srvTs[k]) > N(cfgTs[k]))) sp(nc, k, gp(C, k)); });
    C = nc; cfgPrev = JSON.parse(JSON.stringify(C));
    const first = !cfgLoaded; cfgLoaded = true;
    clear(s); savePend(); updateSync(); render();
    if (first && dirty().length) flush();
  }, e => { clearTimeout(timer); note(noLee(e), true); });

  function retry() { drain(); if (dirty().length) flush(); }
  window.addEventListener("online", retry);
  window.addEventListener("offline", () => note("Sin conexión. Lo que registres se guarda en este dispositivo y se sube solo al volver la señal.", true));
  window.addEventListener("storage", ev => { if (ev.key === Q.key) { refresh(); drain(); } });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") { if (flushT) flush(); } else retry(); });
  window.addEventListener("pagehide", () => { savePend(); if (flushT) flush(); });
  $("sync-pill").addEventListener("click", () => note(`${pending()} ${pl(pending(),"cambio está","cambios están")} guardado${pl(pending(),"","s")} solo en este dispositivo y se ${pl(pending(),"sube","suben")} solo${pl(pending(),"","s")} al volver la conexión. Abre el dashboard al menos una vez por semana: Safari puede borrar lo guardado en el dispositivo si no lo abres en unos 7 días.`, failing));

  store = {
    save: (c, o) => { const t = Date.now(); const {id:k, ...b} = Object.assign({}, o, {editado:t});
      Q.push({q:rid("q"), c, k, op:"set", t, b:JSON.parse(JSON.stringify(b))}); refresh(); drain(); return Promise.resolve(); },
    del: (c, k) => { const t = Date.now(), op = {q:rid("q"), c, k, op:"del", t, nb:t + DEL_MS};
      Q.push(op); refresh(); scheduleDue();
      return {undo:() => { if (!Q.has(op.q)) return false; Q.remove(op.q); refresh(); return true; }}; },
    saveConfig: () => { savePend(); updateSync(); clearTimeout(flushT); flushT = setTimeout(flush, 350); return Promise.resolve(); },
    pending,
    // Trae un respaldo sin borrar nada: en cada registro y ajuste gana el cambio más reciente.
    importar: d => {
      if (!cfgLoaded) return null;
      let n = 0; const ops = [];
      COLS.forEach(c => (Array.isArray(d[c]) ? d[c] : []).forEach(x => { if (!x || !x.id) return;
        const {id:k, ...b} = x, cur = S[c].find(y => y.id === k), t = N(b.editado) || N(b.creado) || 1; if (cur && N(cur.editado) >= t) return;
        ops.push({q:rid("q"), c, k:String(k), op:"set", t, b:JSON.parse(JSON.stringify(b))}); n++; }));
      if (ops.length) Q.push(ops);
      if (d.config) { const nc = mergeConfig(d.config), ts = d.config._ts || {};
        CFG_KEYS.forEach(k => { const t = N(ts[k]) || 1; if (cfgJ(gp(nc, k)) === cfgJ(gp(C, k)) || t <= N(srvTs[k]) || t <= N(cfgTs[k])) return;
          sp(C, k, JSON.parse(cfgJ(gp(nc, k)))); cfgTs[k] = t; });
        cfgPrev = JSON.parse(JSON.stringify(C)); flush(); }
      refresh(); drain(); return n;
    },
    respaldo: () => Object.assign({app:"conduccion", creado:new Date().toISOString()}, JSON.parse(JSON.stringify(S)), {config:Object.assign(JSON.parse(JSON.stringify(C)), {_ts:Object.assign({}, srvTs, cfgTs)})})
  };
  refresh(); drain(); // al abrir la página se reintenta lo que quedó pendiente
}
function saveConfig() { stampConfig(); render(); if (store) return store.saveConfig().catch(() => {}); return Promise.resolve(); }

// ---------- hojas ----------
let lastFocus = null;
const SH_FORMS = ["sh-turno"], sheetInit = {};
function formState(id) { if (id === "sh-turno" && F) readAppVals();
  const v = [...$(id).querySelectorAll("input,select,textarea")].map(i => i.type === "checkbox" ? i.checked : i.value);
  return JSON.stringify([v, id === "sh-turno" && F ? [F.sel, F.tm, F.franja, F.estado, F.modo] : null]); }
const isOpen = id => !$(id).classList.contains("hide");
const isDirty = id => SH_FORMS.includes(id) && isOpen(id) && sheetInit[id] != null && formState(id) !== sheetInit[id];
const DK = id => "conduccion-borrador-" + id;
const editIdOf = id => F && F.t ? F.t.id : "";
function clearDraft(id) { try { localStorage.removeItem(DK(id)); } catch(e) {} }
function saveDraft(id) {
  if (!SH_FORMS.includes(id) || !isOpen(id)) return;
  if (!isDirty(id)) { clearDraft(id); return; }
  const fields = {}; $(id).querySelectorAll("input[id]").forEach(i => { if (!i.dataset.a) fields[i.id] = i.value; });
  const d = {editId:editIdOf(id), fields, F:id === "sh-turno" && F ? {sel:F.sel, vals:F.vals, tm:F.tm, franja:F.franja, estado:F.estado, franjaManual:F.franjaManual, modo:F.modo, modoManual:F.modoManual, fechaManual:F.fechaManual, gasManual:F.gasManual, fromRun:F.fromRun, otrosDe:F.otrosDe, gastos:F.gastos} : null};
  try { localStorage.setItem(DK(id), JSON.stringify(d)); } catch(e) {}
}
function restoreDraft(id) { let d = null; try { d = JSON.parse(localStorage.getItem(DK(id))); } catch(e) {}
  if (!d || (d.editId || "") !== (editIdOf(id) || "")) return;
  if (id === "sh-turno" && d.F && F) { Object.assign(F, d.F); renderGastos(); }
  Object.entries(d.fields || {}).forEach(([k, v]) => { const el = $(k); if (el) el.value = v; });
  if (id === "sh-turno") refreshForm(true);
  toast("Recuperé lo que estabas llenando."); }
function openSheet(id) { lastFocus = document.activeElement; $(id).classList.remove("hide"); document.body.style.overflow = "hidden";
  sheetInit[id] = SH_FORMS.includes(id) ? formState(id) : null;
  if (SH_FORMS.includes(id)) restoreDraft(id);
  const f = $(id).querySelector("input,button:not(.x-btn)"); if (f && window.innerWidth > 700) f.focus(); }
function closeSheet(id) { $(id).classList.add("hide"); sheetInit[id] = null; if (![...document.querySelectorAll(".sheet")].some(s => !s.classList.contains("hide"))) document.body.style.overflow = ""; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
function doneSheet(id) { clearDraft(id); closeSheet(id); if (id === "sh-epoca") PER = null; }
function tryClose(id, backdrop) {
  if (isDirty(id) || (id === "sh-epoca" && perDirty())) {
    if (backdrop) { toast("Tienes cambios sin guardar. Toca Guardar o Cancelar."); return; }
    askDiscard(() => doneSheet(id)); return;
  }
  doneSheet(id);
}
// confirmación dentro de la página (más clara que las ventanas del navegador)
function askConfirm(o) {
  const d = $("sh-confirm"); $("cf-t").textContent = o.title; $("cf-p").textContent = o.text || "";
  $("cf-yes").textContent = o.yesLabel || "Sí"; $("cf-no").textContent = o.noLabel || "Cancelar";
  d.classList.remove("hide");
  const done = ok => { d.classList.add("hide"); if (ok) o.yes(); };
  $("cf-yes").onclick = () => done(true); $("cf-no").onclick = () => { done(false); if (o.no) o.no(); };
  d.onclick = e => { if (e.target === d) done(false); };
  $("cf-no").focus();
}
function askDiscard(yes) { askConfirm({title:"¿Descartar los cambios sin guardar?", text:"Lo que escribiste en esta ventana se perderá.", yesLabel:"Descartar", noLabel:"Seguir editando", yes}); }
document.addEventListener("click", e => {
  const c = e.target.closest("[data-close]"); if (c) { tryClose(c.closest(".sheet").id, false); return; }
  if (e.target.classList && e.target.classList.contains("sheet") && e.target.id !== "sh-confirm") tryClose(e.target.id, true);
});
document.addEventListener("keydown", e => { if (e.key !== "Escape") return; if (!$("sh-confirm").classList.contains("hide")) { $("cf-no").click(); return; } document.querySelectorAll(".sheet:not(.hide)").forEach(s => tryClose(s.id, false)); });
["input","change"].forEach(ev => document.addEventListener(ev, e => { const sh = e.target.closest && e.target.closest(".sheet"); if (sh) saveDraft(sh.id); }));
document.addEventListener("click", e => { const sh = e.target.closest && e.target.closest(".sheet"); if (sh) setTimeout(() => saveDraft(sh.id), 0); });
window.addEventListener("pagehide", () => SH_FORMS.forEach(saveDraft));
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") SH_FORMS.forEach(saveDraft); });

// ---------- formulario de turno ----------
let F = null;
function openTurno(t, pre) {
  const last = sortT(S.turnos).slice(-1)[0];
  const actIds = C.apps.filter(a => a.activa).map(a => a.id);
  let sel = t ? (t.apps || []).map(a => a.app) : (last ? (last.apps || []).map(a => a.app).filter(id => actIds.includes(id)) : []);
  if (!sel.length && actIds.length) sel = [actIds[0]];
  const vals = {}; (t ? t.apps : []).forEach(a => vals[a.app] = {ingreso:mVal(a.ingreso), viajes:a.viajes === "" || a.viajes == null ? "" : String(a.viajes), pct:a.pct});
  F = {t, sel, vals, tm:t ? (t.tiempo || (t.inicio && t.fin ? "rango" : "horas")) : "rango", franja:t ? t.franja || "" : "", estado:t ? t.estado || "bien" : "bien", franjaManual:!!t, modo:t ? epTurno(t) : epocaDe(today()), modoManual:!!t, fechaManual:!!t};
  $("t-title").textContent = t ? "Editar turno" : "Registrar turno";
  $("t-fecha").value = t ? t.fecha : today();
  // registras al terminar: la hora de fin arranca en "ahora"
  $("t-ini").value = t ? t.inicio || "" : ""; $("t-fin").value = t ? t.fin || "" : nowHM();
  $("t-pausa").value = t && N(t.pausa) ? String(N(t.pausa)) : "";
  $("t-horas").value = t && F.tm === "horas" ? String(ND(t.horas)).replace(".", ",") : "";
  $("t-gas").value = t ? mVal(t.gasolina) : ""; $("t-otros").value = t ? mVal(t.otros) : "";
  F.gastos = t && Array.isArray(t.gastos) && t.gastos.length ? t.gastos.map(g => Object.assign({c:g.c || "", v:N(g.v)}, g.de ? {de:g.de} : {})) : t && N(t.otros) ? [{c:"Otros gastos", v:N(t.otros)}] : []; renderGastos(); $("t-km").value = t && N(t.km) ? fmtN(N(t.km)) : "";
  $("t-kmi").value = t && N(t.kmIni) ? fmtN(N(t.kmIni)) : ""; $("t-kmf").value = t && N(t.kmFin) ? fmtN(N(t.kmFin)) : ""; $("t-odo-st").textContent = "";
  $("t-rayi").value = t ? rayTxt(t.rayasIni) : ""; $("t-rayf").value = t ? rayTxt(t.rayasFin) : "";
  F.gasManual = !!(t && N(t.gasolina) && !t.gasAuto); F.fromRun = false; F.otrosDe = t && t.otrosDe ? t.otrosDe : "efectivo";
  $("t-ef").value = t && t.reparto ? mVal(t.reparto.efectivo) : ""; $("t-bk").value = t && t.reparto ? mVal(t.reparto.banco) : "";
  const Lg = lugares(), uno = sel.length === 1 && sel[0] === "didi";
  F.edOk = !!(t && Lg && uno && esUltimoTurno(t) && N(t.creado) > N(C.caja.desde));  // editar el último turno de solo DiDi: mismo manejo que al registrar (saldo + efectivo + transferencia)
  $("t-sdd").value = F.edOk ? (Lg.didi === 0 ? "0" : mVal(Math.abs(Lg.didi))) : ""; F.sddSg = F.edOk && Lg.didi < 0 ? -1 : 1; F.ingManual = !!t && !F.edOk; F.ingShow = false; setSeg("t-sdd-sg", String(F.sddSg)); sddHint();
  if (!t && pre) { $("t-fecha").value = pre.fecha; $("t-ini").value = pre.inicio; $("t-fin").value = pre.fin; F.fechaManual = true; F.modo = epocaDe(pre.fecha); F.fromRun = true;
    if (pre.kmIni) $("t-kmi").value = fmtN(pre.kmIni); if (pre.kmFin) $("t-kmf").value = fmtN(pre.kmFin);
    $("t-rayi").value = rayTxt(pre.rayasIni); $("t-rayf").value = rayTxt(pre.rayasFin); kmSync(); gasAuto(); }
  $("t-del").classList.toggle("hide", !t); $("t-err").textContent = "";
  refreshForm(true); openSheet("sh-turno");
}
function readAppVals() { document.querySelectorAll("#t-appf input[data-a]").forEach(i => { (F.vals[i.dataset.a] = F.vals[i.dataset.a] || {})[i.dataset.k] = i.value; }); }
function refreshForm(rebuild) {
  if (!F) return;
  const ids = C.apps.filter(a => a.activa || F.sel.includes(a.id)).map(a => a.id);
  $("t-apps").innerHTML = ids.map(id => `<button type="button" class="chip-t" data-tapp="${esc(id)}" aria-pressed="${F.sel.includes(id)}" style="--ac:${esc(appColor(id))}"><i></i>${esc(appName(id))}</button>`).join("") || `<span class="hint">Activa una app en Configuración.</span>`;
  if (rebuild) {
    const solo = F.sel.length === 1;
    $("t-appf").innerHTML = ids.filter(id => F.sel.includes(id)).map(id => { const v = F.vals[id] || {};
      return `<div class="appf ${solo ? "solo" : ""}" style="--ac:${esc(appColor(id))}">${solo ? "" : `<div class="appf-h"><i></i>${esc(appName(id))}</div>`}
        <div class="g2" style="${solo ? "margin-top:12px" : ""}"><div><label for="ti-${esc(id)}">${solo ? "Ingreso que muestra " + esc(appName(id)) : "Ingreso"}</label><input class="inp money" id="ti-${esc(id)}" data-a="${esc(id)}" data-k="ingreso" inputmode="numeric" placeholder="$0" value="${esc(v.ingreso || "")}"></div>
        <div><label for="tv-${esc(id)}">Viajes</label><input class="inp" id="tv-${esc(id)}" data-a="${esc(id)}" data-k="viajes" inputmode="numeric" placeholder="0" value="${esc(v.viajes || "")}"></div></div></div>`; }).join("");
  }
  sddAuto();
  $("t-rango").classList.toggle("hide", F.tm !== "rango"); $("t-horas-w").classList.toggle("hide", F.tm !== "horas");
  $("t-tm-link").textContent = F.tm === "rango" ? "Solo sé cuántas horas trabajé" : "Prefiero poner a qué hora empecé y terminé";
  $("t-modo-h").textContent = `Cuenta en ${MODOL[F.modo].toLowerCase()}, según tus fechas.`;
  const fr = C.modos[F.modo].franjas.filter(f => f.ini && f.fin);
  $("t-hab").innerHTML = F.tm === "rango" && fr.length ? fr.map((f, i) => `<button type="button" class="chip-t sm" data-hab="${i}" aria-pressed="${$("t-ini").value === f.ini && $("t-fin").value === f.fin}">${esc(f.nombre || "Horario")} ${esc(f.ini)}–${esc(f.fin)}</button>`).join("") : "";
  if (F.tm === "rango") F.franja = franjaMayor($("t-ini").value, $("t-fin").value);
  $("t-franja-w").classList.toggle("hide", F.tm !== "horas");
  setSeg("t-franja", F.franja); setSeg("t-est", F.estado);
  const d = draft(), c = calc(d);
  // duración clara del turno
  const ini = $("t-ini").value, fin = $("t-fin").value, pa = N($("t-pausa").value), dur = $("t-dur");
  let dTxt = "", warn = false;
  if (F.tm === "horas") dTxt = d.horas > 0 ? `<b>${hm(d.horas)} conectado</b>` : "Escribe cuántas horas estuviste conectado.";
  else if (!ini || !fin) dTxt = !ini && !fin ? "Pon a qué hora empezaste y a qué hora terminaste." : !ini ? "Falta la hora en que empezaste." : "Falta la hora en que terminaste.";
  else if (ini === fin) { dTxt = "La hora de inicio y la de fin son iguales."; warn = true; }
  else { const tot = horasRango(ini, fin), cruza = fin < ini, f0 = $("t-fecha").value || today();
    dTxt = `<b>${hm(d.horas)} conectado</b> · empezaste el ${esc(fD(f0))} a las ${esc(ini)} y terminaste ${cruza ? `el ${esc(fD(addD(f0, 1)))} ` : ""}a las ${esc(fin)}${pa ? ` · descontando ${pa} min de pausa` : ""} · horario: ${FRL[F.franja].toLowerCase()}`;
    if (tot > 14) { dTxt += ". Revisa: son más de 14 horas."; warn = true; }
    if (pa / 60 >= tot) { dTxt = "La pausa es más larga que el turno."; warn = true; } }
  dur.innerHTML = dTxt; dur.classList.toggle("warn", warn);
  const hTxt = c.horas > 0 ? hrs(c.horas) : "sin horas";
  $("t-prev").className = "preview" + (c.neta < 0 ? " warn" : "");
  { const cel = (k, v, hl) => `<div class="${hl ? "hl" : ""}"><span>${k}</span><b>${v}</b></div>`;
    const cells = [cel("Horas", hTxt), cel("Neta por hora", c.horas > 0 ? money(c.neta / c.horas) : "—", 1), cel("Ingreso", money(c.ing))]
      .concat(c.com ? [cel("Comisiones", money(c.com))] : []).concat(c.des ? [cel("Desgaste", money(c.des))] : [])
      .concat(c.km ? [cel("Km", fmtN(c.km)), cel("Pago por km", money(c.ingKm)), cel("Neta por km", money(c.netaKm), 1)] : []);
    $("t-prev").innerHTML = `<div>Ganancia neta del turno</div><div class="big">${money(c.neta)}</div><div class="tr-grid">${cells.join("")}</div>`; }
  { const e = c.km ? reponerDe(c.km, d.gasolina, d.fecha) : null;
    $("t-rep").innerHTML = e ? `<div class="rep-box"><span class="rep-ic">${IFUEL_S}</span><span>Para reponer lo que gastaste, tanquea ≈ <b>${dec2(e.gal)} gal</b><br><b class="rep-v">≈ ${money(e.pesos)}</b></span></div>` : ""; }
  gasHint(d); plataHint(d, c);
}
function draft() {
  readAppVals();
  const tm = F.tm, ini = $("t-ini").value, fin = $("t-fin").value, pausa = tm === "rango" ? N($("t-pausa").value) : 0;
  const horas = tm === "rango" ? (ini && fin && ini !== fin ? Math.max(0, horasRango(ini, fin) - pausa / 60) : 0) : ND($("t-horas").value);
  const old = F.t ? Object.fromEntries((F.t.apps || []).map(a => [a.app, a])) : {};
  return {fecha:$("t-fecha").value, franja:F.franja, tiempo:tm, inicio:tm === "rango" ? ini : "", fin:tm === "rango" ? fin : "", pausa, horas:Math.round(horas * 100) / 100,
    gasolina:N($("t-gas").value), otros:N($("t-otros").value), gastos:(F.gastos || []).filter(g => N(g.v) > 0).map(g => Object.assign({c:(g.c || "").trim() || "Otro", v:N(g.v)}, g.de ? {de:g.de} : {})), km:N($("t-km").value), kmIni:N($("t-kmi").value), kmFin:N($("t-kmf").value), rayasIni:rayVal($("t-rayi").value), rayasFin:rayVal($("t-rayf").value), reparto:{efectivo:N($("t-ef").value), banco:N($("t-bk").value)}, otrosDe:F.otrosDe || "efectivo", gasAuto:!F.gasManual && N($("t-gas").value) > 0, estado:F.estado,
    apps:C.apps.map(a => a.id).concat(Object.keys(old)).filter((id, i, arr) => arr.indexOf(id) === i && F.sel.includes(id)).map(id => { const v = F.vals[id] || {};
      return {app:id, ingreso:N(v.ingreso), viajes:N(v.viajes), pct:old[id] && old[id].pct != null ? ND(old[id].pct) : ND((appById(id) || {}).com)}; }),
    desKm:F.t && F.t.desKm != null ? N(F.t.desKm) : N(C.desgasteKm),
    modo:F.modo, creado:F.t ? F.t.creado || Date.now() : Date.now()};
}
$("t-apps").addEventListener("click", e => { const b = e.target.closest("[data-tapp]"); if (!b) return; readAppVals();
  const id = b.dataset.tapp; F.sel = F.sel.includes(id) ? F.sel.filter(x => x !== id) : F.sel.concat(id); refreshForm(true); });
$("t-tm-link").addEventListener("click", () => { F.tm = F.tm === "rango" ? "horas" : "rango"; refreshForm(false); });
// si cruzaste la medianoche y registras de madrugada, el turno empezó ayer
function autoFecha() {
  if (!F || F.t || F.fechaManual || F.tm !== "rango") return;
  const ini = $("t-ini").value, fin = $("t-fin").value;
  $("t-fecha").value = ini && fin && fin < ini && nowHM() < ini ? addD(today(), -1) : today();
  F.modo = epocaDe($("t-fecha").value);
}
document.querySelectorAll("[data-now]").forEach(b => b.addEventListener("click", () => { const el = $(b.dataset.now); el.value = nowHM(); el.dispatchEvent(new Event("change", {bubbles:true})); el.dispatchEvent(new Event("input", {bubbles:true})); }));
$("t-fin").addEventListener("change", () => { autoFecha(); refreshForm(false); });
$("t-fecha").addEventListener("change", () => { if (!F) return; F.fechaManual = true; F.modo = epocaDe($("t-fecha").value || today()); refreshForm(false); });
$("t-franja").addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (!b) return; F.franja = b.dataset.v; refreshForm(false); });
$("t-est").addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (!b) return; F.estado = b.dataset.v; refreshForm(false); });
$("t-hab").addEventListener("click", e => { const b = e.target.closest("[data-hab]"); if (!b) return; const f = C.modos[F.modo].franjas.filter(x => x.ini && x.fin)[+b.dataset.hab]; if (!f) return;
  $("t-ini").value = f.ini; $("t-fin").value = f.fin; autoFecha(); refreshForm(false); });
$("t-ini").addEventListener("change", () => { autoFecha(); refreshForm(false); });
$("sh-turno").addEventListener("input", e => { const id = e.target.id;
  if (e.target.classList.contains("money") || ["t-km","t-pausa","t-kmi","t-kmf"].includes(id)) moneyFmtInput(e.target);
  if (!F) return;
  if (id === "t-gas") F.gasManual = !!e.target.value;
  if (e.target.dataset && e.target.dataset.k === "ingreso") F.ingManual = true;
  if (id === "t-kmi" || id === "t-kmf") kmSync();
  if (id === "t-kmi" || id === "t-kmf" || id === "t-km") gasAuto();
  refreshForm(false); });
// saldo DiDi: lo escribes tú en cada turno y el dashboard lo toma como el saldo real
// con solo DiDi: ingreso del turno = efectivo + transferencia + lo que cambió el saldo (el saldo final ya trae descontada la suscripción)
const kTurno = x => x.fecha + "|" + String(N(x.creado)).padStart(16, "0");
const esUltimoTurno = t => S.turnos.every(x => x.id === t.id || kTurno(x) <= kTurno(t));
// de dónde salió cada gasto de un turno guardado (la suscripción siempre sale del saldo DiDi)
const gPagos = t => Array.isArray(t.gastos) && t.gastos.length ? t.gastos.map(g => ({de:g.de || t.otrosDe || "efectivo", v:N(g.v)}))
  : N(t.otros) ? [{de:t.otrosDe || "efectivo", v:N(t.otros)}] : [];
const gDidiForm = () => F ? (F.gastos || []).filter(g => (g.de || F.otrosDe) === "didi").reduce((x, g) => x + N(g.v), 0) : 0;
// gastos del turno: una línea por gasto; la suma va a "otros"
function gastosSync() { const tot = (F.gastos || []).reduce((x, g) => x + N(g.v), 0);
  $("t-otros").value = tot ? mVal(tot) : ""; const el = $("t-gtot");
  el.classList.toggle("hide", (F.gastos || []).length < 2); el.innerHTML = `Total de gastos: <b>${money(tot)}</b>`; }
function renderGastos() { if (!F) return; if (!F.gastos) F.gastos = [];
  setHTML($("t-gl"), F.gastos.map((g, i) => `<div class="gl-row" data-gi="${i}"><input class="inp" data-gc placeholder="¿En qué?" value="${esc(g.c || "")}" autocomplete="off" maxlength="40" aria-label="Concepto del gasto">
    <input class="inp money" data-gv inputmode="numeric" placeholder="$0" value="${N(g.v) ? mVal(g.v) : ""}" aria-label="Valor del gasto"><button type="button" class="x" data-gx aria-label="Quitar gasto">×</button>${g.de === "didi" ? `<small class="gl-de">Se descuenta del saldo DiDi</small>` : ""}</div>`).join(""));
  gastosSync(); }
$("t-gadd").addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (!b || !F) return;
  (F.gastos = F.gastos || []).push(Object.assign({c:b.dataset.c, v:N(b.dataset.v)}, b.dataset.de ? {de:b.dataset.de} : {})); renderGastos();
  const rows = document.querySelectorAll("#t-gl .gl-row"), last = rows[rows.length - 1]; if (last) (b.dataset.c ? last.querySelector("[data-gv]") : last.querySelector("[data-gc]")).focus(); refreshForm(false); });
$("t-gl").addEventListener("input", e => { const r = e.target.closest("[data-gi]"); if (!r || !F) return; const g = F.gastos[+r.dataset.gi]; if (!g) return;
  if (e.target.hasAttribute("data-gc")) g.c = e.target.value; else { moneyFmtInput(e.target); g.v = N(e.target.value); } gastosSync(); });
$("t-gl").addEventListener("click", e => { const x = e.target.closest("[data-gx]"); if (!x || !F) return; F.gastos.splice(+x.closest("[data-gi]").dataset.gi, 1); renderGastos(); refreshForm(false); });
function sddHint() { const L = lugares(), w = $("t-sdd-w"); w.classList.toggle("hide", !L); if (!L) return;
  if (F) F.sddAntes = L.didi - (F.edOk ? repartoDe(F.t).didi - gPagos(F.t).filter(g => g.de === "didi").reduce((x, g) => x + g.v, 0) : 0);  // al editar, "antes" no cuenta lo que este mismo turno ya sumó al saldo
  sddAuto(); }
function sddAuto() { const h = $("t-sdd-h"); if (!F || !lugares()) return;
  const antes = N(F.sddAntes), raw = $("t-sdd").value.trim(), base = `Antes de este turno el dashboard tenía <b>${money(antes)}</b> en el saldo DiDi.`;
  const solo = F.sel.length === 1 && F.sel[0] === "didi" && (!F.t || F.edOk), ii = $("ti-didi");
  // con solo DiDi el ingreso sale del saldo: el campo de ingreso se esconde (se puede abrir si prefieres escribirlo)
  F.autoIng = solo; if (ii && ii.parentElement) ii.parentElement.classList.toggle("hide", solo && !F.ingShow);
  const link = solo && !F.ingShow ? ` <button type="button" class="linkbtn" id="t-ing-show">Prefiero escribir el ingreso</button>` : "";
  if (raw === "") { h.innerHTML = base + (solo ? " Pon el saldo que ves y el ingreso del turno se calcula solo." + link : ""); return; }
  const nuevo = N(raw) * (F.sddSg === -1 ? -1 : 1);
  if (!solo) { h.innerHTML = base + " Queda el saldo que escribiste."; return; }
  const ef = N($("t-ef").value), bk = N($("t-bk").value), cam = Math.max(0, nuevo) - Math.max(0, antes), gd = gDidiForm(), ing = Math.round(ef + bk + cam + gd);  // solo cuenta el saldo libre: una deuda negativa no es plata
  if (ii && !F.ingManual) { ii.value = mVal(Math.max(0, ing)); readAppVals(); }
  h.innerHTML = `${base}<br>Ingreso = efectivo ${money(ef)} + transferencia ${money(bk)} + saldo libre ${cam < 0 ? "−" : "+"}${money(Math.abs(cam))}${gd ? ` + gastos pagados con el saldo ${money(gd)}` : ""} = <b>${money(Math.max(0, ing))}</b>.`
    + (antes < 0 ? ` Los ${money(-antes)} que estaban en negativo no cuentan como ganancia.` : "")
    + (ing < 0 ? " El saldo bajó más de lo que recibiste, así que el ingreso queda en $0." : "") + (F.ingManual ? " Escribiste otro ingreso y lo dejé como está." : "") + link; }
$("t-sdd-h").addEventListener("click", e => { if (!e.target.closest("#t-ing-show") || !F) return; F.ingShow = true; refreshForm(false); const i = $("ti-didi"); if (i) i.focus(); });
$("t-sdd").addEventListener("input", e => moneyFmtInput(e.target));
$("t-sdd-sg").addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (!b || !F) return; F.sddSg = +b.dataset.v; setSeg("t-sdd-sg", b.dataset.v); refreshForm(false); });
$("t-save").addEventListener("click", async () => {
  const d = draft(), err = $("t-err");
  if (!d.fecha) return err.textContent = "Falta la fecha.";
  if (!d.apps.length) return err.textContent = "Marca al menos una app.";
  if (F.autoIng && !F.ingShow && $("t-sdd").value.trim() === "" && lugares()) return err.textContent = "Pon el saldo DiDi que ves en la app, o toca «Prefiero escribir el ingreso».";
  if (!(d.horas > 0)) return err.textContent = F.tm === "rango" ? "Pon a qué hora empezaste y a qué hora terminaste." : "Pon las horas conectado.";
  if (d.horas > 24) return err.textContent = "Revisa las horas: pasan de 24.";
  if (d.kmIni && d.kmFin && d.kmFin < d.kmIni) return err.textContent = "El kilometraje al terminar es menor que al empezar. Revísalo.";
  { const c0 = calc(d), rec = c0.ing - c0.com, rp = N(d.reparto.efectivo) + N(d.reparto.banco);
    if (rp > rec + 0.5 && !(F.autoIng && !F.ingShow)) return err.textContent = `En efectivo y transferencia pusiste ${money(rp)}, más de lo que te pagaron (${money(rec)}).`; }
  { const tot = N(C.carro.rayasTotal); if (tot && ((d.rayasIni !== "" && d.rayasIni > tot) || (d.rayasFin !== "" && d.rayasFin > tot))) return err.textContent = `Tu tablero tiene ${tot} rayas con el tanque lleno. Revisa las rayas.`; }
  if (F.tm === "rango") d.franja = franjaMayor(d.inicio, d.fin);
  if (!d.franja) return err.textContent = "Elige en qué horario fue.";
  if (!store) return err.textContent = "Todavía se están cargando tus datos. Intenta en unos segundos.";
  const o = Object.assign({id:F.t ? F.t.id : rid("t")}, d);
  const b = $("t-save"); b.disabled = true;
  const sdd = $("t-sdd").value.trim() !== "" ? N($("t-sdd").value) * (F.sddSg === -1 ? -1 : 1) : null;
  const fin = F.fromRun, ge = N(o.km) > 0 ? reponerDe(o.km, o.gasolina, o.fecha) : null; // lo mismo que viste en el registro
  try { await store.save("turnos", o); doneSheet("sh-turno"); F = null; if (fin && C.enCurso) { C.enCurso = null; saveConfig(); }
    if (sdd != null && C.caja) { const L = lugares(); if (L) { C.caja = Object.assign({}, C.caja, {didi:N(C.caja.didi) + (sdd - L.didi)}); saveConfig(); } }
    const rp = porReponer();
    toast((o.modo === VEN() ? "Turno guardado." : `Turno guardado en ${MODOL[o.modo].toLowerCase()}.`) + (ge ? ` Tanquea ≈ ${dec2(ge.gal)} gal (≈ ${money(ge.pesos)}) por este turno` + (rp.gal && rp.gal > ge.gal + 0.01 ? `; desde tu último tanqueo van ≈ ${dec2(rp.gal)} gal.` : ".") : "")); }
  catch (e) { err.textContent = "No se pudo guardar. Inténtalo de nuevo."; }
  finally { b.disabled = false; }
});
$("t-del").addEventListener("click", () => { if (!F || !F.t || !store) return;
  const h = store.del("turnos", F.t.id); doneSheet("sh-turno"); F = null; undoToast("Turno borrado.", () => { if (h.undo()) toast("Turno recuperado."); }); });

// ---------- kilometraje, gasolina, acumulado e IA ----------
const IFUEL_S = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V5a1.5 1.5 0 0 1 1.5-1.5h7A1.5 1.5 0 0 1 14 5v15M3 20h12M4 10h10"/><path d="M14 8h2.5a1.5 1.5 0 0 1 1.5 1.5V16a1.5 1.5 0 0 0 3 0V8.5L18.5 6"/></svg>';
const ICAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
const IPLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
const ponIni = (b, ic, t, c) => { b.className = "qbtn " + c; b.title = t; b.setAttribute("aria-label", t); setHTML(b, `<span class="qi">${ic}</span>`); };
const ISTOP = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>';
const ISPARK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>';
const dec1 = x => (Math.round(x * 10) / 10).toLocaleString("es-CO", {maximumFractionDigits:1});
const dec2 = x => (Math.round(x * 100) / 100).toLocaleString("es-CO", {maximumFractionDigits:2});
const galDe = t => ND(t.galones) > 0 ? ND(t.galones) : (N(t.precio) > 0 ? N(t.pesos) / N(t.precio) : 0);
const ordTq = (a, b) => a.fecha !== b.fecha ? (a.fecha < b.fecha ? -1 : 1) : (a.hora || "") !== (b.hora || "") ? ((a.hora || "") < (b.hora || "") ? -1 : 1) : N(a.creado) - N(b.creado);
const tanqOrd = () => S.tanqueos.slice().sort(ordTq);
const rayVal = v => String(v == null ? "" : v).trim() === "" ? "" : Math.max(0, ND(v));
const rayTxt = v => v === "" || v == null ? "" : String(v).replace(".", ",");
const hayRay = v => v !== "" && v != null && isFinite(ND(v));
function tanqueInfo() { const k = C.carro || {}, cap = ND(k.tanqueGal) || ND(k.tanqueIA), tot = N(k.rayasTotal); return cap > 0 && tot > 0 ? {cap, tot, gpr:cap / tot} : null; }
// eventos del tanque ordenados por kilometraje: lecturas de rayas (turnos) y tanqueos
function eventosTanque() {
  const ev = [];
  // con el mismo kilometraje manda la hora: fin de un turno, tanqueo y el siguiente turno pueden marcar lo mismo
  S.turnos.forEach(t => { if (N(t.kmIni) && hayRay(t.rayasIni)) ev.push({km:N(t.kmIni), ray:ND(t.rayasIni), o:0, ts:t.fecha + " " + (t.inicio || "00:00")});
    if (N(t.kmFin) && hayRay(t.rayasFin)) ev.push({km:N(t.kmFin), ray:ND(t.rayasFin), o:2, ts:(t.inicio && t.fin && t.fin < t.inicio ? addD(t.fecha, 1) : t.fecha) + " " + (t.fin || "23:59")}); });
  if (C.enCurso && N(C.enCurso.kmIni) && hayRay(C.enCurso.rayasIni)) ev.push({km:N(C.enCurso.kmIni), ray:ND(C.enCurso.rayasIni), o:0, ts:C.enCurso.fecha + " " + C.enCurso.inicio});
  S.tanqueos.forEach(t => { if (N(t.km) && galDe(t) > 0) ev.push({km:N(t.km), add:galDe(t), lleno:!!t.lleno, ray:hayRay(t.rayasAntes) ? ND(t.rayasAntes) : null, o:1, ts:t.fecha + " " + (t.hora || "12:00")}); });
  return ev.sort((a, b) => a.km - b.km || (a.ts < b.ts ? -1 : a.ts > b.ts ? 1 : a.o - b.o));
}
// consumo con las rayas: lo que había + lo que echaste − lo que quedó, entre lecturas; se suma en un tramo largo para que el error de las rayas pese poco
function consumoRayas() {
  const ti = tanqueInfo(); if (!ti) return null;
  const seg = []; let last = null, added = 0;
  eventosTanque().forEach(e => {
    let before = null, after = null;
    if (e.add == null) before = after = e.ray * ti.gpr;
    else if (e.ray != null) { before = e.ray * ti.gpr; after = e.lleno ? ti.cap : Math.min(ti.cap, before + e.add); }
    else if (e.lleno) { before = Math.max(0, ti.cap - e.add); after = ti.cap; }
    if (before == null) { added += e.add; return; }
    if (last && e.km > last.km) seg.push({km:e.km - last.km, used:last.lv + added - before});
    last = {km:e.km, lv:after}; added = 0;
  });
  let km = 0, used = 0, n = 0;
  for (let i = seg.length - 1; i >= 0 && km < 600; i--) { km += seg[i].km; used += seg[i].used; n++; }
  if (km < 80 || used < 1.5) return null;
  const kmg = km / used; return kmg >= 8 && kmg <= 150 ? {kmg, km, used, n} : null;
}
// cuánto hay en el tanque ahora: la última lectura, más lo que echaste, menos lo que has recorrido
function nivelAhora(kmg) {
  const ti = tanqueInfo(); if (!ti) return null;
  let lv = null, km = null, desde = null;
  eventosTanque().forEach(e => {
    if (lv != null && kmg && e.km > km) lv = Math.max(0, lv - (e.km - km) / kmg);
    if (e.add == null) { lv = e.ray * ti.gpr; desde = "lectura"; }
    else if (e.ray != null) lv = e.lleno ? ti.cap : Math.min(ti.cap, e.ray * ti.gpr + e.add);
    else if (e.lleno) lv = ti.cap;
    else if (lv != null) lv = Math.min(ti.cap, lv + e.add);
    km = e.km;
  });
  if (lv == null) return null;
  const u = ultimoOdo(); if (u && kmg && u.km > km) lv = Math.max(0, lv - (u.km - km) / kmg);
  return {gal:lv, rayas:lv / ti.gpr, ti};
}

// consumo: de tanque lleno a tanque lleno (lo que entra en el segundo llenado, más lo que pusiste en medio, es lo que gastaste)
function consumo() {
  const L = S.tanqueos.filter(t => N(t.km) > 0 && galDe(t) > 0).sort((a, b) => N(a.km) - N(b.km) || ordTq(a, b));
  const ints = []; let last = null, gal = 0;
  L.forEach(t => { if (last) gal += galDe(t);
    if (t.lleno) { if (last && N(t.km) > N(last.km) && gal > 0) ints.push({km:N(t.km) - N(last.km), gal, desde:last.fecha, hasta:t.fecha}); last = t; gal = 0; } });
  let kmg = null, tipo = "", detalle = "", corto = "";
  const use = ints.slice(-3);
  if (use.length) { const k = use.reduce((x, i) => x + i.km, 0), g = use.reduce((x, i) => x + i.gal, 0); kmg = k / g; tipo = "medido";
    corto = "medido con tus tanqueos"; detalle = `medido con ${use.length} ${pl(use.length,"tanque lleno","tanques llenos")}, ${fmtN(k)} km`; }
  const cr = !kmg ? consumoRayas() : null;
  if (cr) { kmg = cr.kmg; tipo = "rayas"; corto = "medido con las rayas"; detalle = `medido con las rayas del tablero en ${fmtN(cr.km)} km (se afina con cada tanqueo)`; }
  else if (!kmg && L.length >= 3) { const k = N(L[L.length - 1].km) - N(L[0].km), g = L.slice(1).reduce((x, t) => x + galDe(t), 0);
    if (k > 0 && g > 0) { kmg = k / g; tipo = "aprox"; corto = "aproximado con tus tanqueos"; detalle = `aproximado con ${L.length} tanqueos (falta llenar el tanque dos veces para medirlo exacto)`; } }
  const medido = kmg ? {kmg, tipo, detalle, corto} : null, ref = ND(C.carro.kmgRef);
  if (ref > 0 && !(medido && C.carro.kmgUsar === "medido")) { kmg = ref; tipo = "ref"; corto = "tu referencia"; detalle = medido ? `tu referencia; ya hay un consumo medido de ${dec1(medido.kmg)} km/gal esperando tu aprobación` : "tu referencia"; }
  if (!kmg && ND(C.carro.kmgIA) > 0) { kmg = ND(C.carro.kmgIA); tipo = "ia"; corto = "estimado por la IA"; detalle = "estimado por la IA según tu carro, hasta que tus tanqueos lo midan"; }
  const T = tanqOrd().filter(t => N(t.precio) > 0);
  const precio = T.length ? N(T[T.length - 1].precio) : null, precioAnt = T.length > 1 ? N(T[T.length - 2].precio) : null;
  const pu = precio || N(C.carro.precioRef) || null;
  return {kmg, tipo, detalle, corto, ints, precio, precioAnt, porKm:kmg && pu ? pu / kmg : null, medido};
}
// el precio del galón cambia: se usa el del último tanqueo hasta ese día (o el último que haya)
function precioEn(fecha) { const all = tanqOrd().filter(t => N(t.precio) > 0);
  if (!all.length) return N(C.carro.precioRef) > 0 ? {precio:N(C.carro.precioRef), fecha:"", ref:true} : null;
  const hasta = fecha ? all.filter(t => t.fecha <= fecha) : all, x = (hasta.length ? hasta : all).slice(-1)[0]; return {precio:N(x.precio), fecha:x.fecha}; }
function gasEstim(km, fecha) { const c = consumo(), p = precioEn(fecha); if (!(km > 0) || !c.kmg || !p) return null; const gal = km / c.kmg; return {gal, pesos:gal * p.precio, c, p}; }
function ultimoOdo() {
  const xs = [];
  S.turnos.forEach(t => { if (N(t.kmFin)) xs.push({km:N(t.kmFin), fecha:t.fecha}); else if (N(t.kmIni)) xs.push({km:N(t.kmIni), fecha:t.fecha}); });
  S.tanqueos.forEach(t => { if (N(t.km)) xs.push({km:N(t.km), fecha:t.fecha}); });
  if (C.enCurso && N(C.enCurso.kmIni)) xs.push({km:N(C.enCurso.kmIni), fecha:C.enCurso.fecha});
  return xs.sort((a, b) => b.km - a.km)[0] || null;
}
// lo que hay que reponer por un turno es la gasolina que se le descontó; si no tiene, se calcula con los km
function reponerDe(km, gasolina, fecha) { const p = precioEn(fecha);
  if (N(gasolina) > 0 && p) return {gal:N(gasolina) / p.precio, pesos:N(gasolina)};
  const e = gasEstim(N(km), fecha); return e ? {gal:e.gal, pesos:Math.round(e.pesos / 100) * 100} : null; }
// el primer tanqueo que vino después de ese turno (el que lo cubre)
const tanqDe = t => tanqOrd().find(q => !(t.fecha > q.fecha || (t.fecha === q.fecha && (t.inicio || "") >= (q.hora || ""))));
function porReponer() {
  const T = tanqOrd(), last = T[T.length - 1] || null;
  // el turno empezó después de ese tanqueo (sin tanqueo: todos cuentan)
  const desde = (q, t) => !q || t.fecha > q.fecha || (t.fecha === q.fecha && (t.inicio || "") >= (q.hora || ""));
  const ec = C.enCurso, TL = S.turnos.slice();
  if (ec && ec.terminado && N(ec.kmIni) && N(ec.kmFin) > N(ec.kmIni) && !S.turnos.some(t => t.fecha === ec.fecha && t.inicio === ec.inicio))
    TL.push({fecha:ec.fecha, inicio:ec.inicio, fin:ec.fin || "", km:N(ec.kmFin) - N(ec.kmIni), gasolina:0, pend:true});  // turno cerrado, aún sin plata: con los km ya se sabe cuánto tanquear
  const suma = list => { let km = 0, gal = 0, pesos = 0, ok = false, n = 0;
    list.forEach(t => { if (N(t.km) > 0) n++; km += N(t.km); const r = N(t.km) > 0 ? reponerDe(t.km, t.gasolina, t.fecha) : null; if (r) { gal += r.gal; pesos += r.pesos; ok = true; } });
    return {km, n, gal, pesos, ok}; };
  // lo que no repusiste en un tanqueo (pagaste menos de lo gastado y no llenaste el tanque) se arrastra hasta que lo repongas
  let deuda = 0, deudaGal = 0;
  T.forEach((q, i) => { const prev = T[i - 1] || null, x = suma(TL.filter(t => desde(prev, t) && !desde(q, t)));
    const debe = deuda + x.pesos, debeGal = deudaGal + x.gal, falta = q.lleno ? 0 : Math.max(0, debe - N(q.pesos));
    deuda = Math.round(falta); deudaGal = debe > 0 ? debeGal * (falta / debe) : 0; });
  const r = suma(TL.filter(t => desde(last, t)));
  const ok = r.ok || deuda > 0;
  const items = TL.filter(t => desde(last, t) && N(t.km) > 0).sort((a, b) => (a.fecha + (a.inicio || "")).localeCompare(b.fecha + (b.inicio || "")))
    .map(t => { const g = reponerDe(t.km, t.gasolina, t.fecha); return g && {fecha:t.fecha, inicio:t.inicio || "", fin:t.fin || "", km:N(t.km), gal:g.gal, pesos:g.pesos, pend:!!t.pend}; }).filter(Boolean);
  return {last, items, km:r.km, n:r.n, deuda, gal:ok ? r.gal + deudaGal : null, pesos:ok ? r.pesos + deuda : null};
}
function kmAgg(list) { const K = list.filter(t => N(t.km) > 0), km = K.reduce((x, t) => x + N(t.km), 0), a = agg(K), g = K.reduce((x, t) => x + N(t.gasolina), 0);
  return {n:K.length, km, ingKm:km ? a.ing / km : null, netaKm:km ? a.neta / km : null, gasKm:km && g ? g / km : null}; }
const subsEn = (a, b, ep) => S.movs.filter(m => esSub(m) && (!ep || epocaDe(m.fecha) === ep) && (!a || m.fecha >= a) && (!b || m.fecha <= b)).reduce((x, m) => x + N(m.monto), 0);
function acumulado() { const ganado = agg(S.turnos).neta - subsEn(), retirado = S.retiros.reduce((x, r) => x + N(r.monto), 0); return {ganado, retirado, saldo:ganado - retirado}; }

// ---------- formulario de turno: km y gasolina ----------
function kmSync() { const a = N($("t-kmi").value), b = N($("t-kmf").value); if (a && b && b >= a) $("t-km").value = fmtN(b - a); }
function gasAuto() { if (!F || F.gasManual) return; const e = gasEstim(N($("t-km").value), $("t-fecha").value);
  $("t-gas").value = e ? fmtN(Math.round(e.pesos / 100) * 100) : ""; }
function gasHint(d) {
  const el = $("t-gas-h"); if (!el) return;
  const km = N(d.km), e = gasEstim(km, d.fecha);
  if (!km) { el.innerHTML = "Pon el kilometraje del tablero y la gasolina se calcula sola."; return; }
  if (!e) {
    if (consumo().kmg && !precioEn(d.fecha)) { if (!$("t-pgal")) el.innerHTML = `Para calcularla sola falta el precio del galón. ¿A cuánto está?<div class="tm-row" style="margin-top:6px"><input class="inp money" id="t-pgal" inputmode="numeric" placeholder="Ej: $16.200"><button type="button" class="btn ghost small now" id="t-pgal-ok">Calcular</button></div>`; return; }
    el.innerHTML = `Para calcularla sola, pon los datos de tu carro en <button type="button" class="linkbtn" data-go-gas>Gasolina</button>.`; return; }
  const calc = Math.round(e.pesos / 100) * 100, cur = N($("t-gas").value);
  el.innerHTML = `${fmtN(km)} km ÷ ${dec1(e.c.kmg)} km/gal = ${dec2(e.gal)} gal × ${money(e.p.precio)} = <b>${money(calc)}</b> · consumo ${esc(e.c.corto)}` +
    (F && cur !== calc && (F.gasManual || F.t) ? ` · <button type="button" class="linkbtn" id="t-gas-use">${F.gasManual ? "Usar el cálculo" : "Recalcular con el precio de hoy"}</button>` : "");
}
document.addEventListener("click", e => { if (e.target.id === "t-gas-use" && F) { F.gasManual = false; gasAuto(); refreshForm(false); } });
function usarPrecioRef() { const v = N(($("t-pgal") || {}).value); if (!(v >= 5000 && v <= 40000)) { toast("Escribe el precio del galón, por ejemplo 16.200."); return; }
  C.carro = Object.assign({}, C.carro, {precioRef:v}); saveConfig(); if (F) { if (!N($("t-gas").value)) F.gasManual = false; gasAuto(); refreshForm(false); } }
document.addEventListener("click", e => { if (e.target.id === "t-pgal-ok") usarPrecioRef(); });
document.addEventListener("keydown", e => { if (e.target.id === "t-pgal" && e.key === "Enter") { e.preventDefault(); usarPrecioRef(); } });

// ---------- IA ----------
let IA = null;
// En el sitio web no hay IA (la clase "sin-ia" del body esconde sus botones). Para tenerla, este es el único punto por conectar.
async function iaGet() { return IA || null; }
const iaErr = e => { const c = e && e.code;
  return c === "not_granted" ? "No le diste permiso a la IA. Puedes escribir el número a mano." :
    c === "sampling_disabled" || c === "not_declared" || c === "capability_disabled" ? "La IA no está disponible aquí. Escribe el número a mano." :
    c === "rate_limited" ? "La IA está ocupada o llegaste a tu límite de uso. Intenta en un rato." :
    c === "image_rejected" ? "No se pudo usar esa foto. Toma otra más cerca y con luz." :
    c === "images_unavailable" ? "Desde aquí no se pueden enviar fotos a la IA. Escribe el número a mano." :
    c === "session_expired" ? "Vuelve a iniciar sesión." : "No se pudo leer. Intenta otra vez o escríbelo a mano."; };
async function leerTablero(file) {
  const s = await iaGet(); if (!s) throw {code:"sampling_disabled"};
  const u = ultimoOdo();
  const tot = N(C.carro.rayasTotal);
  const r = await s.json(`La imagen es una foto del tablero de un carro. Lee dos cosas:
1. El ODÓMETRO TOTAL: el kilometraje acumulado del carro (suele tener 5 o 6 dígitos y decir km u ODO). No uses el parcial (TRIP A o B), la velocidad, las RPM, la temperatura ni la autonomía.${u ? ` La última lectura registrada fue ${Math.round(u.km)} km, así que el número debería ser igual o un poco mayor.` : ""}
2. El indicador de GASOLINA: cuántas rayas o segmentos están encendidos y cuántos tiene en total con el tanque lleno.${tot ? ` Este carro tiene ${tot} rayas con el tanque lleno.` : ""} Si el indicador es de aguja, di en cuántas rayas de ${tot || 8} equivaldría (puede ser con un decimal).
Responde solo con JSON: {"km": número entero o null si no se ve, "rayas": número o null si no se ve el indicador, "rayasTotal": número o null, "seguro": true o false, "nota": "frase corta en español solo si algo no se ve bien, o vacío"}`, {images:[file]});
  const km = r && Number(String(r.km).replace(/[^\d.]/g, "")), ray = r && r.rayas != null && r.rayas !== "" ? Number(r.rayas) : NaN, rt = r && Number(r.rayasTotal);
  if ((!isFinite(km) || km <= 0) && !isFinite(ray)) throw {code:"no_km"};
  return {km:isFinite(km) && km > 0 ? Math.round(km) : null, rayas:isFinite(ray) && ray >= 0 ? Math.round(ray * 10) / 10 : null, rayasTotal:isFinite(rt) && rt >= 2 && rt <= 20 ? Math.round(rt) : null, seguro:r.seguro !== false, nota:typeof r.nota === "string" ? r.nota.trim() : ""};
}
const RAY_DE = {"o-km":"o-ray", "t-kmi":"t-rayi", "t-kmf":"t-rayf", "q-km":"q-ray"};
async function odoFoto(file, inp, st) {
  st.className = "odo-st busy"; st.textContent = "La IA está leyendo el kilometraje y la gasolina…";
  try { const r = await leerTablero(file), ri = $(RAY_DE[inp.id]);
    if (r.rayasTotal && !N(C.carro.rayasTotal)) { C.carro = Object.assign({}, C.carro, {rayasTotal:r.rayasTotal}); saveConfig(); }
    if (r.km) { inp.value = fmtN(r.km); inp.dispatchEvent(new Event("input", {bubbles:true})); }
    if (ri && r.rayas != null) { ri.value = rayTxt(r.rayas); ri.dispatchEvent(new Event("input", {bubbles:true})); }
    const qu = [r.km ? `${fmtN(r.km)} km` : "", r.rayas != null ? `${rayTxt(r.rayas)}${N(C.carro.rayasTotal) ? " de " + N(C.carro.rayasTotal) : ""} rayas de gasolina` : ""].filter(Boolean).join(" y ");
    st.className = "odo-st " + (r.seguro && r.km ? "ok" : "mid");
    st.textContent = (r.seguro ? `La IA leyó ${qu}. Revisa que coincida con el tablero.` : `La IA cree que dice ${qu}, pero no está segura. Revísalo.`) + (!r.km ? " No se ve el kilometraje: escríbelo." : "") + (r.nota ? " " + r.nota : ""); }
  catch (e) { st.className = "odo-st bad"; st.textContent = e && e.code === "no_km" ? "No se ve el kilometraje total en la foto. Toma otra donde se vea el número, o escríbelo." : iaErr(e); }
}
let odoTarget = null;
document.addEventListener("click", e => { const b = e.target.closest("[data-odo]"); if (!b) return; odoTarget = b.dataset.odo; const f = $("odo-file"); f.value = ""; f.click(); });
$("odo-file").addEventListener("change", e => { const file = e.target.files && e.target.files[0], tg = odoTarget; if (!file || !tg || !$(tg)) return;
  const st = $(tg === "t-kmi" || tg === "t-kmf" ? "t-odo-st" : tg + "-st");
  if (tg === "o-km") { try { const u = URL.createObjectURL(file), im = new Image(); im.alt = ""; im.onerror = () => { $("o-ph").innerHTML = ICAM; }; im.src = u; $("o-ph").replaceChildren(im); } catch (er) {} }
  odoFoto(file, $(tg), st); });
async function estimarCarro() {
  const k = C.carro, s = await iaGet(); if (!s) throw {code:"sampling_disabled"};
  const r = await s.json(`Eres experto en carros que se venden en Colombia. Estima el rendimiento de gasolina en CIUDAD (tráfico de ciudad, uso diario en apps de transporte, con paradas y algo de aire acondicionado) de este carro: marca ${JSON.stringify(k.marca)}, modelo ${JSON.stringify(k.modelo)}, año ${JSON.stringify(String(k.anio || ""))}. Usa kilómetros por galón estadounidense (3,785 litros), que es como se vende la gasolina en Colombia. Sé realista, no uses cifras de catálogo en carretera.
Estima también la capacidad del tanque de gasolina en galones.
Responde solo con JSON: {"kmg": número, "min": número, "max": número, "tanque": galones (número), "nota": "una frase corta en español: qué motor o versión supusiste"}`);
  const kmg = Number(r && r.kmg); if (!(kmg >= 8 && kmg <= 150)) throw {code:"invalid_json"};
  const tq = Number(r.tanque);
  return {kmg, min:Number(r.min) || "", max:Number(r.max) || "", tanque:tq >= 4 && tq <= 40 ? Math.round(tq * 10) / 10 : "", nota:typeof r.nota === "string" ? r.nota.trim().slice(0, 200) : ""};
}

// ---------- turno en curso ----------
const runMins = r => { const st = parse(r.fecha), [h, m] = String(r.inicio).split(":").map(Number); st.setHours(h || 0, m || 0, 0, 0); return Math.max(0, (Date.now() - st.getTime()) / 60000); };
function renderRun() {
  const r = C.enCurso, b = $("btn-ini");
  if (r && r.terminado) { const km = N(r.kmIni) && N(r.kmFin) ? N(r.kmFin) - N(r.kmIni) : 0;
    const ge = km > 0 ? reponerDe(km, 0, r.fecha) : null, rpt = porReponer(), mas = ge && rpt.pesos > ge.pesos + 100;
    const tqTxt = ge ? `<div class="tr-tq">${IFUEL_S}<span>Tanquear por este turno ≈ <b>${dec2(ge.gal)} gal</b>${mas ? `<small>En total por reponer ≈ ${dec2(rpt.gal)} gal (${money(Math.round(rpt.pesos / 100) * 100)})</small>` : ""}</span><b class="v">${money(ge.pesos)}</b></div>` : "";
    setHTML($("run-box"), `<div class="run" style="background:var(--durazno)"><div class="run-h"><span class="run-dot" aria-hidden="true" style="background:var(--orange);animation:none;box-shadow:none"></span><span class="run-t">Turno terminado · falta registrar la plata</span></div><div class="run-s">${esc(r.inicio)}–${esc(r.fin)}${r.fecha !== today() ? " del " + esc(fD(r.fecha)) : ""} · ${hm(horasRango(r.inicio, r.fin))}${km ? ` · ${fmtN(km)} km` : ""}${hayRay(r.rayasFin) ? ` · terminó en ${rayTxt(r.rayasFin)} rayas` : ""}</div>${tqTxt}<button type="button" class="linkbtn" id="run-fix">Corregir el final</button></div>`);
    ponIni(b, '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/></svg>', "Registrar la plata del turno", "plata"); return; }
  if (r) { setHTML($("run-box"), `<div class="run"><div class="run-h"><span class="run-dot" aria-hidden="true"></span><span class="run-t">Turno en curso · ${hm(runMins(r) / 60)}</span></div><div class="run-s">Desde las ${esc(r.inicio)}${r.fecha !== today() ? " del " + esc(fD(r.fecha)) : ""}${N(r.kmIni) ? ` · el tablero marcaba ${fmtN(N(r.kmIni))} km` : ""}</div></div>`);
    ponIni(b, ISTOP, "Terminar turno", "fin"); }
  else { setHTML($("run-box"), ""); ponIni(b, IPLAY, "Iniciar turno", "ini"); }
}
setInterval(() => { if (C.enCurso && view === "hoy") { renderRun(); renderLim(); } }, 30000);
let OD = null;
function openOdo(modo) {
  OD = {modo};
  $("o-title").textContent = modo === "ini" ? "Iniciar turno" : "Terminar turno";
  $("o-hint").textContent = modo === "ini" ? "Escribe el kilometraje total que marca el tablero, no el parcial (TRIP), y las rayas de gasolina." : "Escribe lo que marca el tablero al terminar. Se guarda de una vez: la plata la registras ahora o cuando llegues a contarla.";
  $("o-hora-lb").textContent = modo === "ini" ? "Empecé a las" : "Terminé a las";
  $("o-km").value = ""; $("o-ray").value = ""; $("o-hora").value = nowHM();
  $("o-ray-lb").textContent = N(C.carro.rayasTotal) ? `Rayas de gasolina (de ${N(C.carro.rayasTotal)})` : "Rayas de gasolina"; $("o-err").textContent = ""; $("o-km-st").textContent = ""; $("o-km-st").className = "odo-st";
  $("o-ph").innerHTML = ICAM;
  $("o-save").textContent = modo === "ini" ? "Empezar turno" : "Guardar el final";
  const rr = C.enCurso; if (modo === "fin" && rr && rr.terminado) { $("o-km").value = N(rr.kmFin) ? fmtN(N(rr.kmFin)) : ""; $("o-ray").value = rayTxt(rr.rayasFin); $("o-hora").value = rr.fin || nowHM(); }
  $("o-cancel-run").classList.toggle("hide", modo !== "fin");
  odoRes(); openSheet("sh-odo");
}
function odoRes() {
  const km = N($("o-km").value), r = C.enCurso, u = ultimoOdo(); let t = "";
  if (OD && OD.modo === "fin" && r && N(r.kmIni)) t = km ? (km >= N(r.kmIni) ? `Recorriste <b>${fmtN(km - N(r.kmIni))} km</b> desde ${fmtN(N(r.kmIni))} km.` : `Es menor que al empezar (${fmtN(N(r.kmIni))} km). Revísalo.`) : `Al empezar marcaba ${fmtN(N(r.kmIni))} km.`;
  else if (u) t = `Tu última lectura: ${fmtN(u.km)} km (${esc(fD(u.fecha))}).`;
  $("o-res").innerHTML = t;
  const ti = tanqueInfo(), ry = $("o-ray").value.trim(), cs = consumo();
  $("o-niv").innerHTML = ti && ry !== "" ? `Con ${esc(ry)} de ${ti.tot} rayas tienes ≈ <b>${dec2(ND(ry) * ti.gpr)} gal</b>${cs.kmg ? `, te alcanza para ≈ ${fmtN(ND(ry) * ti.gpr * cs.kmg)} km` : ""}.` : "";
}
$("o-ray").addEventListener("input", () => odoRes());
$("o-km").addEventListener("input", e => { moneyFmtInput(e.target); odoRes(); });
$("o-save").addEventListener("click", () => {
  if (!OD) return;
  const km = N($("o-km").value), h = $("o-hora").value || nowHM(), err = $("o-err");
  if (OD.modo === "ini") {
    C.enCurso = {fecha:today(), inicio:h, kmIni:km || "", rayasIni:rayVal($("o-ray").value), desde:Date.now()}; saveConfig(); doneSheet("sh-odo"); OD = null;
    toast(km ? `Turno iniciado con ${fmtN(km)} km.` : "Turno iniciado."); return; }
  const r = C.enCurso; if (!r) { doneSheet("sh-odo"); return; }
  if (km && N(r.kmIni) && km < N(r.kmIni)) { err.textContent = "El kilometraje al terminar es menor que al empezar. Revísalo."; return; }
  C.enCurso = Object.assign({}, r, {terminado:true, fin:h, kmFin:km || "", rayasFin:rayVal($("o-ray").value)}); saveConfig();
  doneSheet("sh-odo"); OD = null;
  toast("Final guardado. Registra la plata ahora o cuando la cuentes: el turno te espera en Hoy.");
});
$("o-cancel-run").addEventListener("click", () => askConfirm({title:"¿Cancelar el turno en curso?", text:"No se registra nada. Úsalo si lo iniciaste por error.", yesLabel:"Cancelar turno", noLabel:"Volver", yes:() => {
  const prev = C.enCurso; C.enCurso = null; saveConfig(); doneSheet("sh-odo"); OD = null;
  undoToast("Turno en curso cancelado.", () => { C.enCurso = prev; saveConfig(); toast("Turno en curso recuperado."); }); }}));

// ---------- comparación: día y semana ----------
let cmpModo = "dia";
function statsDe(list) { const a = agg(list), k = kmAgg(list);
  return {n:a.n, neta:a.neta, ing:a.ing, horas:a.horas, nh:a.nh, km:k.km, ingKm:k.ingKm, netaKm:k.netaKm, gas:a.gas, gasKm:k.gasKm, viajes:a.viajes}; }
function cmpPer(modo) {
  const t0 = today();
  if (modo === "dia") {
    const ds = [...new Set(S.turnos.map(t => t.fecha))].filter(f => f <= t0).sort(), b = ds[ds.length - 1], a = ds[ds.length - 2];
    const lb = f => f === t0 ? "Hoy" : f === addD(t0, -1) ? "Ayer" : fD(f);
    const P = f => f ? {lb:lb(f), sub:f === t0 || f === addD(t0, -1) ? shortD(f) : "", list:S.turnos.filter(t => t.fecha === f)} : null;
    return {ahora:P(b), antes:P(a)};
  }
  const wk = monday(t0), n = diffD(wk, t0), pw = addD(wk, -7), pe = addD(pw, n), sub = n ? `lun a ${DIAS[parse(t0).getDay()]}` : "solo el lunes";
  return {ahora:{lb:"Esta semana", sub, list:S.turnos.filter(t => inRange(t, wk, t0))}, antes:{lb:"Semana pasada", sub, list:S.turnos.filter(t => inRange(t, pw, pe))}};
}
const kmF = x => fmtN(x) + " km";
const MET = [["Ganancia neta","neta",money,1],["Ingreso","ing",money,1],["Horas","horas",hrs,0],["Neta por hora","nh",money,1],["Km recorridos","km",kmF,0],["Pago por km","ingKm",money,1],["Neta por km","netaKm",money,1],["Gasolina","gas",money,0],["Gasolina por km","gasKm",money,-1]];
const KMK = ["km","ingKm","netaKm","gasKm"];
function delta(a, b, fmt, dir) {
  if (a == null || b == null) return '<span class="dl eq">—</span>';
  const d = b - a; if (Math.abs(d) < (fmt === hrs ? 0.05 : 0.5)) return '<span class="dl eq">igual</span>';
  const cls = dir === 0 ? "eq" : d * dir > 0 ? "up" : "down", pc = a ? Math.round(d / Math.abs(a) * 100) : null, sg = d > 0 ? "+" : "−";
  return `<span class="dl ${cls}">${sg}${fmt(Math.abs(d))}${pc != null && isFinite(pc) && pc !== 0 ? `<small>${sg}${Math.abs(pc)} %</small>` : ""}</span>`;
}
function renderCmp() {
  setSeg("cmp-seg", cmpModo, "c");
  const P = cmpPer(cmpModo), el = $("cmp-body");
  if (!P.ahora || !P.antes || (!P.ahora.list.length && !P.antes.list.length)) {
    setHTML(el, `<div class="empty">${cmpModo === "dia" ? "Cuando tengas turnos en dos días distintos, aquí ves cuánto ganaste más o menos, en plata, kilómetros y gasolina." : "Aún no hay turnos esta semana ni la anterior para comparar."}</div>`); return; }
  const A = statsDe(P.antes.list), B = statsDe(P.ahora.list), d = B.neta - A.neta;
  const que = P.antes.lb === "Ayer" ? "que ayer" : cmpModo === "dia" ? `que el ${P.antes.lb}` : "que la semana pasada a esta altura";
  const quien = cmpModo === "dia" ? (P.ahora.lb === "Hoy" ? "Hoy ganaste" : P.ahora.lb === "Ayer" ? "Ayer ganaste" : `El ${P.ahora.lb} ganaste`) : "Esta semana llevas";
  let head = Math.abs(d) < 1 ? `${quien} lo mismo ${que}.` : `${quien} <span class="${d > 0 ? "up" : "down"}">${money(Math.abs(d))} ${d > 0 ? "más" : "menos"}</span> ${que}.`;
  if (A.nh != null && B.nh != null && Math.abs(B.nh - A.nh) >= 1) head += ` Por hora, ${money(Math.abs(B.nh - A.nh))} ${B.nh > A.nh ? "más" : "menos"}.`;
  const hayKm = A.km || B.km;
  const cell = (v, fmt) => v == null || (fmt === kmF && !v) ? '<span class="muted">—</span>' : fmt(v);
  const rows = MET.filter(m => hayKm || !KMK.includes(m[1])).map(([k, f, fmt, dir], i) => `<tr class="${i >= 4 ? "cmp-x" : ""}"><td class="k">${k}</td><td>${cell(A[f], fmt)}</td><td class="nw">${cell(B[f], fmt)}</td><td>${delta(A[f], B[f], fmt, dir)}</td></tr>`).join("");
  el.classList.toggle("mas", cmpMas);
  setHTML(el, `<p class="cmp-head">${head}</p><div class="table-wrap"><table class="cmpt"><thead><tr><th></th><th>${esc(P.antes.lb)}${P.antes.sub ? `<small>${esc(P.antes.sub)}</small>` : ""}</th><th>${esc(P.ahora.lb)}${P.ahora.sub ? `<small>${esc(P.ahora.sub)}</small>` : ""}</th><th>Cambio</th></tr></thead><tbody>${rows}</tbody></table></div><button type="button" class="linkbtn cmp-more" id="cmp-more">${cmpMas ? "Ver menos" : "Ver km y gasolina"}</button>` +
    (hayKm ? "" : `<p class="hint">Pon el kilometraje del tablero en tus turnos para comparar kilómetros, pago por km y gasolina por km.</p>`));
}
let cmpMas = false;
$("cmp-body").addEventListener("click", e => { if (!e.target.closest("#cmp-more")) return; cmpMas = !cmpMas; $("cmp-body").classList.toggle("mas", cmpMas); renderCmp(); });
$("cmp-seg").addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (!b) return; cmpModo = b.dataset.c; renderCmp(); });

// ---------- ¿qué te rinde más? (apps, horarios, días, épocas) ----------
let rk = "apps";
function barRows(items, fmtV) {
  const mx = Math.max(1, ...items.filter(x => x.v != null && x.v > 0).map(x => x.v));
  return `<div class="bars">${items.map(x => `<div class="bar-r ${x.v == null ? "off" : ""}"><span class="bn">${x.n}</span><span class="bt"><i style="width:${x.v != null && x.v > 0 ? Math.max(4, x.v / mx * 100) : 0}%${x.c ? ";background:" + esc(x.c) : ""}"></i></span><span class="bv">${x.v == null ? "—" : fmtV(x.v)}</span><span class="bs">${x.s}</span></div>`).join("")}</div>`;
}
function renderRinde() {
  setSeg("rk-seg", rk, "k");
  const V = VEN(), TL = TV(), el = $("rk-body"), eL = MODOL[V].toLowerCase(), perH = v => money(v) + "/h";
  if (!TL.length && rk !== "epoca") { setHTML(el, `<div class="empty">Aún no hay turnos de ${eL} para comparar.</div>`); return; }
  if (rk === "apps") {
    const all = agg(TL), multi = Object.keys(all.apps).length > 1, it = Object.keys(all.apps).map(id => { const x = all.apps[id]; return {id, x, v:nhApp(id, x, multi)}; }).sort((a, b) => (b.v ?? -1e12) - (a.v ?? -1e12));
    const best = it.length > 1 && it[0].v != null ? it[0].id : null;
    const rows = it.map(o => ({n:`${esc(appName(o.id))}${multi && o.id === "didi" ? ' <span class="pill mid">con suscripción</span>' : ""}${o.id === best ? '<span class="pill best">mejor</span>' : ""}`, c:appColor(o.id), v:o.v,
      s:`${o.x.viajes ? money(o.x.ing / o.x.viajes) + " por viaje · " : ""}${o.x.turnos} ${pl(o.x.turnos,"turno","turnos")} · ${hrs(o.x.horas)}`}));
    const one = agg(TL.filter(t => (t.apps || []).length === 1)), many = agg(TL.filter(t => (t.apps || []).length > 1));
    const vs = !one.n || !many.n ? "" :
      `Una sola app: <b>${moneyOr(one.nh)}/h</b> · varias a la vez: <b>${moneyOr(many.nh)}/h</b>.` + (one.nh != null && many.nh != null ? ` Te conviene más ${one.nh >= many.nh ? "trabajar con una sola app" : "conectar varias a la vez"} (${money(Math.abs(one.nh - many.nh))} más por hora).` : "") + (one.n < 3 || many.n < 3 ? " Aún son pocos turnos: tómalo como una pista." : "");
    setHTML(el, `${multi && all.apps.didi ? `<p class="hint">DiDi con la suscripción descontada.</p>` : ""}${barRows(rows, perH)}${vs ? `<div class="repo" style="background:var(--elev)">${vs}</div>` : ""}`);
    return;
  }
  if (rk === "horario" || rk === "dia") {
    const g = rk === "horario" ? FR.map(f => ({n:FRL[f], a:agg(TL.filter(t => t.franja === f))})) :
      [1,2,3,4,5,6,0].map(d => ({n:DIASL[d].charAt(0).toUpperCase() + DIASL[d].slice(1), a:agg(TL.filter(t => parse(t.fecha).getDay() === d))}));
    const con = g.filter(x => x.a.nh != null), b = con.slice().sort((x, y) => y.a.nh - x.a.nh)[0], w = con.slice().sort((x, y) => x.a.nh - y.a.nh)[0];
    const flojo = con.length >= 2 && w && b && w !== b && w.a.nh < b.a.nh * 0.75 ? w : null;
    const rows = g.map(x => ({n:`${esc(x.n)}${con.length >= 2 && x === b ? '<span class="pill best">mejor</span>' : x === flojo ? '<span class="pill lo">rinde menos</span>' : ""}`, v:x.a.nh,
      c:x === flojo ? "var(--orange)" : rk === "dia" ? "var(--purple)" : "", s:x.a.n ? `${x.a.n} ${pl(x.a.n,"turno","turnos")} · ${hrs(x.a.horas)}` : "Sin turnos"}));
    const txt = !b ? "" : `Lo que más te deja: <b>${esc(b.n.toLowerCase())}</b>, ${perH(b.a.nh)}.` + (flojo ? ` ${esc(flojo.n)} te deja ${money(b.a.nh - flojo.a.nh)} menos por hora: no vale tanto la pena.` : "") + (con.reduce((x, y) => x + y.a.n, 0) < 6 ? " Aún son pocos turnos: tómalo como una pista." : "");
    setHTML(el, `<p class="hint">Neta por hora según ${rk === "horario" ? "el horario" : "el día de la semana"} · turnos de ${eL}.</p>${barRows(rows, perH)}${txt ? `<div class="repo" style="background:var(--elev)">${txt}</div>` : ""}`);
    return;
  }
  const v = epStats("vacaciones"), sm = epStats("semestre"), sinT = '<span class="muted">—</span>';
  const best = (x, y, fmt) => { const w = x != null && y != null && x !== y ? (x > y ? 0 : 1) : -1;
    return [x == null ? sinT : `${fmt(x)}${w === 0 ? '<span class="pill best">mejor</span>' : ""}`, y == null ? sinT : `${fmt(y)}${w === 1 ? '<span class="pill best">mejor</span>' : ""}`]; };
  const row = (k, a, b) => `<tr><td class="k">${k}</td><td>${a}</td><td>${b}</td></tr>`;
  const bFr = e => e.fr.b ? FRL[e.fr.b.id] : sinT, bAp = e => e.ap.b ? esc(appName(e.ap.b.id)) : sinT;
  const nota = v.a.nh == null || sm.a.nh == null ? "Necesitas turnos en las dos épocas para compararlas." :
    `En ${v.a.nh >= sm.a.nh ? "vacaciones" : "semestre"} te queda ${money(Math.abs(v.a.nh - sm.a.nh))} más por hora.` + (v.a.n < 3 || sm.a.n < 3 ? " Aún son pocos turnos: tómalo como una pista." : "");
  setHTML(el, `<p class="hint">Todo tu registro de cada época.</p><div class="table-wrap"><table class="pvr"><thead><tr><th></th><th class="mode">Vacaciones</th><th class="mode">Semestre</th></tr></thead><tbody>` +
    row("Neta por hora", ...best(v.a.nh, sm.a.nh, x => money(x) + "/h")) + row("Neta por semana", ...best(v.nW, sm.nW, money)) + row("Horas por semana", v.hW == null ? sinT : hrs(v.hW), sm.hW == null ? sinT : hrs(sm.hW)) +
    row("Ingreso por viaje", ...best(v.porViaje, sm.porViaje, money)) + row("Mejor horario", bFr(v), bFr(sm)) + row("Mejor app", bAp(v), bAp(sm)) +
    row("Turnos", `${v.a.n} en ${v.weeks} ${pl(v.weeks,"semana","semanas")}`, `${sm.a.n} en ${sm.weeks} ${pl(sm.weeks,"semana","semanas")}`) +
    `</tbody></table></div><div class="repo" style="background:var(--elev)">${nota}</div>`);
}
$("rk-seg").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (!b) return; rk = b.dataset.k; renderRinde(); });

// ---------- acumulado y retiros ----------
let retAll = false;
let RT = null;
function openRet(r) {
  RT = {r}; const lastR = S.retiros.slice().sort((a, b) => N(b.creado) - N(a.creado))[0];
  retDe = r ? r.de || "efectivo" : (lastR && lastR.de) || "efectivo"; setSeg("r-de", retDe);
  $("r-title").textContent = r ? "Editar retiro" : "Retirar";
  retDispTxt();
  $("r-monto").value = r ? mVal(r.monto) : ""; $("r-motivo").value = r ? r.motivo || "" : ""; $("r-fecha").value = r ? r.fecha : today();
  const sug = [...new Set(S.retiros.slice().sort((a, b) => N(b.creado) - N(a.creado)).map(x => String(x.motivo || "").trim()).filter(Boolean))].slice(0, 5);
  $("r-sug").innerHTML = sug.map(m => `<button type="button" class="chip-t sm" data-sug="${esc(m)}">${esc(m)}</button>`).join("");
  $("r-del").classList.toggle("hide", !r); $("r-err").textContent = ""; openSheet("sh-ret");
}
$("r-sug").addEventListener("click", e => { const b = e.target.closest("[data-sug]"); if (b) $("r-motivo").value = b.dataset.sug; });
$("r-monto").addEventListener("input", e => moneyFmtInput(e.target));
$("r-save").addEventListener("click", async () => {
  if (!RT) return; const err = $("r-err"), monto = N($("r-monto").value), motivo = $("r-motivo").value.trim(), fecha = $("r-fecha").value || today();
  const disp = retDisp();
  if (!(monto > 0)) return err.textContent = "Escribe cuánto retiras.";
  if (!motivo) return err.textContent = "Escribe para qué o a dónde enviaste la plata.";
  if (monto > disp + 0.5) return err.textContent = lugares() ? `Solo tienes ${money(disp)} en ${retDe === "didi" ? "el saldo DiDi" : LUGL[retDe].toLowerCase()}.` : `Solo tienes ${money(disp)} disponible.`;
  if (!store) return err.textContent = "Todavía se están cargando tus datos. Intenta en unos segundos.";
  const o = {id:RT.r ? RT.r.id : rid("r"), fecha, monto, motivo, de:retDe, creado:RT.r ? RT.r.creado || Date.now() : Date.now()};
  await store.save("retiros", o); doneSheet("sh-ret"); RT = null;
  const L = lugares(); toast(L ? `Retiro guardado. En ${retDe === "didi" ? "el saldo DiDi" : LUGL[retDe].toLowerCase()} te quedan ${money(L[retDe])}.` : `Retiro guardado. Te quedan ${money(acumulado().saldo)}.`);
});
$("r-del").addEventListener("click", () => { if (!RT || !RT.r || !store) return; const h = store.del("retiros", RT.r.id); doneSheet("sh-ret"); RT = null;
  undoToast("Retiro borrado.", () => { if (h.undo()) toast("Retiro recuperado."); }); });


// ---------- dónde está la plata: efectivo, banco y saldo DiDi ----------
const LUG = [["efectivo","Efectivo"],["banco","Banco"],["didi","Saldo DiDi"]], LUGL = Object.fromEntries(LUG);
function repartoDe(t) {
  const c = calc(t), rec = c.ing - c.com, r = t.reparto || {}, ef = N(r.efectivo), bk = N(r.banco);
  const dd = (t.apps || []).some(a => a.app === "didi"), resto = Math.max(0, rec - ef - bk);
  return {efectivo:ef, banco:bk + (dd ? 0 : resto), didi:dd ? resto : 0};
}
function lugares() {
  const k = C.caja; if (!k || !N(k.desde)) return null;
  const s = {efectivo:N(k.efectivo), banco:N(k.banco), didi:N(k.didi)}, aft = x => N(x.creado) > N(k.desde);
  S.turnos.filter(aft).forEach(t => { const r = repartoDe(t); LUG.forEach(([l]) => s[l] += r[l]); gPagos(t).forEach(g => s[g.de in s ? g.de : "efectivo"] -= g.v); });
  S.tanqueos.filter(aft).forEach(q => { s[q.pagoDe in s ? q.pagoDe : "efectivo"] -= N(q.pesos); });
  S.retiros.filter(aft).forEach(r => { s[r.de in s ? r.de : "efectivo"] -= N(r.monto); });
  S.movs.filter(aft).forEach(m => { if (m.de in s) s[m.de] -= N(m.monto); if (m.a in s) s[m.a] += N(m.monto); });
  return s;
}
const lugTotal = L => L.efectivo + L.banco + L.didi;
// lo disponible en un lugar sin contar un movimiento que se está editando
function dispEn(lugar, propio) { const L = lugares(); if (!L) return null; let v = L[lugar];
  if (propio && C.caja && N(propio.creado) > N(C.caja.desde) && (propio.de || propio.pagoDe || "efectivo") === lugar) v += N(propio.monto || propio.pesos);
  return v; }
function plataHint(d, c) {
  const rec = c.ing - c.com, w = $("t-plata"), soloDd = F.sel.length === 1 && F.sel[0] === "didi" && (!F.t || F.edOk) && !!lugares();
  w.classList.toggle("hide", !(rec > 0 || soloDd));
  $("t-ode-w").classList.toggle("hide", !(F.gastos || []).some(g => !g.de && N(g.v) > 0)); setSeg("t-ode", F.otrosDe || "efectivo");
  const porSaldo = F.autoIng && !F.ingShow && $("t-sdd").value.trim() !== "";  // el ingreso sale del saldo: la cuenta ya se muestra bajo el saldo
  if (!(rec > 0) || porSaldo) { $("t-plata-res").innerHTML = ""; return; }
  const ef = N($("t-ef").value), bk = N($("t-bk").value), dd = (d.apps || []).some(a => a.app === "didi"), resto = rec - ef - bk;
  $("t-plata-res").innerHTML = resto < -0.5 ? `<span style="color:var(--red-ink)">Pusiste ${money(ef + bk)}, más de lo que te pagaron (${money(rec)}).</span>` :
    dd ? `Al saldo DiDi: <b>${money(resto)}</b> · lo que no fue efectivo ni transferencia.` : `Al banco en total: <b>${money(bk + resto)}</b>.`;
}
$("t-ode").addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (!b || !F) return; F.otrosDe = b.dataset.v; setSeg("t-ode", F.otrosDe); });

// tarjeta del acumulado
let movAll = false;
function renderAcum() {
  const A = acumulado(), L = lugares(), rp = porReponer();
  const hist = S.retiros.map(r => ({t:"r", x:r})).concat(S.movs.map(m => ({t:"m", x:m})))
    .sort((a, b) => a.x.fecha !== b.x.fecha ? (a.x.fecha < b.x.fecha ? 1 : -1) : N(b.x.creado) - N(a.x.creado));
  const row = h => h.t === "m" && esSub(h.x) ?
    `<button type="button" class="ret-row mov-row" data-mov="${esc(h.x.id)}"><span class="rm">Suscripción DiDi<span>${esc(fD(h.x.fecha))} · del saldo DiDi</span></span><span class="rv">−${money(N(h.x.monto))}</span></button>` : h.t === "r" ?
    `<button type="button" class="ret-row" data-ret="${esc(h.x.id)}"><span class="rm">${esc(h.x.motivo || "Retiro")}<span>${esc(fD(h.x.fecha))}${h.x.de ? " · de " + esc(LUGL[h.x.de] || "") : ""}</span></span><span class="rv">−${money(N(h.x.monto))}</span></button>` :
    `<button type="button" class="ret-row mov-row" data-mov="${esc(h.x.id)}"><span class="rm">${esc(LUGL[h.x.de] || "")} → ${esc(LUGL[h.x.a] || "")}<span>${esc(fD(h.x.fecha))}${h.x.nota ? " · " + esc(h.x.nota) : ""}</span></span><span class="rv">${money(N(h.x.monto))}</span></button>`;
  const vis = movAll ? hist : hist.slice(0, 3);
  const acts = `<div class="acum-act"><button class="ico btn " type="button" id="btn-ret" aria-label="Retirar" title="Retirar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="10" rx="2"/><circle cx="12" cy="7.5" r="1.8"/><path d="M12 15.5v6M9 18.8l3 3 3-3"/></svg></button>${L ? `<button class="ico btn ghost " type="button" id="btn-mov" aria-label="Mover entre lugares" title="Mover entre lugares"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h15M15.5 4.5L19 8l-3.5 3.5"/><path d="M20 16H5M8.5 12.5L5 16l3.5 3.5"/></svg></button>` : ""}<button class="ico btn ghost " type="button" id="btn-caja" aria-label="Ajustar saldos" title="Ajustar saldos"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/></svg></button>${L ? `<button class="ico btn ghost btn-sub" type="button" id="btn-sub" aria-label="Suscripción DiDi" title="Suscripción DiDi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/><path d="M9.5 15l2 2 3.5-3.5"/></svg></button>` : ""}</div>`;
  let h;
  if (L) { const tot = lugTotal(L), gas = rp.pesos || 0;
    h = `<div class="h2row"><h2>Tu plata</h2></div>
    <div class="acum-v">${money(tot)}</div>
    <div class="lug">${LUG.map(([l, n]) => `<div><span>${n}</span><b class="${L[l] < 0 ? "neg" : ""}">${money(L[l])}</b></div>`).join("")}</div>
    ${gas > 0 ? `<div class="tr-tq" style="margin-top:10px">${IFUEL_S}<span class="sr-only">Gasolina por reponer</span><b class="v">${money(gas)}</b></div>` : ""}
    <p class="acum-s" style="margin-top:8px">${gas > 0 ? `Libre: <b>${money(tot - gas)}</b> · ` : ""}Neta acumulada: ${money(A.ganado)}${A.retirado ? ` · retirado: ${money(A.retirado)}` : ""}</p>${acts}`;
  } else {
    h = `<div class="h2row"><h2>Acumulado</h2></div>
    <div class="acum-v">${money(A.saldo)}</div><div class="acum-s">Ganancia neta de todos tus turnos: ${money(A.ganado)}${A.retirado ? ` · retirado: ${money(A.retirado)}` : ""}</div>
    <div class="repo" style="background:var(--cielo)">¿Cuánto tienes hoy en efectivo, en el banco y en el saldo DiDi? Toca <b>Ajustar saldos</b> y desde ahí el dashboard lleva cada lugar.</div>${acts}`;
  }
  h += hist.length ? `<h3 class="sub-h">Retiros y movimientos</h3><div>${vis.map(row).join("")}</div>${hist.length > 3 ? `<button type="button" class="linkbtn" id="ret-all">${movAll ? "Ver menos" : `Ver todos (${hist.length})`}</button>` : ""}` : "";
  setHTML($("hoy-acum-card"), h);
}
// retiro: de dónde sale
let retDe = "efectivo";
function retDisp() { const r = RT && RT.r;
  if (lugares()) return dispEn(retDe, r);
  return acumulado().saldo + (r ? N(r.monto) : 0); }
function retDispTxt() { const v = retDisp(); $("r-disp").innerHTML = lugares() ? `En ${LUGL[retDe].toLowerCase() === "saldo didi" ? "el saldo DiDi" : LUGL[retDe].toLowerCase()} tienes <b>${money(v)}</b>` : `Disponible: <b>${money(v)}</b>`; }
$("r-de").addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (!b) return; retDe = b.dataset.v; setSeg("r-de", retDe); retDispTxt(); });
// mover
let MV = null;
function esSub(m) { return !!m && m.tipo === "sub"; }
function openMov(m, sub) {
  sub = sub || esSub(m);
  MV = {m, sub, de:sub ? "didi" : m ? m.de : "didi", a:sub ? "" : m ? m.a : "banco"};
  $("m-title").textContent = sub ? (m ? "Editar cobro de suscripción" : "Cobro de la suscripción DiDi") : m ? "Editar movimiento" : "Mover plata";
  $("m-sub-h").classList.toggle("hide", !sub); $("m-mov-h").classList.toggle("hide", sub);
  ["m-de", "m-a"].forEach(i => $(i).closest(".fld").classList.toggle("hide", sub)); $("m-nota").closest(".fld").classList.toggle("hide", sub);
  $("m-monto").value = m ? mVal(m.monto) : sub ? mVal(29555) : ""; $("m-nota").value = m ? m.nota || "" : ""; $("m-fecha").value = m ? m.fecha : today();
  $("m-err").textContent = ""; $("m-del").classList.toggle("hide", !m); movSeg(); openSheet("sh-mov");
}
function movSeg() { if (MV.sub) { const L = lugares(); $("m-disp").innerHTML = L ? `Saldo DiDi ahora: <b>${money(L.didi + (MV.m ? N(MV.m.monto) : 0))}</b>` : ""; return; }
  setSeg("m-de", MV.de); setSeg("m-a", MV.a); const v = dispEn(MV.de, null) + (MV.m && N(MV.m.creado) > N((C.caja || {}).desde) ? N(MV.m.monto) : 0);
  $("m-disp").innerHTML = lugares() ? `En ${MV.de === "didi" ? "el saldo DiDi" : LUGL[MV.de].toLowerCase()} tienes <b>${money(MV.m && MV.m.de !== MV.de ? dispEn(MV.de, null) : v)}</b>` : ""; }
$("m-de").addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (!b || !MV) return; MV.de = b.dataset.v; if (MV.a === MV.de) MV.a = LUG.find(([l]) => l !== MV.de)[0]; movSeg(); });
$("m-a").addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (!b || !MV) return; MV.a = b.dataset.v; if (MV.a === MV.de) MV.de = LUG.find(([l]) => l !== MV.a)[0]; movSeg(); });
$("m-monto").addEventListener("input", e => moneyFmtInput(e.target));
$("m-save").addEventListener("click", async () => {
  if (!MV) return; const err = $("m-err"), monto = N($("m-monto").value);
  if (MV.sub) { if (!(monto > 0)) return err.textContent = "Escribe cuánto te cobraron.";
    if (!store) return err.textContent = "Todavía se están cargando tus datos. Intenta en unos segundos.";
    const o = {id:MV.m ? MV.m.id : rid("m"), tipo:"sub", fecha:$("m-fecha").value || today(), de:"didi", a:"", monto, nota:"Suscripción DiDi", creado:MV.m ? MV.m.creado || Date.now() : Date.now()};
    await store.save("movs", o); doneSheet("sh-mov"); MV = null; toast(`Suscripción DiDi registrada: ${money(o.monto)} del saldo.`); return; }
  if (MV.de === MV.a) return err.textContent = "Elige dos lugares distintos.";
  if (!(monto > 0)) return err.textContent = "Escribe cuánto mueves.";
  const L = lugares(); let disp = L ? L[MV.de] : null;
  if (L && MV.m && N(MV.m.creado) > N(C.caja.desde)) { if (MV.m.de === MV.de) disp += N(MV.m.monto); if (MV.m.a === MV.de) disp -= N(MV.m.monto); }
  if (disp != null && monto > disp + 0.5) return err.textContent = `Solo tienes ${money(disp)} en ${MV.de === "didi" ? "el saldo DiDi" : LUGL[MV.de].toLowerCase()}.`;
  if (!store) return err.textContent = "Todavía se están cargando tus datos. Intenta en unos segundos.";
  const o = {id:MV.m ? MV.m.id : rid("m"), fecha:$("m-fecha").value || today(), de:MV.de, a:MV.a, monto, nota:$("m-nota").value.trim(), creado:MV.m ? MV.m.creado || Date.now() : Date.now()};
  await store.save("movs", o); doneSheet("sh-mov"); MV = null; toast(`Movido: ${LUGL[o.de]} → ${LUGL[o.a]}, ${money(o.monto)}.`);
});
$("m-del").addEventListener("click", () => { if (!MV || !MV.m || !store) return; const h = store.del("movs", MV.m.id); doneSheet("sh-mov"); MV = null;
  undoToast("Movimiento borrado.", () => { if (h.undo()) toast("Movimiento recuperado."); }); });
// ajustar saldos
function openCaja() { const L = lugares();
  $("k-ef").value = L ? mVal(Math.round(L.efectivo)) : ""; $("k-bk").value = L ? mVal(Math.round(L.banco)) : ""; $("k-dd").value = L ? mVal(Math.round(L.didi)) : "";
  $("k-err").textContent = ""; cajaTot(); openSheet("sh-caja"); }
function cajaTot() { const t = N($("k-ef").value) + N($("k-bk").value) + N($("k-dd").value); $("k-tot").innerHTML = `Total: <b>${money(t)}</b>`; }
$("sh-caja").addEventListener("input", e => { if (e.target.classList.contains("money")) moneyFmtInput(e.target); cajaTot(); });
$("k-save").addEventListener("click", () => {
  const prev = C.caja;
  C.caja = {efectivo:N($("k-ef").value), banco:N($("k-bk").value), didi:N($("k-dd").value), desde:Date.now()}; saveConfig(); doneSheet("sh-caja");
  undoToast("Saldos guardados.", () => { C.caja = prev; saveConfig(); toast("Saldos anteriores recuperados."); });
});
document.addEventListener("click", e => {
  if (e.target.closest("#btn-mov")) { openMov(null); return; }
  if (e.target.closest("#btn-sub")) { openMov(null, true); return; }
  if (e.target.closest("#btn-caja")) { openCaja(); return; }
  const mv = e.target.closest("[data-mov]"); if (mv) { const m = S.movs.find(x => x.id === mv.dataset.mov); if (m) openMov(m); }
});


// ---------- consumo medido: avisa y tú decides si se usa ----------
function kmgPendiente() { const cs = consumo(), m = cs.medido, k = C.carro || {};
  if (!m || !(ND(k.kmgRef) > 0) || k.kmgUsar === "medido") return null;
  if (ND(k.kmgRech) > 0 && Math.abs(m.kmg - ND(k.kmgRech)) / ND(k.kmgRech) < 0.05) return null;
  return m; }
function kmgPrompt() { const m = kmgPendiente(); if (!m) return "";
  const ref = ND(C.carro.kmgRef), dif = Math.round((m.kmg - ref) / ref * 100);
  return `<div class="av info" id="kmg-av"><strong>Ya medimos el consumo real de tu carro</strong>Medido: <b>${dec1(m.kmg)} km/gal</b>, ${esc(m.corto)}. Ahora usas tu referencia de ${dec1(ref)} km/gal${dif ? ` (el medido rinde ${Math.abs(dif)} % ${dif > 0 ? "más" : "menos"})` : ""}. ¿Cuál usamos?
    <div class="av-act"><button class="btn small" type="button" data-kmg-ok>Usar ${dec1(m.kmg)} km/gal</button><button class="btn ghost small" type="button" data-kmg-no>Seguir con ${dec1(ref)}</button></div></div>`; }
async function recalcGasTurnos(kmg) { let n = 0;
  for (const t of S.turnos.slice()) { if (!(N(t.km) > 0) || !t.gasAuto) continue; const p = precioEn(t.fecha); if (!p) continue;
    const g = Math.round(N(t.km) / kmg * p.precio / 100) * 100; if (g !== N(t.gasolina)) { await store.save("turnos", Object.assign({}, t, {gasolina:g})); n++; } }
  return n; }
document.addEventListener("click", e => {
  if (e.target.closest("[data-kmg-ok]")) { const m = kmgPendiente(); if (!m) return;
    askConfirm({title:`¿Usar ${dec1(m.kmg)} km/gal?`, text:"Desde ahora la gasolina de cada turno se calcula con tu consumo medido, y se sigue afinando con cada lectura y tanqueo. ¿Recalculo también la gasolina de tus turnos anteriores con kilometraje?", yesLabel:"Sí, recalcular", noLabel:"Solo de aquí en adelante",
      yes:async () => { C.carro = Object.assign({}, C.carro, {kmgUsar:"medido"}); saveConfig(); const n = store ? await recalcGasTurnos(m.kmg) : 0; toast(`Listo: usas ${dec1(m.kmg)} km/gal${n ? ` y recalculé ${n} ${pl(n,"turno","turnos")}` : ""}.`); },
      no:() => { C.carro = Object.assign({}, C.carro, {kmgUsar:"medido"}); saveConfig(); toast(`Listo: desde ahora usas ${dec1(m.kmg)} km/gal.`); }});
    return; }
  if (e.target.closest("[data-kmg-no]")) { const m = kmgPendiente(); if (!m) return; C.carro = Object.assign({}, C.carro, {kmgRech:Math.round(m.kmg * 10) / 10}); saveConfig();
    toast(`Sigues con ${dec1(ND(C.carro.kmgRef))} km/gal. Te aviso si el medido cambia.`); }
});

// ---------- gasolina: tarjeta de Hoy, pestaña y tanqueos ----------
// de qué turno sale lo que falta reponer (en Análisis y en Gasolina)
function desgRep(rp, sub) {
  if (!rp.gal || !(rp.items.length || rp.deuda > 0)) return "";
  const fila = (a, b) => `<div class="mini"><span>${a}</span><b>${b}</b></div>`;
  return (sub ? `<h3 class="sub-h">Por reponer</h3>` : "") + `<div>`
    + (rp.deuda > 0 && rp.last ? fila(`Faltó en el tanqueo del ${esc(shortD(rp.last.fecha))}`, money(rp.deuda)) : "")
    + rp.items.map(i => fila(`${esc(shortD(i.fecha))}${i.inicio ? " · " + esc(i.inicio) + (i.fin ? "–" + esc(i.fin) : "") : ""} · ${fmtN(i.km)} km${i.pend ? " · falta la plata" : ""}`, money(i.pesos))).join("")
    + fila(`<b>Total</b> · ≈ ${dec2(rp.gal)} gal`, `<b>${money(rp.pesos)}</b>`) + `</div>`;
}
function renderGasHoy() {
  const cs = consumo(), pr = precioEn(), t0 = today(), k = kmAgg(S.turnos.filter(t => inRange(t, monday(t0), t0))), rp = porReponer();
  const st = (kk, v, sub) => `<div class="stat"><div class="k">${kk}</div><div class="v">${v}</div>${sub ? `<div class="s">${sub}</div>` : ""}</div>`;
  const dp = pr && cs.precioAnt && cs.precioAnt !== pr.precio ? pr.precio - cs.precioAnt : 0;
  const precioSub = !pr ? "Registra un tanqueo" : pr.ref ? "De referencia" : dp ? `${dp > 0 ? "Subió" : "Bajó"} ${money(Math.abs(dp))} vs. el anterior` : `Del ${esc(shortD(pr.fecha))}`;
  let rep = ""; const desg = desgRep(rp, true);
  if (!rp.km && rp.deuda > 0 && rp.gal) rep = "";
  else if (rp.km && rp.gal && !desg) rep = `<div class="repo">${rp.last ? `Desde tu tanqueo del ${esc(fD(rp.last.fecha))}` : "Hasta hoy"} recorriste <b>${fmtN(rp.km)} km</b> en turnos: repón ≈ <b>${dec2(rp.gal)} gal</b>${rp.pesos ? ` (≈ ${money(Math.round(rp.pesos / 100) * 100)})` : ""}.</div>`;
  const nv = nivelAhora(cs.kmg);
  if (nv) rep = `<div class="repo" style="background:var(--elev)">En el tanque tienes ≈ <b>${rayTxt(Math.round(nv.rayas * 10) / 10)} de ${nv.ti.tot} rayas</b> · ${dec2(nv.gal)} gal${cs.kmg ? ` · te alcanza para ≈ <b>${fmtN(nv.gal * cs.kmg)} km</b>` : ""}.</div>` + rep;
  setHTML($("hoy-gas-card"), `<div class="h2row"><h2>Gasolina</h2><button class="ico btn small" type="button" data-tanq aria-label="Registrar tanqueo" title="Registrar tanqueo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>
    <div class="stats">${st("Consumo", cs.kmg ? dec1(cs.kmg) + '<small style="font-size:13px"> km/gal</small>' : "—", cs.kmg ? esc(cs.corto) : `<button type="button" class="linkbtn" data-go-gas style="padding:0;font-size:12px">Pon los datos de tu carro</button>`)}
    ${st("Precio del galón", pr ? money(pr.precio) : "—", precioSub)}
    ${st("Gasolina por km", cs.porKm ? money(cs.porKm) : "—", "")}
    ${st("Pago por km, semana", k.ingKm ? money(k.ingKm) : "—", k.km ? `${fmtN(k.km)} km` : "")}</div>${rep}${desg}`);
}
let carBusy = false;
function renderGas() {
  const k = C.carro || {};
  { const kmg = ND(k.kmgRef) || ND(k.kmgIA); $("car-res").textContent = [[k.marca, k.modelo, k.anio].filter(Boolean).join(" "), kmg ? `${dec1(kmg)} km/gal` : "", ND(k.tanqueGal) ? `tanque ${dec1(ND(k.tanqueGal))} gal` : ""].filter(Boolean).join(" · ") || "Pon los datos de tu carro";
    }
  setVal("car-marca", k.marca || ""); setVal("car-modelo", k.modelo || ""); setVal("car-anio", String(k.anio || ""));
  if (!carBusy) { const st = $("car-st"); st.className = "odo-st" + (ND(k.kmgIA) ? " ok" : "");
    st.textContent = ND(k.kmgIA) ? `La IA estima unos ${dec1(ND(k.kmgIA))} km por galón en ciudad${ND(k.kmgMin) && ND(k.kmgMax) ? ` (entre ${dec1(ND(k.kmgMin))} y ${dec1(ND(k.kmgMax))})` : ""}.${k.kmgNota ? " " + k.kmgNota : ""}` : ""; }
  const cs = consumo(), pr = precioEn();
  setVal("car-rayas", N(k.rayasTotal) ? String(N(k.rayasTotal)) : ""); setVal("car-precio", N(k.precioRef) ? mVal(k.precioRef) : ""); setVal("car-kmgref", ND(k.kmgRef) ? rayTxt(ND(k.kmgRef)) : ""); setVal("car-tanque", ND(k.tanqueGal) ? rayTxt(ND(k.tanqueGal)) : "");
  $("car-tanque").placeholder = ND(k.tanqueIA) ? `Estimada: ${rayTxt(ND(k.tanqueIA))}` : "Ej: 9";
  { const ti = tanqueInfo(), nv = nivelAhora(cs.kmg);
    setHTML($("raya-eq"), !ti ? (N(k.rayasTotal) ? `<p class="hint">Falta la capacidad del tanque: escríbela arriba.</p>` : `<p class="hint">Pon cuántas rayas marca el tablero con el tanque lleno para saber cuánta gasolina tienes por rayas.</p>`) :
      `<div class="repo" style="background:var(--elev)">Cada raya ≈ <b>${dec2(ti.gpr)} gal</b>${pr ? ` ≈ <b>${money(Math.round(ti.gpr * pr.precio / 100) * 100)}</b>` : ""}${cs.kmg ? ` ≈ <b>${fmtN(ti.gpr * cs.kmg)} km</b>` : ""} · tanque de ${dec1(ti.cap)} gal en ${ti.tot} rayas.` +
      (nv ? `<br>Ahora tienes ≈ <b>${rayTxt(Math.round(nv.rayas * 10) / 10)} de ${ti.tot} rayas</b>: ${dec2(nv.gal)} gal${pr ? ` (≈ ${money(Math.round(nv.gal * pr.precio / 100) * 100)})` : ""}${cs.kmg ? `, te alcanza para ≈ ${fmtN(nv.gal * cs.kmg)} km` : ""}.` : "") + `</div>`); }
  { const rp = porReponer(), d = desgRep(rp, false);
    setHTML($("rep-card"), `<div class="h2row"><h2>Por reponer</h2><button class="ico btn small" type="button" data-tanq aria-label="Registrar tanqueo" title="Registrar tanqueo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>`
      + (d ? `${rp.last ? `<p class="hint">Desde el tanqueo del ${esc(fD(rp.last.fecha))}</p>` : ""}${d}` : `<p class="hint">Nada por reponer.</p>`)); }
  const ints = cs.ints.slice(-6).reverse();
  let trend = "";
  if (cs.ints.length >= 2) { const l = cs.ints[cs.ints.length - 1], prev = cs.ints.slice(-4, -1), avg = prev.reduce((x, i) => x + i.km, 0) / prev.reduce((x, i) => x + i.gal, 0), lk = l.km / l.gal, pc = Math.round((lk - avg) / avg * 100);
    trend = Math.abs(pc) < 5 ? `<div class="repo" style="background:var(--menta)">Tu último tanque rindió parecido a los anteriores (${dec1(lk)} km/gal).</div>` :
      pc < 0 ? `<div class="repo">Tu último tanque rindió <b>${Math.abs(pc)} % menos</b> (${dec1(lk)} vs. ${dec1(avg)} km/gal). Revisa la presión de las llantas, el aire acondicionado, el tráfico o si toca mantenimiento.</div>` :
      `<div class="repo" style="background:var(--menta)">Tu último tanque rindió <b>${pc} % más</b> (${dec1(lk)} vs. ${dec1(avg)} km/gal).</div>`; }
  setHTML($("cons-card"), `<h2>Consumo de tu carro</h2>${kmgPrompt()}
    <div class="acum-v">${cs.kmg ? dec1(cs.kmg) + '<small style="font-size:17px;font-weight:600"> km por galón</small>' : "—"}</div>
    <div class="acum-s">${cs.kmg ? esc(cs.detalle) : "Pon el consumo de referencia de tu carro, o registra dos tanqueos con tanque lleno y kilometraje para medirlo."}</div>
    <div class="stats"><div class="stat"><div class="k">Precio del galón</div><div class="v">${pr ? money(pr.precio) : "—"}</div><div class="s">${pr ? (pr.ref ? "De referencia" : "Último tanqueo, " + esc(shortD(pr.fecha))) : "Sin tanqueos"}</div></div>
    <div class="stat"><div class="k">Gasolina por km</div><div class="v">${cs.porKm ? money(cs.porKm) : "—"}</div><div class="s"></div></div></div>
    ${trend}
    ${ints.length ? `<h3 class="sub-h">De tanque lleno a tanque lleno</h3><div>${ints.map(i => `<div class="mini"><span>${esc(shortD(i.desde))} → ${esc(shortD(i.hasta))} · ${fmtN(i.km)} km · ${dec2(i.gal)} gal</span><b>${dec1(i.km / i.gal)} km/gal</b></div>`).join("")}</div>` : ""}`);
  const T = tanqOrd().reverse();
  setHTML($("tq-list"), T.length ? T.map(t => `<button type="button" class="row tap trow tq-row" data-tq="${esc(t.id)}">
    <div class="tr-top"><span class="t">${esc(fD(t.fecha))}${t.hora ? " · " + esc(t.hora) : ""}</span><span class="neta">${money(N(t.pesos))}</span></div>
    <div class="m">${dec2(galDe(t))} gal a ${money(N(t.precio))}${N(t.km) ? ` · tablero ${fmtN(N(t.km))} km` : " · sin kilometraje"}</div>
    <div class="pills"><span class="pill ${t.lleno ? "ok" : "sem"}">${t.lleno ? "Tanque lleno" : "Una cantidad"}</span></div></button>`).join("") : `<div class="empty">Aún no registras tanqueos.</div>`);
}
let carAbierto = false;
$("car-tg").addEventListener("click", () => { const ab = $("car-body").classList.toggle("hide") === false; carAbierto = ab; $("car-tg").setAttribute("aria-expanded", String(ab)); $("car-tg").querySelector(".linkbtn").textContent = ab ? "Cerrar" : "Editar"; });
["car-marca","car-modelo","car-anio"].forEach(id => $(id).addEventListener("change", e => { C.carro = Object.assign({}, C.carro, {[id.slice(4)]:e.target.value.trim()}); saveConfig(); }));
$("car-precio").addEventListener("input", e => moneyFmtInput(e.target));
$("car-kmgref").addEventListener("change", e => { const v = ND(e.target.value); C.carro = Object.assign({}, C.carro, {kmgRef:v >= 10 && v <= 150 ? Math.round(v * 10) / 10 : "", kmgUsar:"", kmgRech:""}); saveConfig(); });
$("car-precio").addEventListener("change", e => { const v = N(e.target.value); C.carro = Object.assign({}, C.carro, {precioRef:v >= 5000 && v <= 40000 ? v : ""}); saveConfig(); });
$("car-rayas").addEventListener("change", e => { const v = N(e.target.value); C.carro = Object.assign({}, C.carro, {rayasTotal:v >= 2 && v <= 20 ? v : ""}); saveConfig(); });
$("car-tanque").addEventListener("change", e => { const v = ND(e.target.value); C.carro = Object.assign({}, C.carro, {tanqueGal:v >= 4 && v <= 40 ? Math.round(v * 10) / 10 : ""}); saveConfig(); });
$("car-ia").addEventListener("click", async () => {
  const k = C.carro, st = $("car-st");
  C.carro = Object.assign({}, C.carro); ["car-marca","car-modelo","car-anio"].forEach(id => { C.carro[id.slice(4)] = $(id).value.trim(); });
  if (!k.marca || !k.modelo) { st.className = "odo-st bad"; st.textContent = "Escribe al menos la marca y el modelo."; return; }
  carBusy = true; $("car-ia").disabled = true; st.className = "odo-st busy"; st.textContent = "La IA está estimando el consumo de tu carro…";
  try { const r = await estimarCarro(); C.carro = Object.assign({}, C.carro, {kmgIA:Math.round(r.kmg * 10) / 10, kmgMin:r.min, kmgMax:r.max, kmgNota:r.nota, tanqueIA:r.tanque, kmgKey:[k.marca, k.modelo, k.anio].join("|")});
    carBusy = false; saveConfig(); toast("Consumo estimado."); }
  catch (e) { carBusy = false; st.className = "odo-st bad"; st.textContent = e && e.code === "invalid_json" ? "La IA no dio un número claro. Revisa el modelo y vuelve a intentar." : iaErr(e).replace(" Escribe el número a mano.", "").replace(" Puedes escribir el número a mano.", ""); saveConfig(); }
  finally { $("car-ia").disabled = false; }
});
let TQ = null;
function openTanq(t) {
  const lastQ = tanqOrd().slice(-1)[0];
  TQ = {t, lleno:t ? !!t.lleno : null, de:t ? t.pagoDe || "efectivo" : (lastQ && lastQ.pagoDe) || "efectivo"}; const pr = precioEn(); setSeg("q-de", TQ.de);
  $("q-title").textContent = t ? "Editar tanqueo" : "Registrar tanqueo";
  $("q-pesos").value = t ? mVal(t.pesos) : ""; $("q-precio").value = t ? mVal(t.precio) : pr ? mVal(pr.precio) : "";
  $("q-km").value = t && N(t.km) ? fmtN(N(t.km)) : ""; $("q-ray").value = t ? rayTxt(t.rayasAntes) : ""; $("q-fecha").value = t ? t.fecha : today(); $("q-hora").value = t ? t.hora || "" : nowHM();
  qLleno(); $("q-km-st").textContent = ""; $("q-km-st").className = "odo-st"; $("q-err").textContent = "";
  $("q-del").classList.toggle("hide", !t); qGal(); qRep(!!t); openSheet("sh-tanq");
}
function qRep(edit) { const el = $("q-rep"), rp = edit ? null : porReponer(), ok = rp && rp.pesos > 0;
  el.classList.toggle("hide", !ok); if (!ok) return;
  el.innerHTML = `<span>Gastado desde el último tanqueo<small style="display:block;color:var(--muted);font-size:12px">${rp.n} ${rp.n === 1 ? "turno" : "turnos"} · ${dec2(rp.gal)} gal${rp.deuda > 0 ? ` · incluye ${money(Math.round(rp.deuda / 100) * 100)} que no repusiste antes` : ""}</small></span><b>${money(Math.round(rp.pesos / 100) * 100)}</b>`; }
function qGal() { const p = N($("q-pesos").value), pr = N($("q-precio").value); $("q-gal").innerHTML = p && pr ? `≈ <b>${dec2(p / pr)} galones</b>` : ""; }
$("sh-tanq").addEventListener("input", e => { if (e.target.classList.contains("money") || e.target.id === "q-km") moneyFmtInput(e.target); qGal(); });
$("q-de").addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (!b || !TQ) return; TQ.de = b.dataset.v; setSeg("q-de", TQ.de); });
// llenar o echar una cantidad: se elige a propósito (sin opción marcada de antemano) para no equivocarse
function qLleno() { const v = !TQ || TQ.lleno == null ? "" : TQ.lleno ? "1" : "0"; setSeg("q-lleno", v);
  document.querySelectorAll("#q-lleno button").forEach(b => b.setAttribute("aria-checked", String(b.dataset.v === v))); $("q-lleno").classList.remove("pide"); if (v && /^Elige si/.test($("q-err").textContent)) $("q-err").textContent = "";
  $("q-lleno-h").textContent = v === "1" ? "Con el tanque lleno, lo que debías reponer vuelve a cero." : v === "0" ? "Si pagaste menos de lo que gastaste, la diferencia queda por reponer." : ""; }
$("q-lleno").addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (!b || !TQ) return; TQ.lleno = b.dataset.v === "1"; qLleno(); });
$("q-save").addEventListener("click", async () => {
  if (!TQ) return; const err = $("q-err"), pesos = N($("q-pesos").value), precio = N($("q-precio").value), km = N($("q-km").value);
  if (!(pesos > 0)) return err.textContent = "Escribe cuánto pagaste.";
  if (!(precio > 0)) return err.textContent = "Escribe el precio del galón (está en el surtidor o en la factura).";
  if (precio > pesos * 5 && pesos < 5000) return err.textContent = "Revisa los valores: el precio del galón parece mayor que lo que pagaste.";
  if (TQ.lleno == null) { $("q-lleno").classList.add("pide"); return err.textContent = "Elige si llenaste el tanque o echaste una cantidad."; }
  if (!store) return err.textContent = "Todavía se están cargando tus datos. Intenta en unos segundos.";
  const o = {id:TQ.t ? TQ.t.id : rid("q"), fecha:$("q-fecha").value || today(), hora:$("q-hora").value || "", pesos, precio, galones:Math.round(pesos / precio * 1000) / 1000, lleno:TQ.lleno, km, rayasAntes:rayVal($("q-ray").value), pagoDe:TQ.de, creado:TQ.t ? TQ.t.creado || Date.now() : Date.now()};
  await store.save("tanqueos", o); doneSheet("sh-tanq"); TQ = null; toast("Tanqueo guardado.");
});
$("q-del").addEventListener("click", () => { if (!TQ || !TQ.t || !store) return; const h = store.del("tanqueos", TQ.t.id); doneSheet("sh-tanq"); TQ = null;
  undoToast("Tanqueo borrado.", () => { if (h.undo()) toast("Tanqueo recuperado."); }); });

// ---------- diagnóstico de la IA ----------
const DIAG_K = "conduccion-diag", IAOK_K = "conduccion-ia-ok";
let diagRun = null, diagErr = "", diagT = null, autoSig = null;
const r0 = x => x == null ? null : Math.round(x);
function diagDatos() {
  const out = {fechaHoy:today()};
  const st = (P) => { const x = statsDe(P.list); return {periodo:P.lb + (P.sub ? ` (${P.sub})` : ""), turnos:x.n, gananciaNeta:r0(x.neta), ingreso:r0(x.ing), horas:Math.round(x.horas * 10) / 10, netaPorHora:r0(x.nh), km:r0(x.km), pagoPorKm:r0(x.ingKm), netaPorKm:r0(x.netaKm), gasolina:r0(x.gas), gasolinaPorKm:r0(x.gasKm)}; };
  ["dia","semana"].forEach(m => { const P = cmpPer(m); if (P.ahora && P.antes && (P.ahora.list.length || P.antes.list.length)) out[m === "dia" ? "ultimoDiaVsAnterior" : "semanaVsSemanaPasada"] = {antes:st(P.antes), ahora:st(P.ahora)}; });
  const cs = consumo(), pr = precioEn();
  out.gasolina = {kmPorGalon:cs.kmg ? Math.round(cs.kmg * 10) / 10 : null, deDondeSale:cs.detalle || null, tanquesLlenosRecientes:cs.ints.slice(-4).map(i => ({desde:i.desde, hasta:i.hasta, km:r0(i.km), galones:Math.round(i.gal * 100) / 100, kmPorGalon:Math.round(i.km / i.gal * 10) / 10})),
    precioGalon:pr ? pr.precio : null, precioGalonAnterior:cs.precioAnt, gasolinaPorKm:r0(cs.porKm)};
  { const nv = nivelAhora(cs.kmg); if (nv) out.gasolina.enElTanque = {rayas:Math.round(nv.rayas * 10) / 10, deRayas:nv.ti.tot, galones:Math.round(nv.gal * 100) / 100}; }
  const I = metaInfo(); if (I) out.meta = {monto:I.monto, llevas:r0(I.a.neta), falta:r0(Math.max(0, I.falta)), diasQuedan:I.quedan, cuotaDiaria:r0(I.diaM)};
  return out;
}
const hashStr = x => { let h = 0; for (let i = 0; i < x.length; i++) h = (h * 31 + x.charCodeAt(i)) | 0; return String(h); };
const diagLeer = () => { try { return JSON.parse(localStorage.getItem(DIAG_K)); } catch (e) { return null; } };
const hace = ts => { const m = Math.round((Date.now() - ts) / 60000); if (m < 1) return "Hace un momento."; if (m < 60) return `Hace ${m} min.`; const d = new Date(ts);
  return iso(d) === today() ? `Hoy a las ${pad(d.getHours())}:${pad(d.getMinutes())}.` : `El ${shortD(iso(d))}.`; };
const tieneDatos = d => !!(d.ultimoDiaVsAnterior || d.semanaVsSemanaPasada || d.gasolina.kmPorGalon);
async function pedirDiag(auto) {
  if (diagRun) return;
  const datos = diagDatos(); if (!tieneDatos(datos)) { if (!auto) { diagErr = "Registra turnos en al menos dos días para tener con qué comparar."; renderIA(); } return; }
  const sig = hashStr(JSON.stringify(datos)), s = await iaGet();
  if (!s) { diagErr = "La IA no está disponible aquí."; renderIA(); return; }
  diagRun = new AbortController(); diagErr = ""; renderIA();
  try {
    const r = await s.json(`Eres el asesor de un conductor de apps de transporte (Uber, DiDi, InDrive). Con estos datos (pesos colombianos; la ganancia neta ya descuenta comisiones y gasolina; los km salen del tablero del carro) escribe un diagnóstico breve y directo, en español de Colombia, tuteándolo.
Compara el último día con el anterior y esta semana con la semana pasada (a la misma altura): di cuánto ganó más o menos en plata y en neta por hora, y qué pasó con los kilómetros, el pago por km y la gasolina por km. Evalúa el consumo de gasolina (km por galón y pesos por km) y si está empeorando o mejorando según los tanques llenos. Si hay meta, di si va bien. Termina con una recomendación concreta. Usa solo los números de los datos; si falta algo, dilo en vez de inventarlo.
Responde solo con JSON: {"titular": "una frase de máximo 12 palabras", "puntos": ["de 3 a 5 frases cortas"]}

DATOS:
${JSON.stringify(datos)}`, {signal:diagRun.signal});
    const titular = r && typeof r.titular === "string" ? r.titular.trim() : "", puntos = r && Array.isArray(r.puntos) ? r.puntos.filter(x => typeof x === "string" && x.trim()).map(x => x.trim()).slice(0, 6) : [];
    if (!titular && !puntos.length) throw {code:"invalid_json"};
    try { localStorage.setItem(DIAG_K, JSON.stringify({sig, at:Date.now(), titular, puntos})); localStorage.setItem(IAOK_K, "1"); } catch (e) {}
  } catch (e) {
    const c = e && e.code;
    if (c !== "cancelled") diagErr = c === "invalid_json" ? "La IA no respondió en el formato esperado. Intenta de nuevo." : iaErr(e).replace(" Escribe el número a mano.", "").replace(" Puedes escribir el número a mano.", "").replace("No se pudo leer. Intenta otra vez o escríbelo a mano.", "No se pudo hacer el diagnóstico. Intenta de nuevo.");
    if (["not_granted","sampling_disabled","not_declared","capability_disabled"].includes(c)) { try { localStorage.removeItem(IAOK_K); } catch (er) {} }
  } finally { diagRun = null; renderIA(); }
}
function renderIA() {
  const el = $("ia-box"), d = diagLeer(), datos = diagDatos(), sig = hashStr(JSON.stringify(datos)), viejo = !!(d && d.sig !== sig);
  const ab = iaAbierto();
  el.classList.toggle("cerr", !ab);
  let h = `<div class="ia-h"><button type="button" class="ia-tg" data-ia-tg aria-expanded="${ab}"><b>${ISPARK}Diagnóstico de la IA</b><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>${diagRun ? `<button class="btn ghost small" type="button" id="ia-stop">Detener</button>` : `<button class="btn ghost small" type="button" id="ia-go">${d ? "Actualizar" : "Pedir diagnóstico"}</button>`}</div>`;
  h += `<div class="ia-b">`;
  if (diagRun) h += `<p class="odo-st busy">Analizando tus turnos, kilómetros y gasolina…</p>`;
  if (d && (d.titular || (d.puntos || []).length)) h += `${d.titular ? `<div class="tit">${esc(d.titular)}</div>` : ""}<ul>${(d.puntos || []).map(p => `<li>${esc(p)}</li>`).join("")}</ul><div class="when">${viejo ? "Tienes datos nuevos desde este diagnóstico." : "Al día con tus datos."} ${hace(d.at)}</div>`;
  else if (!diagRun) h += `<p class="hint" style="margin:8px 0 0">La IA compara tus días y semanas, revisa tu consumo de gasolina por km y te dice qué cambiar. Después de la primera vez se actualiza sola cuando registras turnos o tanqueos.</p>`;
  if (diagErr) h += `<p class="odo-st bad">${esc(diagErr)}</p>`;
  h += `</div>`;
  if (!ab && d && d.titular) h += `<button type="button" class="ia-prev" data-ia-tg>${esc(d.titular)}</button>`;
  setHTML(el, h);
  if ((viejo || !d) && tieneDatos(datos)) maybeAuto(sig);
}
let iaAb = null;
function iaAbierto() { if (iaAb == null) { iaAb = false; try { iaAb = localStorage.getItem("conduccion-ia-abierto") === "1"; } catch (e) {} } return iaAb; }
$("ia-box").addEventListener("click", e => { if (!e.target.closest("[data-ia-tg]")) return;
  iaAb = !iaAbierto(); try { localStorage.setItem("conduccion-ia-abierto", iaAb ? "1" : "0"); } catch (er) {}
  renderIA(); });
function maybeAuto(sig) {
  let ok = false; try { ok = localStorage.getItem(IAOK_K) === "1"; } catch (e) {}
  if (!ok || diagRun || autoSig === sig || view !== "analisis" || !store) return;
  clearTimeout(diagT); diagT = setTimeout(() => { if (autoSig === sig || diagRun) return; autoSig = sig; pedirDiag(true); }, 4000);
}

// ---------- apps activas (Inscripción) ----------
function renderActivas() {
  const act = C.apps.filter(ap => (C.insc[ap.id] || {}).desde), el = $("pn-activas"); if (!el) return;
  el.innerHTML = act.length ? act.map(ap => `<div class="mini"><span>${tag(ap.id)}</span><span>${esc(ap.nombre)} activa desde ${esc(fDL(C.insc[ap.id].desde))}</span></div>`).join("")
    : `<div class="empty">Cuando completes los requisitos de una app en Inscripción, aparece aquí.</div>`;
}

document.addEventListener("click", e => {
  if (e.target.closest("[data-tanq]")) { openTanq(null); return; }
  const tq = e.target.closest("[data-tq]"); if (tq) { const t = S.tanqueos.find(x => x.id === tq.dataset.tq); if (t) openTanq(t); return; }
  const rr = e.target.closest("[data-ret]"); if (rr) { const r = S.retiros.find(x => x.id === rr.dataset.ret); if (r) openRet(r); return; }
  if (e.target.closest("#btn-ret")) { openRet(null); return; }
  if (e.target.closest("#ret-all")) { movAll = !movAll; renderAcum(); return; }
  if (e.target.closest("[data-go-gas]")) { if (!$("sh-turno").classList.contains("hide")) tryClose("sh-turno", false); if ($("sh-turno").classList.contains("hide")) showView("gas"); return; }
  if (e.target.closest("#ia-go")) { pedirDiag(false); return; }
  if (e.target.closest("#ia-stop")) { if (diagRun) diagRun.abort(); return; }
});

// ---------- eventos generales ----------
document.addEventListener("click", e => {
  const v = e.target.closest("[data-view]"); if (v && v.closest("nav")) { showView(v.dataset.view); return; }
  const ed = e.target.closest("[data-edit]"); if (ed) { const t = S.turnos.find(x => x.id === ed.dataset.edit); if (t) openTurno(t); return; }
  if (e.target.closest("[data-reg]")) { openTurno(null); return; }
  if (e.target.id === "exp-copy") { const p = periodos().find(x => x.k === "w4"); copyText(buildSummary(p), "Resumen de 4 semanas copiado. Pégaselo a Claude."); }
});
$("btn-reg").addEventListener("click", () => openTurno(null));
$("btn-ini").addEventListener("click", () => { const r = C.enCurso;
  if (r && r.terminado) openTurno(null, {fecha:r.fecha, inicio:r.inicio, fin:r.fin, kmIni:N(r.kmIni), kmFin:N(r.kmFin), rayasIni:r.rayasIni, rayasFin:r.rayasFin});
  else openOdo(r ? "fin" : "ini"); });
document.addEventListener("click", e => { if (e.target.id === "run-fix") openOdo("fin"); });
$("ep-btn").addEventListener("click", () => {
  if (VEN() !== C.modo) { ventanaSel = null; showView(AUX.includes(view) ? prevView : view); toast(`Volviste a ${MODOL[C.modo].toLowerCase()}.`); return; }
  openEpoca(); });

$("btn-metas").addEventListener("click", () => showView(view === "metas" ? prevView : "metas"));
$("metas-back").addEventListener("click", () => showView(prevView));
// ---------- cambio de época ----------
let EP = null;
const movibles = (sel, desde) => S.turnos.filter(t => t.fecha >= desde && epTurno(t) !== sel);
let PER = null;
const perDirty = () => PER && JSON.stringify(PER) !== JSON.stringify(C.periodos || []);
function openEpoca() { PER = JSON.parse(JSON.stringify(C.periodos || [])); $("per-list").innerHTML = ""; $("per-err").textContent = ""; EP = {sel:otraEp(C.modo)}; $("ep-desde").value = today(); $("ep-desde").max = today(); $("ep-mover").checked = true; $("ep-err").textContent = ""; renderEpoca(); openSheet("sh-epoca"); }
function renderPer() {
  const t0 = today(), act = periodoDe(t0, PER);
  morph($("per-list"), PER.length ? PER.map(x => `<div class="per-row ${act === x ? "on" : ""}" data-per="${esc(x.id)}">
      <div class="seg"><button type="button" data-pm="semestre" aria-pressed="${x.modo === "semestre"}">Semestre</button><button type="button" data-pm="vacaciones" aria-pressed="${x.modo === "vacaciones"}">Vacaciones</button></div>
      <button class="xb" type="button" data-per-del aria-label="Quitar período">×</button>
      <div class="per-dates"><input class="inp sm" type="date" data-k="desde" value="${esc(x.desde)}" aria-label="Desde"><span>al</span><input class="inp sm" type="date" data-k="hasta" value="${esc(x.hasta)}" aria-label="Hasta"></div>
      ${act === x ? '<span class="hoy">Hoy estás en este período</span>' : ""}</div>`).join("") : '<p class="hint">Aún no tienes fechas. Agrega tu semestre o tus vacaciones.</p>');
  $("per-save-w").classList.toggle("hide", !perDirty());
}
function renderEpoca() {
  if (!EP) return;
  renderPer();
  const mo = motivoActual();
  $("ep-estado").innerHTML = `Hoy estás en <b>${MODOL[C.modo].toLowerCase()}</b>${mo.txt ? " " + esc(mo.txt) : ""}.`;

  document.querySelectorAll("#ep-opts [data-ep]").forEach(b => { b.setAttribute("aria-pressed", String(b.dataset.ep === EP.sel)); b.querySelector(".act").textContent = b.dataset.ep === C.modo ? "Época actual" : ""; });
  const desde = $("ep-desde").value || today(), n = EP.sel !== C.modo ? movibles(EP.sel, desde).length : 0;
  $("ep-mover-w").classList.toggle("hide", !n);
  $("ep-mover-t").textContent = n ? `Pasar a ${MODOL[EP.sel].toLowerCase()} ${n === 1 ? "el turno registrado" : `los ${n} turnos registrados`} desde esa fecha` : "";
  $("ep-save").textContent = EP.sel === C.modo ? "Listo" : `Empezar ${MODOL[EP.sel].toLowerCase()}`;
  $("ep-save").classList.toggle("hide", EP.sel === C.modo);
  $("ep-ver").textContent = `Solo ver ${MODOL[otraEp(C.modo)].toLowerCase()}`;
  const trim = EP.sel !== C.modo ? (C.periodos || []).filter(x => perOk(x) && x.modo !== EP.sel && x.desde <= desde && desde <= x.hasta) : [];
  $("ep-trim").textContent = trim.map(x => x.desde < desde ? `Tu ${MODOL[x.modo].toLowerCase()} (${fDL(x.desde)}–${fDL(x.hasta)}) terminará el ${fDL(addD(desde, -1))}.` : `Se quita tu ${MODOL[x.modo].toLowerCase()} del ${fDL(x.desde)} al ${fDL(x.hasta)}.`).join(" ");
  const hh = realEp(histEp()).reverse();
  $("ep-hist").innerHTML = hh.length ? hh.map(e => `<div class="mini"><span>${modoPill(e.modo)}</span><span>desde el ${esc(fDL(e.desde))}</span></div>`).join("") : `<div class="empty">Aún no has cambiado de época.</div>`;
  $("ep-undo").classList.toggle("hide", !hh.length);
}
function perValid(arr) {
  for (const x of arr) { if (!x.desde || !x.hasta) return "Completa las dos fechas de cada período."; if (x.desde > x.hasta) return "En un período, la fecha de inicio va antes que la de fin."; }
  const s2 = perSort(arr); for (let i = 1; i < s2.length; i++) if (s2[i].desde <= s2[i - 1].hasta) return `Se cruzan dos períodos: ${fDL(s2[i - 1].desde)}–${fDL(s2[i - 1].hasta)} y ${fDL(s2[i].desde)}–${fDL(s2[i].hasta)}.`;
  return "";
}
["click","change"].forEach(ev => $("per-list").addEventListener(ev, () => { $("per-err").textContent = ""; }));
$("per-list").addEventListener("click", e => { const row = e.target.closest("[data-per]"); if (!row) return; const x = PER.find(y => y.id === row.dataset.per); if (!x) return;
  const b = e.target.closest("[data-pm]"); if (b) { x.modo = b.dataset.pm; renderPer(); return; }
  if (e.target.closest("[data-per-del]")) { PER = PER.filter(y => y !== x); renderPer(); } });
$("per-list").addEventListener("change", e => { const row = e.target.closest("[data-per]"), k = e.target.dataset.k; if (!row || !k) return; const x = PER.find(y => y.id === row.dataset.per); if (x) { x[k] = e.target.value; renderPer(); } });
document.querySelectorAll("[data-per-add]").forEach(b => b.addEventListener("click", () => {
  const last = perSort(PER).pop(), desde = last ? addD(last.hasta, 1) : today();
  PER.push({id:rid("p"), modo:b.dataset.perAdd, desde, hasta:addD(desde, b.dataset.perAdd === "semestre" ? 125 : 55)}); $("per-err").textContent = ""; renderPer(); }));
$("per-save").addEventListener("click", () => {
  const msg = perValid(PER); if (msg) { $("per-err").textContent = msg; return; }
  $("per-err").textContent = "";
  const prev = {per:JSON.parse(JSON.stringify(C.periodos || [])), modo:C.modo};
  // los turnos que caen dentro de un período quedan en la época de ese período
  const moved = S.turnos.filter(t => { const p = periodoDe(t.fecha, PER); return p && epTurno(t) !== p.modo; });
  C.periodos = JSON.parse(JSON.stringify(PER)); C.modo = epocaDe(today()); ventanaSel = null; cfgModo = C.modo;
  moved.forEach(t => store && store.save("turnos", Object.assign({}, t, {modo:periodoDe(t.fecha).modo})));
  saveConfig(); doneSheet("sh-epoca"); showView(AUX.includes(view) ? prevView : view);
  undoToast(`Fechas guardadas. Estás en ${MODOL[C.modo].toLowerCase()}` + (moved.length ? ` · ${moved.length} ${pl(moved.length,"turno cambió","turnos cambiaron")} de época.` : "."),
    () => { C.periodos = prev.per; C.modo = prev.modo; C.modo = hayCalendario() ? epocaDe(today()) : prev.modo; moved.forEach(t => store && store.save("turnos", t)); saveConfig(); showView(view); toast("Cambio de fechas deshecho."); });
});
function applyEpoca(sel, desde, mover) {
  const prev = {modo:C.modo, epocas:JSON.parse(JSON.stringify(C.epocas || [])), per:JSON.parse(JSON.stringify(C.periodos || []))};
  // si el cambio cae dentro de un período de la otra época, ese período termina el día anterior
  C.periodos = (C.periodos || []).map(x => Object.assign({}, x)).filter(x => {
    if (!perOk(x) || x.modo === sel || !(x.desde <= desde && desde <= x.hasta)) return true;
    if (x.desde < desde) { x.hasta = addD(desde, -1); return true; } return false; });
  let h = histEp(); if (!h.length) h = [{modo:C.modo, desde:"2000-01-01"}];
  h = h.filter(e => e.desde < desde); h.push({modo:sel, desde});
  const moved = mover ? movibles(sel, desde) : [];
  C.epocas = h; C.modo = epocaDe(today()); ventanaSel = null; cfgModo = C.modo;
  moved.forEach(t => store && store.save("turnos", Object.assign({}, t, {modo:sel})));
  saveConfig();
  return () => { C.modo = prev.modo; C.epocas = prev.epocas; C.periodos = prev.per; ventanaSel = null; cfgModo = C.modo; moved.forEach(t => store && store.save("turnos", t)); saveConfig(); };
}
$("ep-opts").addEventListener("click", e => { const b = e.target.closest("[data-ep]"); if (!b) return; EP.sel = b.dataset.ep; renderEpoca(); });
$("ep-desde").addEventListener("change", renderEpoca);
$("ep-ver").addEventListener("click", () => { ventanaSel = otraEp(C.modo); doneSheet("sh-epoca"); showView(AUX.includes(view) ? prevView : view); });
$("ep-save").addEventListener("click", () => {
  if (!EP || EP.sel === C.modo) { doneSheet("sh-epoca"); return; }
  const desde = $("ep-desde").value;
  if (!desde || desde > today()) { $("ep-err").textContent = "Elige hoy o un día anterior."; return; }
  const undo = applyEpoca(EP.sel, desde, !$("ep-mover-w").classList.contains("hide") && $("ep-mover").checked);
  doneSheet("sh-epoca"); showView(AUX.includes(view) ? prevView : view);
  undoToast(`Ahora estás en ${MODOL[C.modo].toLowerCase()}.`, () => { undo(); showView(view); toast("Cambio de época deshecho."); });
});
// retroceder: quitar el último cambio de época
$("ep-undo").addEventListener("click", () => {
  const all = histEp(), real = realEp(all), last = real[real.length - 1]; if (!last) return;
  const rest = all.filter(e => e !== last);
  const prevModo = (rest.filter(e => e.desde <= last.desde).pop() || {modo:otraEp(last.modo)}).modo;
  const back = S.turnos.filter(t => t.fecha >= last.desde && epTurno(t) === last.modo && last.modo !== prevModo);
  askConfirm({title:"¿Deshacer el último cambio de época?", yesLabel:"Deshacer cambio", noLabel:"Cancelar",
    text:`Se quita el paso a ${MODOL[last.modo].toLowerCase()} del ${fDL(last.desde)} y vuelves a ${MODOL[prevModo].toLowerCase()}.` + (back.length ? ` ${back.length === 1 ? "El turno registrado desde ese día vuelve" : `Los ${back.length} turnos registrados desde ese día vuelven`} a ${MODOL[prevModo].toLowerCase()}.` : ""),
    yes:() => {
      C.epocas = realEp(rest).length ? rest : []; C.modo = realEp(rest).length ? epocaDe(today()) : prevModo;
      back.forEach(t => store && store.save("turnos", Object.assign({}, t, {modo:prevModo})));
      ventanaSel = null; cfgModo = C.modo; saveConfig(); doneSheet("sh-epoca"); showView(AUX.includes(view) ? prevView : view);
      toast(`Volviste a ${MODOL[C.modo].toLowerCase()}.`);
    }});
});
$("btn-gear").addEventListener("click", () => showView(view === "config" ? prevView : "config"));
$("cfg-back").addEventListener("click", () => showView(prevView));
// inscripción
$("insc-list").addEventListener("input", e => { const k = e.target.dataset.k; if (k !== "t" && k !== "n") return;
  const card = e.target.closest("[data-insc]"), r = e.target.closest("[data-r]"); if (!card || !r) return; const id = card.dataset.insc;
  const x = JSON.parse(JSON.stringify(inscOf(id))), it = x.items.find(i => i.id === r.dataset.r); if (!it) return;
  it[k] = e.target.value; saveInsc(id, x); });
$("insc-list").addEventListener("change", e => { const card = e.target.closest("[data-insc]"); if (!card) return; const id = card.dataset.insc;
  const x = JSON.parse(JSON.stringify(inscOf(id))), k = e.target.dataset.k;
  if (k === "desde") { if (e.target.value) x.desde = e.target.value; C.insc = Object.assign({}, C.insc, {[id]:x}); e.target.blur(); saveConfig(); return; }
  const r = e.target.closest("[data-r]"); if (!r) return; const it = x.items.find(i => i.id === r.dataset.r); if (!it) return;
  if (k === "e") { it.e = e.target.checked ? "listo" : "pendiente"; saveInsc(id, x); if (x.items.every(i => i.e === "listo")) toast(`${appName(id)} activa desde hoy.`); return; }
  it[k] = e.target.value; saveInsc(id, x); });
$("insc-list").addEventListener("click", e => { const b = e.target.closest("button[data-k]"); if (!b) return; const card = b.closest("[data-insc]"), id = card.dataset.insc;
  const x = JSON.parse(JSON.stringify(inscOf(id)));
  if (b.dataset.k === "add") x.items.push({id:rid("r"), t:"Nuevo requisito", e:"pendiente", n:""});
  if (b.dataset.k === "del") { const r = b.closest("[data-r]"); x.items = x.items.filter(i => i.id !== r.dataset.r); }
  saveInsc(id, x); });
// configuración
$("cfg-apps").addEventListener("change", e => { const row = e.target.closest("[data-app]"); if (!row) return; const k = e.target.dataset.k;
  C.apps = C.apps.map(a => { if (a.id !== row.dataset.app) return a; const n = Object.assign({}, a);
    if (k === "activa") n.activa = e.target.checked; else if (k === "com") n.com = Math.max(0, Math.min(100, ND(e.target.value))); else if (k === "nombre") n.nombre = e.target.value.trim() || a.nombre; else n[k] = e.target.value; return n; });
  if (k !== "color") e.target.blur(); saveConfig(); });
$("cfg-app-add").addEventListener("click", () => { C.apps = C.apps.concat({id:rid("a"), nombre:"Nueva app", color:PALETA[C.apps.length % PALETA.length], activa:true, com:0}); saveConfig(); });
const MODO_INP = ["cfg-mh","cfg-mn","meta-monto"];
$("cfg-modo").addEventListener("click", e => { const b = e.target.closest("[data-m]"); if (!b) return; if (document.activeElement) document.activeElement.blur(); cfgModo = b.dataset.m; $("cfg-fr").innerHTML = ""; MODO_INP.forEach(id => { delete $(id).dataset.sent; }); renderConfig(); });
const setModo = fn => { const M = JSON.parse(JSON.stringify(C.modos[cfgModo])); fn(M); C.modos = Object.assign({}, C.modos, {[cfgModo]:M}); saveConfig(); };
$("cfg-fr").addEventListener("change", e => { const r = e.target.closest("[data-fr]"); if (!r) return; setModo(M => { M.franjas[+r.dataset.fr][e.target.dataset.k] = e.target.value; }); });
$("cfg-fr").addEventListener("click", e => { const b = e.target.closest("[data-k=del]"); if (!b) return; const i = +b.closest("[data-fr]").dataset.fr; setModo(M => M.franjas.splice(i, 1)); });
$("cfg-fr-add").addEventListener("click", () => setModo(M => M.franjas.push({nombre:"", ini:"", fin:""})));
// meta económica
const setMeta = (patch, ep) => { ep = ep || cfgModo; C.modos = Object.assign({}, C.modos, {[ep]:Object.assign({}, C.modos[ep], {meta:Object.assign({}, C.modos[ep].meta, patch)})}); saveConfig(); };
$("meta-tipo").addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (!b) return; const t = b.dataset.t;
  setMeta(t === "fecha" ? {tipo:t, desde:C.modos[cfgModo].meta.desde || today(), hasta:C.modos[cfgModo].meta.hasta || addD(today(), 13)} : {tipo:t}); });
$("meta-monto").addEventListener("change", e => setMeta({monto:e.target.value.trim() === "" ? "" : N(e.target.value)}));
$("meta-desde").addEventListener("change", e => setMeta({desde:e.target.value}));
$("meta-hasta").addEventListener("change", e => setMeta({hasta:e.target.value}));
$("meta-quitar").addEventListener("click", () => { const ep = cfgModo, monto = C.modos[ep].meta.monto; setMeta({monto:""}); undoToast("Meta quitada.", () => setMeta({monto}, ep)); });
document.addEventListener("click", e => { if (e.target.closest("[data-go-metas]")) showView("metas"); });
$("cfg-mh").addEventListener("change", e => { const v = e.target.value.trim(); setModo(M => M.metaHoras = v === "" ? "" : ND(v)); });
document.querySelectorAll("input.money").forEach(i => { if (!i.closest(".sheet")) i.addEventListener("input", () => moneyFmtInput(i)); });
$("cfg-mn").addEventListener("change", e => { const v = e.target.value.trim(); setModo(M => M.metaNeta = v === "" ? "" : N(v)); });
// límite diario: barra que se arrastra; en 0 no hay límite
$("cfg-lim").addEventListener("input", () => { limMueve = true; pintaLim(); });
$("cfg-lim").addEventListener("change", () => { limMueve = false; const v = Number($("cfg-lim").value); setModo(M => { M.topes = {diarioOn:v > 0, diario:v > 0 ? v : ""}; }); });
$("cfg-des").addEventListener("change", e => { C.desgasteKm = e.target.value.trim() === "" ? "" : N(e.target.value); saveConfig(); });
let typeT = null; const onType = (id, fn) => $(id).addEventListener("input", () => { clearTimeout(typeT); const ep = cfgModo; typeT = setTimeout(() => { if (ep !== cfgModo) return; $(id).dataset.sent = $(id).value; fn(); }, 600); });
// al salir del campo no se vuelve a guardar un valor que ya se guardó mientras escribías
["cfg-mh","cfg-mn","cfg-des","meta-monto"].forEach(id => { const el = $(id);
  el.addEventListener("change", ev => { if (el.dataset.sent === el.value) ev.stopImmediatePropagation(); else el.dataset.sent = el.value; }, true); });
onType("cfg-mh", () => { const v = $("cfg-mh").value.trim(); setModo(M => M.metaHoras = v === "" ? "" : ND(v)); });
onType("meta-monto", () => setMeta({monto:$("meta-monto").value.trim() === "" ? "" : N($("meta-monto").value)}));
onType("cfg-mn", () => { const v = $("cfg-mn").value.trim(); setModo(M => M.metaNeta = v === "" ? "" : N(v)); });
onType("cfg-des", () => { C.desgasteKm = $("cfg-des").value.trim() === "" ? "" : N($("cfg-des").value); saveConfig(); });
// al salir de un campo se muestra el valor vigente (por si otro dispositivo lo cambió mientras escribías)
["view-config","view-metas","view-insc"].forEach(v => $(v).addEventListener("focusout", () => setTimeout(() => { if (!editing($(v))) { renderConfig(); renderInsc(); } }, 0)));

// ---------- respaldo y sesión ----------
$("resp-bajar").addEventListener("click", () => { if (!store) { toast("Todavía se están cargando tus datos."); return; }
  const u = URL.createObjectURL(new Blob([JSON.stringify(store.respaldo())], {type:"application/json"})), a = document.createElement("a");
  a.href = u; a.download = `conduccion-respaldo-${today()}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000); });
$("resp-subir").addEventListener("click", () => { $("resp-file").value = ""; $("resp-file").click(); });
$("resp-file").addEventListener("change", async e => { const f = e.target.files[0]; if (!f) return; let d = null;
  try { d = JSON.parse(await f.text()); } catch (er) {}
  if (!d || d.app !== "conduccion" || !Array.isArray(d.turnos)) { toast("Ese archivo no es un respaldo de Conducción."); return; }
  const tot = COLS.reduce((x, c) => x + (Array.isArray(d[c]) ? d[c].length : 0), 0);
  askConfirm({title:"¿Importar este respaldo?", text:`Trae ${tot} ${pl(tot,"registro","registros")} (${d.turnos.length} ${pl(d.turnos.length,"turno","turnos")}) y tus ajustes. No borra nada: si algo ya está, se queda la versión más reciente.`, yesLabel:"Importar", noLabel:"Cancelar",
    yes:() => { const n = store ? store.importar(d) : null; toast(n == null ? "Todavía se están cargando tus datos. Intenta en unos segundos." : n ? `Importé ${n} ${pl(n,"registro","registros")} y tus ajustes.` : "Tus registros ya estaban al día."); }}); });
$("salir").addEventListener("click", () => { const n = store ? store.pending() : 0;
  askConfirm({title:"¿Cerrar sesión en este dispositivo?", text:n ? `Hay ${n} ${pl(n,"cambio","cambios")} sin subir: si cierras sesión ahora, se ${pl(n,"pierde","pierden")}.` : "Tus registros siguen en tu cuenta y se quitan de este dispositivo.",
    yesLabel:n ? "Cerrar y perderlos" : "Cerrar sesión", noLabel:"Cancelar", yes:() => window.Nube.salir()}); });

// ---------- modo claro y oscuro: el logo cambia entre los dos ----------
const rotTema = () => { const t = document.documentElement.dataset.theme === "dark" ? "Pasar a modo claro" : "Pasar a modo oscuro"; $("tema-btn").title = t; $("tema-btn").setAttribute("aria-label", t); };
$("tema-btn").addEventListener("click", () => { const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; window.ponerTema(t); try { localStorage.setItem("conduccion-tema", t); } catch (e) {} rotTema(); render(); });
rotTema();
render();
initStore();
})();
