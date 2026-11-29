(() => {
  'use strict';

  const STORAGE_KEY = 'campoInteligente.records.v1';
  const SCENARIO_KEY = 'campoInteligente.scenarios.v1';
  const varietyNames = { soya: 'Soya convencional', rr: 'Soya RR', intacta: 'Soya Intacta' };

  const seedRecords = [
    { season: '2022', variety: 'soya', area: 80, yield: 2.8, rainfall: 820, cost: 1180 },
    { season: '2023', variety: 'rr', area: 120, yield: 3.1, rainfall: 910, cost: 1250 },
    { season: '2024', variety: 'intacta', area: 95, yield: 3.35, rainfall: 1000, cost: 1320 },
    { season: '2025', variety: 'intacta', area: 140, yield: 3.55, rainfall: 1080, cost: 1380 },
    { season: '2026', variety: 'rr', area: 110, yield: 3.42, rainfall: 980, cost: 1365 }
  ];

  const read = (key, fallback) => { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch { return fallback; } };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const records = () => read(STORAGE_KEY, seedRecords);
  const currency = value => `Bs ${Math.round(value).toLocaleString('es-BO')}`;
  const number = value => Number(value);

  function mean(values) { return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0; }

  function trainLinearModel(data) {
    const clean = data.filter(r => [r.area, r.yield, r.rainfall, r.cost].every(v => Number.isFinite(Number(v))));
    if (clean.length < 3) return { predict: () => 3.1, confidence: 0.35, r2: 0 };

    const features = clean.map(r => [1, number(r.area) / 150, number(r.rainfall) / 1000, number(r.cost) / 1400, r.variety === 'intacta' ? 1 : 0]);
    const targets = clean.map(r => number(r.yield));
    const cols = features[0].length;

    // Ridge regression: normal equations with light regularization for stable predictions.
    const xtx = Array.from({ length: cols }, () => Array(cols).fill(0));
    const xty = Array(cols).fill(0);
    features.forEach((row, i) => {
      row.forEach((x, j) => { xty[j] += x * targets[i]; row.forEach((z, k) => { xtx[j][k] += x * z; }); });
    });
    for (let i = 1; i < cols; i++) xtx[i][i] += 0.12;

    const weights = solve(xtx, xty);
    if (!weights) return { predict: () => mean(targets), confidence: 0.45, r2: 0 };

    const predicted = targets.map((_, i) => features[i].reduce((sum, x, j) => sum + x * weights[j], 0));
    const targetMean = mean(targets);
    const ssRes = targets.reduce((sum, y, i) => sum + (y - predicted[i]) ** 2, 0);
    const ssTot = targets.reduce((sum, y) => sum + (y - targetMean) ** 2, 0);
    const r2 = ssTot ? Math.max(0, 1 - ssRes / ssTot) : 0;
    const rmse = Math.sqrt(mean(targets.map((y, i) => (y - predicted[i]) ** 2)));

    return {
      predict: input => [1, number(input.area) / 150, number(input.rainfall) / 1000, number(input.cost) / 1400, input.variety === 'intacta' ? 1 : 0]
        .reduce((sum, x, i) => sum + x * weights[i], 0),
      confidence: Math.min(0.95, 0.35 + 0.1 * clean.length + r2 * 0.45),
      r2,
      rmse
    };
  }

  function solve(matrix, vector) {
    const n = vector.length;
    const a = matrix.map((row, i) => [...row, vector[i]]);
    for (let col = 0; col < n; col++) {
      let pivot = col;
      for (let row = col + 1; row < n; row++) if (Math.abs(a[row][col]) > Math.abs(a[pivot][col])) pivot = row;
      if (Math.abs(a[pivot][col]) < 1e-10) return null;
      [a[col], a[pivot]] = [a[pivot], a[col]];
      const divisor = a[col][col];
      for (let k = col; k <= n; k++) a[col][k] /= divisor;
      for (let row = 0; row < n; row++) if (row !== col) {
        const factor = a[row][col];
        for (let k = col; k <= n; k++) a[row][k] -= factor * a[col][k];
      }
    }
    return a.map(row => row[n]);
  }

  function predictScenario(input) {
    const cost = number(input.seed) * 14 + number(input.fertilizer) + number(input.labor) + number(input.other);
    const model = trainLinearModel(records());
    let yieldValue = model.predict({ ...input, cost });

    // Agronomic limits and climate adjustment are included to keep recommendations realistic.
    const rainFactor = number(input.rainfall) < 700 ? -0.32 : number(input.rainfall) > 1250 ? -0.18 : 0.08;
    const temperaturePenalty = Math.max(0, Math.abs(number(input.temperature) - 27) - 3) * 0.025;
    yieldValue += rainFactor - temperaturePenalty;
    yieldValue = Math.max(0.8, Math.min(6.5, yieldValue));

    const margin = 0.15 + model.confidence * 0.12;
    return { yield: yieldValue, low: Math.max(0, yieldValue * (1 - margin)), high: yieldValue * (1 + margin), cost, model };
  }

  function validatePrediction(input) {
    const area = number(input.area);
    if (!(area >= 0.1)) return 'La cantidad de hectáreas debe ser mayor a 0.';
    if (!(number(input.rainfall) >= 100 && number(input.rainfall) <= 2000)) return 'Ingrese una precipitación entre 100 y 2000 mm.';
    if (!(number(input.temperature) >= 10 && number(input.temperature) <= 45)) return 'Ingrese una temperatura entre 10 y 45 °C.';
    if (['seed', 'fertilizer', 'labor', 'other'].some(k => number(input[k]) < 0)) return 'Los costos e insumos no pueden ser negativos.';
    return '';
  }

  function drawChart() {
    const canvas = document.getElementById('yieldChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const data = records().slice(-7);
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(320, rect.width * 2); canvas.height = 600;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = '20px DM Sans'; ctx.textAlign = 'center';
    const pad = 70, top = 30, w = canvas.width - pad * 2, h = 470;
    ctx.strokeStyle = '#e8ede6'; ctx.lineWidth = 2;
    for (let i = 0; i <= 4; i++) { const y = top + h * i / 4; ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(canvas.width - pad, y); ctx.stroke(); }
    if (!data.length) return;
    const max = 4.5;
    ctx.strokeStyle = '#6c8d53'; ctx.lineWidth = 8; ctx.beginPath();
    data.forEach((record, i) => {
      const x = pad + (data.length === 1 ? w / 2 : w * i / (data.length - 1));
      const y = top + h - number(record.yield) / max * h;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }); ctx.stroke();
    data.forEach((record, i) => {
      const x = pad + (data.length === 1 ? w / 2 : w * i / (data.length - 1));
      const y = top + h - number(record.yield) / max * h;
      ctx.fillStyle = '#b9d46d'; ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7b8b82'; ctx.fillText(record.season, x, canvas.height - 35);
    });
  }

  function switchView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === viewId));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === viewId));
    if (viewId === 'dashboard') setTimeout(drawChart, 30);
  }

  function renderDashboard() {
    const data = records();
    const area = data.reduce((sum, r) => sum + number(r.area), 0);
    const avgYield = mean(data.map(r => number(r.yield)));
    const avgCost = mean(data.map(r => number(r.cost)));
    const model = trainLinearModel(data);
    document.getElementById('metricArea').textContent = `${area.toLocaleString('es-BO')} ha`;
    document.getElementById('metricYield').textContent = avgYield ? avgYield.toFixed(2) : '—';
    document.getElementById('metricCost').textContent = avgCost ? currency(avgCost) : '—';
    document.getElementById('metricConfidence').textContent = `${Math.round(model.confidence * 100)}%`;
    document.getElementById('metricStatus').textContent = data.length >= 5 ? 'nivel recomendado' : 'datos limitados';
    drawChart();
    renderHistory();

    const scenarios = read(SCENARIO_KEY, []);
    const box = document.getElementById('lastRecommendation');
    if (scenarios.length) {
      const s = scenarios[0];
      box.className = 'recommendation';
      box.innerHTML = `<strong>${number(s.yield).toFixed(2)} t/ha</strong><p>Producción estimada · ${currency(s.cost)} total</p><small>${s.status}</small>`;
    }
  }

  function renderHistory() {
    const tbody = document.getElementById('historyTable');
    tbody.innerHTML = records().slice().reverse().map(r => `<tr><td><strong>${r.season}</strong></td><td>${varietyNames[r.variety] || r.variety}</td><td>${r.area}</td><td>${number(r.yield).toFixed(2)} t/ha</td><td>${currency(r.cost)}</td><td><span class="status ${r.reviewed ? 'approved' : 'review'}">${r.reviewed ? 'Revisado' : 'Pendiente'}</span></td></tr>`).join('');
  }

  function showToast(message) {
    const toast = document.getElementById('toast'); toast.textContent = message; toast.classList.add('show');
    clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove('show'), 2800);
  }

  document.querySelectorAll('.nav-btn').forEach(b => b.addEventListener('click', () => switchView(b.dataset.view)));
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => switchView(b.dataset.go)));

  const form = document.getElementById('predictionForm');
  let latestResult = null;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const input = Object.fromEntries(new FormData(form).entries());
    const error = validatePrediction(input);
    document.getElementById('formError').textContent = error;
    if (error) return;

    latestResult = predictScenario(input);
    const total = latestResult.cost * number(input.area);
    const production = latestResult.yield * number(input.area);
    document.getElementById('predictedYield').textContent = latestResult.yield.toFixed(2);
    document.getElementById('yieldRange').textContent = `${latestResult.low.toFixed(2)} – ${latestResult.high.toFixed(2)} t/ha · intervalo estimado`;
    document.getElementById('totalCost').textContent = currency(total);
    document.getElementById('costPerHa').textContent = currency(latestResult.cost);
    document.getElementById('expectedProduction').textContent = `${production.toFixed(1)} toneladas`;

    const rainNote = number(input.rainfall) < 700 ? 'La lluvia proyectada es baja: considere riego o ajuste de siembra.' : number(input.rainfall) > 1250 ? 'La lluvia es alta: revise drenaje y control de enfermedades.' : 'Las condiciones climáticas están dentro de un rango favorable.';
    document.getElementById('recommendationText').textContent = `${rainNote} El modelo estima ${latestResult.yield.toFixed(2)} t/ha con ${Math.round(latestResult.model.confidence * 100)}% de confianza. Confirme el plan con un asesor agronómico.`;
    document.getElementById('saveScenario').disabled = false;
  });

  document.getElementById('saveScenario').addEventListener('click', () => {
    if (!latestResult) return;
    const input = Object.fromEntries(new FormData(form).entries());
    const scenarios = read(SCENARIO_KEY, []);
    scenarios.unshift({ ...latestResult, area: number(input.area), yield: latestResult.yield, cost: latestResult.cost * number(input.area), status: 'Pendiente de revisión agronómica', createdAt: new Date().toISOString() });
    write(SCENARIO_KEY, scenarios.slice(0, 30));
    renderDashboard();
    showToast('Escenario guardado para revisión');
  });

  const dialog = document.getElementById('recordDialog');
  document.getElementById('addRecordBtn').addEventListener('click', () => dialog.showModal());
  document.getElementById('closeDialog').addEventListener('click', () => dialog.close());
  document.getElementById('recordForm').addEventListener('submit', event => {
    event.preventDefault();
    const input = Object.fromEntries(new FormData(event.currentTarget).entries());
    const record = { season: String(input.season), variety: input.variety, area: number(input.area), yield: number(input.yield), rainfall: number(input.rainfall), cost: number(input.cost), reviewed: true };
    if (!record.season || record.area <= 0 || record.yield <= 0 || record.cost < 0) { showToast('Revise los datos del registro'); return; }
    const data = records(); data.push(record); write(STORAGE_KEY, data); dialog.close(); event.currentTarget.reset(); renderDashboard(); showToast('Registro real incorporado al modelo');
  });

  document.getElementById('exportBtn').addEventListener('click', () => {
    const payload = { records: records(), scenarios: read(SCENARIO_KEY, []), exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const link = document.createElement('a');
    link.href = url; link.download = 'campo-inteligente-datos.json'; link.click(); URL.revokeObjectURL(url);
  });

  window.addEventListener('resize', () => { if (document.getElementById('dashboard').classList.contains('active')) drawChart(); });

  window.CampoInteligente = { mean, trainLinearModel, predictScenario, validatePrediction, solve, records, seedRecords };
  renderDashboard();
})();
