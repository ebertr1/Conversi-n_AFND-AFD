// script.js — Autómatas AFND → AFD → Minimizado
// Llama al backend Spring Boot; si no está disponible, simula en JS.

// ═══════════════════════════════════════════════════════════════
// DEFINICIÓN DE LOS TRES AUTÓMATAS (Práctica 4)
// ═══════════════════════════════════════════════════════════════
const AUTOMATAS = {

  iot: {
    nombre: "IoT Sensor Protocol",
    descripcion: "Protocolo: inicio H, transmisiones T (≥1), verificación U, cierre C",
    estados: ["q0","q1","q2","q3","q4"],
    alfabeto: ["H","T","U","C"],
    estadoInicial: "q0",
    estadosFinales: ["q4"],
    transiciones: {
      "q0": { "H": ["q1"] },
      "q1": { "T": ["q1","q2"] },
      "q2": { "U": ["q3"] },
      "q3": { "C": ["q4"] },
      "q4": {}
    },
    ejemplos: [
      { c:"",       t:"corta"   },
      { c:"H",      t:"corta"   },
      { c:"HC",     t:"frontera"},
      { c:"HTC",    t:"corta"   },
      { c:"HTUC",   t:"mediana" },
      { c:"HTTUC",  t:"mediana" },
      { c:"HTTTUC", t:"larga"   },
      { c:"HTUUC",  t:"frontera"},
      { c:"HTTU",   t:"frontera"},
      { c:"HTTTTUC",t:"larga"   },
      { c:"HHHH",   t:"larga"   },
      { c:"HTUCC",  t:"frontera"},
      { c:"HTTTTTUC",t:"larga"  },
      { c:"HTTTTTTUC",t:"larga" },
      { c:"HUC",    t:"frontera"},
      { c:"HTTTTTTTTUC",t:"larga"},
      { c:"HTUUUUC",t:"frontera"},
      { c:"TUC",    t:"frontera"},
      { c:"HTUCCCC",t:"frontera"},
      { c:"HTTTTTTTTTTUC",t:"larga"},
    ]
  },

  genetica: {
    nombre: "Secuencia ADN — motivo KG⁺X*F",
    descripcion: "Reconoce KG^n X^m F con n≥1, m≥0",
    estados: ["q0","q1","q2","q3"],
    alfabeto: ["K","G","X","F"],
    estadoInicial: "q0",
    estadosFinales: ["q3"],
    transiciones: {
      "q0": { "K": ["q1"] },
      "q1": { "G": ["q1","q2"] },
      "q2": { "X": ["q2"], "F": ["q3"] },
      "q3": {}
    },
    ejemplos: [
      { c:"",        t:"corta"   },
      { c:"K",       t:"corta"   },
      { c:"KG",      t:"frontera"},
      { c:"KF",      t:"frontera"},
      { c:"KGF",     t:"corta"   },
      { c:"KGXF",    t:"mediana" },
      { c:"KGXXF",   t:"mediana" },
      { c:"KGGF",    t:"mediana" },
      { c:"KGXXXXF", t:"larga"   },
      { c:"KGGXXF",  t:"larga"   },
      { c:"KGGGGGF", t:"larga"   },
      { c:"KGXFF",   t:"frontera"},
      { c:"GKXF",    t:"frontera"},
      { c:"KGXXXXXXXXF",t:"larga"},
      { c:"KGGGGXXF",t:"larga"   },
      { c:"KGGGGXXXXF",t:"larga" },
      { c:"KXGF",    t:"frontera"},
      { c:"KGGGGGGGGF",t:"larga" },
      { c:"KGXGF",   t:"frontera"},
      { c:"KGGXXXXXXXXF",t:"larga"},
    ]
  },

  ecommerce: {
    nombre: "E-commerce — flujo de compra",
    descripcion: "Flujo: inicio H, selección S (repetible), checkout C",
    estados: ["q0","q1","q2","q3"],
    alfabeto: ["H","S","C"],
    estadoInicial: "q0",
    estadosFinales: ["q3"],
    transiciones: {
      "q0": { "H": ["q1"] },
      "q1": { "S": ["q1","q2"] },
      "q2": { "S": ["q2"], "C": ["q3"] },
      "q3": {}
    },
    ejemplos: [
      { c:"",        t:"corta"   },
      { c:"H",       t:"corta"   },
      { c:"HC",      t:"frontera"},
      { c:"HS",      t:"frontera"},
      { c:"HSC",     t:"corta"   },
      { c:"HSSC",    t:"mediana" },
      { c:"HSSSC",   t:"mediana" },
      { c:"HSSSSSC", t:"larga"   },
      { c:"HSSSSSSSC",t:"larga"  },
      { c:"HSCC",    t:"frontera"},
      { c:"SC",      t:"frontera"},
      { c:"HCC",     t:"frontera"},
      { c:"HSSSSSSSSSC",t:"larga"},
      { c:"HSSSSSSSSSSSC",t:"larga"},
      { c:"HSSSSSSC",t:"larga"   },
      { c:"HSSSSSSSSSSSSC",t:"larga"},
      { c:"HSSC",    t:"mediana" },
      { c:"HSSSSSSSSSSSSSC",t:"larga"},
      { c:"HSC",     t:"mediana" },
      { c:"HSSSSSSSSSSSSSSSC",t:"larga"},
    ]
  }
};

// ═══════════════════════════════════════════════════════════════
// ALGORITMOS EN JS (fallback sin backend)
// ═══════════════════════════════════════════════════════════════

function afndToAfd(nfa) {
  const dfa = {
    nombre: nfa.nombre + "_AFD",
    alfabeto: nfa.alfabeto,
    estados: [],
    estadosFinales: [],
    estadoInicial: "S0",
    transiciones: {}
  };

  const map = new Map();
  const queue = [];
  const iniArr = [nfa.estadoInicial].sort();
  const iniKey = JSON.stringify(iniArr);
  map.set(iniKey, "S0");
  queue.push(iniArr);

  while (queue.length) {
    const cur = queue.shift();
    const curKey = JSON.stringify([...cur].sort());
    const curName = map.get(curKey);

    if (!dfa.estados.includes(curName)) dfa.estados.push(curName);
    if (cur.some(q => nfa.estadosFinales.includes(q))) {
      if (!dfa.estadosFinales.includes(curName)) dfa.estadosFinales.push(curName);
    }

    for (const sym of nfa.alfabeto) {
      const dest = new Set();
      for (const q of cur) {
        const nt = (nfa.transiciones[q] || {})[sym] || [];
        nt.forEach(d => dest.add(d));
      }
      if (dest.size === 0) continue;

      const destArr = [...dest].sort();
      const destKey = JSON.stringify(destArr);
      if (!map.has(destKey)) {
        const newName = "S" + map.size;
        map.set(destKey, newName);
        queue.push(destArr);
      }
      const destName = map.get(destKey);
      if (!dfa.transiciones[curName]) dfa.transiciones[curName] = {};
      dfa.transiciones[curName][sym] = [destName];
    }
  }
  return dfa;
}

function minimizarAfd(dfa) {
  const estados = dfa.estados;
  const n = estados.length;
  const idx = {};
  estados.forEach((s, i) => idx[s] = i);
  const finals = new Set(dfa.estadosFinales);

  const marcado = Array.from({ length: n }, () => Array(n).fill(false));
  const log = [];

  // Paso 1
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const fi = finals.has(estados[i]), fj = finals.has(estados[j]);
    if (fi !== fj) {
      marcado[i][j] = true;
      log.push({ iter: 0, par: `(${estados[i]},${estados[j]})`, marca: "marcado", razon: "Un final, otro no" });
    } else {
      log.push({ iter: 0, par: `(${estados[i]},${estados[j]})`, marca: "sin marcar", razon: "Ambos " + (fi ? "finales" : "no finales") });
    }
  }

  // Paso 2
  let iter = 1, changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      if (marcado[i][j]) continue;
      for (const sym of dfa.alfabeto) {
        const di = ((dfa.transiciones[estados[i]] || {})[sym] || [])[0];
        const dj = ((dfa.transiciones[estados[j]] || {})[sym] || [])[0];
        if (!di || !dj || di === dj) continue;
        const pi = Math.min(idx[di], idx[dj]), pj = Math.max(idx[di], idx[dj]);
        if (pi !== pj && marcado[pi][pj]) {
          marcado[i][j] = true;
          changed = true;
          log.push({ iter, par: `(${estados[i]},${estados[j]})`, marca: "marcado", razon: `δ(·,${sym})=(${di},${dj}) distinguible` });
        }
      }
    }
    iter++;
  }

  // Union-Find
  const uf = estados.map((_, i) => i);
  function find(x) { return uf[x] === x ? x : (uf[x] = find(uf[x])); }
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (!marcado[i][j]) {
      const ri = find(i), rj = find(j);
      if (ri !== rj) {
        uf[ri] = rj;
        log.push({ iter: "fusión", par: `(${estados[i]},${estados[j]})`, marca: "equivalentes", razon: "Par no marcado → fusionar" });
      }
    }
  }

  const grupos = {};
  estados.forEach((s, i) => {
    const r = find(i);
    if (!grupos[r]) grupos[r] = [];
    grupos[r].push(s);
  });

  const repToNew = {};
  let sc = 0;
  for (const r in grupos) repToNew[r] = "M" + sc++;

  const min = {
    nombre: dfa.nombre + "_MIN",
    alfabeto: dfa.alfabeto,
    estados: [],
    estadosFinales: [],
    estadoInicial: "",
    transiciones: {}
  };

  for (const r in grupos) {
    const grupo = grupos[r];
    const newName = repToNew[r];
    const rep = grupo[0];
    min.estados.push(newName);
    if (grupo.some(s => finals.has(s))) min.estadosFinales.push(newName);
    if (grupo.includes(dfa.estadoInicial)) min.estadoInicial = newName;
    const tr = {};
    for (const sym of dfa.alfabeto) {
      const d = ((dfa.transiciones[rep] || {})[sym] || [])[0];
      if (d) tr[sym] = [repToNew[find(idx[d])]];
    }
    if (Object.keys(tr).length) min.transiciones[newName] = tr;
  }

  return { min, log, grupos, uf, idx };
}

function evalNFA(nfa, cadena) {
  let cur = new Set([nfa.estadoInicial]);
  for (const c of cadena) {
    const nxt = new Set();
    for (const q of cur) ((nfa.transiciones[q] || {})[c] || []).forEach(d => nxt.add(d));
    cur = nxt;
    if (!cur.size) return false;
  }
  return [...cur].some(q => nfa.estadosFinales.includes(q));
}

function evalDFA(dfa, cadena) {
  let est = dfa.estadoInicial;
  for (const c of cadena) {
    const d = ((dfa.transiciones[est] || {})[c] || [])[0];
    if (!d) return false;
    est = d;
  }
  return dfa.estadosFinales.includes(est);
}

// ═══════════════════════════════════════════════════════════════
// UI HELPERS
// ═══════════════════════════════════════════════════════════════
let currentKey = "iot";

function showTab(t) {
  document.querySelectorAll('.tab').forEach((b, i) => b.classList.remove('active'));
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  const tabs = ['config', 'pruebas', 'manual', 'minimizacion'];
  document.querySelectorAll('.tab')[tabs.indexOf(t)].classList.add('active');
  document.getElementById('panel-' + t).classList.add('active');
  if (t === 'manual') renderEjemplos();
}

function onChangeAut() {
  currentKey = document.getElementById('selAut').value;
  renderInfo();
}

function renderInfo() {
  const a = AUTOMATAS[currentKey];
  document.getElementById('infoNombre').textContent = a.nombre;
  document.getElementById('infoMetrics').innerHTML = `
    <div class="metric"><div class="metric-val">${a.estados.length}</div><div class="metric-lbl">estados AFND</div></div>
    <div class="metric"><div class="metric-val">${a.alfabeto.length}</div><div class="metric-lbl">símbolos Σ</div></div>
    <div class="metric"><div class="metric-val">${a.estadosFinales.length}</div><div class="metric-lbl">estados finales</div></div>
    <div class="metric"><div class="metric-val">${a.estadoInicial}</div><div class="metric-lbl">estado inicial</div></div>
  `;
  document.getElementById('infoEstados').innerHTML =
    a.estados.map(e => `<span class="chip ${a.estadosFinales.includes(e) ? 'final' : ''}">${e}${e === a.estadoInicial ? ' →' : ''}${a.estadosFinales.includes(e) ? ' *' : ''}</span>`).join('');
  document.getElementById('infoAlfabeto').innerHTML =
    a.alfabeto.map(s => `<span class="chip">${s}</span>`).join('');

  let tbl = `<table><thead><tr><th>Estado</th>${a.alfabeto.map(s => `<th>${s}</th>`).join('')}</tr></thead><tbody>`;
  a.estados.forEach(q => {
    tbl += `<tr><td>${q}${a.estadosFinales.includes(q) ? ' *' : ''}</td>`;
    a.alfabeto.forEach(s => {
      const d = (a.transiciones[q] || {})[s] || [];
      tbl += `<td>${d.length ? '{' + d.join(',') + '}' : '—'}</td>`;
    });
    tbl += '</tr>';
  });
  tbl += '</tbody></table>';
  document.getElementById('infoTrans').innerHTML = tbl;
}

function renderEjemplos() {
  const a = AUTOMATAS[currentKey];
  document.getElementById('ejemplosM').textContent =
    'Ejemplos: ' + a.ejemplos.slice(0, 5).map(e => e.c || 'ε').join(' · ');
}

// ═══════════════════════════════════════════════════════════════
// LLAMADA AL BACKEND
// ═══════════════════════════════════════════════════════════════
async function llamarBackend(nfa, cadenas) {
  const url = document.getElementById('backendUrl').value;
  const payload = {
    automata: {
      nombre: nfa.nombre, estados: nfa.estados, alfabeto: nfa.alfabeto,
      transiciones: nfa.transiciones, estadoInicial: nfa.estadoInicial, estadosFinales: nfa.estadosFinales
    },
    pruebas: cadenas
  };
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!resp.ok) throw new Error('HTTP ' + resp.status);
  return resp.json();
}

// ═══════════════════════════════════════════════════════════════
// EJECUTAR 20 CADENAS
// ═══════════════════════════════════════════════════════════════
async function ejecutar20() {
  const nfa = AUTOMATAS[currentKey];
  const dfa = afndToAfd(nfa);
  const { min } = minimizarAfd(dfa);
  const pruebas = AUTOMATAS[currentKey].ejemplos;

  document.getElementById('spin20').innerHTML = '<span class="spinner"></span>';
  document.getElementById('status20').textContent = 'Consultando backend...';
  document.getElementById('card20').style.display = 'none';
  document.getElementById('metrics20').style.display = 'none';

  let resultados;
  try {
    resultados = await llamarBackend(nfa, pruebas.map(p => p.c));
    document.getElementById('status20').textContent = '✓ Backend respondió';
  } catch {
    document.getElementById('status20').textContent = 'Backend no disponible — simulando en JS';
    resultados = pruebas.map(p => ({
      cadena: p.c,
      nfa_ok: evalNFA(nfa, p.c),
      dfa_ok: evalDFA(dfa, p.c),
      dfa_min_ok: evalDFA(min, p.c)
    }));
  }
  document.getElementById('spin20').innerHTML = '';

  const tot = resultados.length;
  const acep = resultados.filter(r => r.nfa_ok).length;
  const equiv = resultados.filter(r => r.nfa_ok === r.dfa_ok && r.dfa_ok === r.dfa_min_ok).length;

  document.getElementById('metrics20').innerHTML = `
    <div class="metric"><div class="metric-val">${tot}</div><div class="metric-lbl">cadenas probadas</div></div>
    <div class="metric"><div class="metric-val">${acep}</div><div class="metric-lbl">aceptadas</div></div>
    <div class="metric"><div class="metric-val">${tot - acep}</div><div class="metric-lbl">rechazadas</div></div>
    <div class="metric"><div class="metric-val">${equiv}/${tot}</div><div class="metric-lbl">equivalencia</div></div>
  `;
  document.getElementById('metrics20').style.display = 'grid';

  const tbody = document.getElementById('tbody20');
  tbody.innerHTML = '';
  resultados.forEach((r, i) => {
    const p = pruebas[i];
    const eq = r.nfa_ok === r.dfa_ok && r.dfa_ok === r.dfa_min_ok;
    tbody.innerHTML += `<tr>
      <td>${i + 1}</td>
      <td><code>${r.cadena === '' ? 'ε' : r.cadena}</code></td>
      <td><span class="badge info">${p ? p.t : '—'}</span></td>
      <td><span class="badge ${r.nfa_ok ? 'ok' : 'fail'}">${r.nfa_ok ? 'ACEPTA' : 'RECHAZA'}</span></td>
      <td><span class="badge ${r.dfa_ok ? 'ok' : 'fail'}">${r.dfa_ok ? 'ACEPTA' : 'RECHAZA'}</span></td>
      <td><span class="badge ${r.dfa_min_ok ? 'ok' : 'fail'}">${r.dfa_min_ok ? 'ACEPTA' : 'RECHAZA'}</span></td>
      <td>${eq ? '<span class="badge ok">Idéntico</span>' : '<span class="badge fail">No coincide</span>'}</td>
    </tr>`;
  });
  document.getElementById('card20').style.display = 'block';
}

// ═══════════════════════════════════════════════════════════════
// CADENA MANUAL
// ═══════════════════════════════════════════════════════════════
async function probarManual() {
  const cadena = document.getElementById('cadenaIn').value;
  const nfa = AUTOMATAS[currentKey];
  const dfa = afndToAfd(nfa);
  const { min } = minimizarAfd(dfa);

  document.getElementById('spinM').innerHTML = '<span class="spinner"></span>';
  let nfa_ok, dfa_ok, dfa_min_ok;
  try {
    const data = await llamarBackend(nfa, [cadena]);
    nfa_ok = data[0].nfa_ok; dfa_ok = data[0].dfa_ok; dfa_min_ok = data[0].dfa_min_ok;
  } catch {
    nfa_ok = evalNFA(nfa, cadena); dfa_ok = evalDFA(dfa, cadena); dfa_min_ok = evalDFA(min, cadena);
  }
  document.getElementById('spinM').innerHTML = '';

  const eq = nfa_ok === dfa_ok && dfa_ok === dfa_min_ok;
  document.getElementById('manualMetrics').innerHTML = `
    <div class="metric"><div class="metric-val"><span class="badge ${nfa_ok ? 'ok' : 'fail'}">${nfa_ok ? 'ACEPTA' : 'RECHAZA'}</span></div><div class="metric-lbl">AFND</div></div>
    <div class="metric"><div class="metric-val"><span class="badge ${dfa_ok ? 'ok' : 'fail'}">${dfa_ok ? 'ACEPTA' : 'RECHAZA'}</span></div><div class="metric-lbl">AFD</div></div>
    <div class="metric"><div class="metric-val"><span class="badge ${dfa_min_ok ? 'ok' : 'fail'}">${dfa_min_ok ? 'ACEPTA' : 'RECHAZA'}</span></div><div class="metric-lbl">AFD Min</div></div>
  `;
  document.getElementById('manualEquiv').innerHTML = eq
    ? '<span class="badge ok">Los tres autómatas coinciden — equivalencia verificada</span>'
    : '<span class="badge fail">No coinciden</span>';
  document.getElementById('cardManual').style.display = 'block';
}

// ═══════════════════════════════════════════════════════════════
// TABLA DE MINIMIZACIÓN
// ═══════════════════════════════════════════════════════════════
function calcMin() {
  const nfa = AUTOMATAS[currentKey];
  const dfa = afndToAfd(nfa);
  const { min, log, grupos } = minimizarAfd(dfa);
  const out = document.getElementById('minOut');

  const nGrupos = Object.keys(grupos).length;
  let html = `<div class="card"><div class="metric-grid">
    <div class="metric"><div class="metric-val">${nfa.estados.length}</div><div class="metric-lbl">estados AFND</div></div>
    <div class="metric"><div class="metric-val">${dfa.estados.length}</div><div class="metric-lbl">estados AFD</div></div>
    <div class="metric"><div class="metric-val">${nGrupos}</div><div class="metric-lbl">estados AFD Min</div></div>
    <div class="metric"><div class="metric-val">${dfa.estados.length - nGrupos}</div><div class="metric-lbl">estados eliminados</div></div>
  </div></div>`;

  // Tabla de pares
  html += `<div class="card"><h2>Tabla de pares — todas las iteraciones</h2>
  <div class="table-wrap"><table>
    <thead><tr><th>Iter.</th><th>Par</th><th>Estado</th><th>Razón</th></tr></thead><tbody>`;
  for (const row of log) {
    const cls = row.marca === 'marcado' ? 'eq-mark' : row.marca === 'equivalentes' ? 'eq-ok' : '';
    html += `<tr><td>${row.iter}</td><td><code>${row.par}</code></td>
      <td class="${cls}">${row.marca}</td><td>${row.razon}</td></tr>`;
  }
  html += `</tbody></table></div></div>`;

  // AFD minimizado
  html += `<div class="card"><h2>AFD minimizado — tabla de transiciones</h2>
  <div class="table-wrap"><table>
    <thead><tr><th>Estado</th>${min.alfabeto.map(s => `<th>${s}</th>`).join('')}<th>Tipo</th></tr></thead><tbody>`;
  min.estados.forEach(q => {
    html += `<tr><td>${q}${q === min.estadoInicial ? ' →' : ''}</td>`;
    min.alfabeto.forEach(s => {
      const d = ((min.transiciones[q] || {})[s] || [])[0];
      html += `<td>${d || '—'}</td>`;
    });
    const tipo = min.estadosFinales.includes(q)
      ? '<span class="badge ok">final</span>'
      : q === min.estadoInicial ? '<span class="badge info">inicial</span>' : '—';
    html += `<td>${tipo}</td></tr>`;
  });
  html += `</tbody></table></div></div>`;

  // Grupos fusionados
  html += `<div class="card"><h2>Grupos fusionados</h2>
  <div class="table-wrap"><table>
    <thead><tr><th>Estado nuevo</th><th>Estados AFD originales</th><th>Tipo</th></tr></thead><tbody>`;
  const reps = Object.keys(grupos);
  reps.forEach((r, i) => {
    const grupo = grupos[r];
    const newName = min.estados[i] || ('M' + i);
    html += `<tr><td>${newName}</td>
      <td>${grupo.map(s => `<code>${s}</code>`).join(' ∪ ')}</td>
      <td>${min.estadosFinales.includes(newName) ? '<span class="badge ok">final</span>'
        : newName === min.estadoInicial ? '<span class="badge info">inicial</span>' : '—'}</td></tr>`;
  });
  html += `</tbody></table></div></div>`;

  out.innerHTML = html;
}

// ═══════════════════════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════════════════════
renderInfo();
renderEjemplos();