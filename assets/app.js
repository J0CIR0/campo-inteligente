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

  const cropProfiles = {
    soybeans: { name: 'Soya', minTemp: 20, idealTemp: 26, maxTemp: 32, minRain: 450, idealRain: 650, maxRain: 900, cycleDays: 120 },
    maize: { name: 'Maíz', minTemp: 18, idealTemp: 24, maxTemp: 30, minRain: 500, idealRain: 700, maxRain: 1000, cycleDays: 135 },
    wheat: { name: 'Trigo', minTemp: 12, idealTemp: 18, maxTemp: 24, minRain: 400, idealRain: 550, maxRain: 750, cycleDays: 125 },
    rice: { name: 'Arroz', minTemp: 20, idealTemp: 27, maxTemp: 35, minRain: 900, idealRain: 1200, maxRain: 1600, cycleDays: 130 },
    sorghum: { name: 'Sorgo', minTemp: 21, idealTemp: 27, maxTemp: 35, minRain: 400, idealRain: 600, maxRain: 850, cycleDays: 115 }
  };

  function trainingRows() { return Array.isArray(window.CropTrainingData) ? window.CropTrainingData : []; }

  function calibrateSoybeanYield(temperature, rainfall) {
    const rows = trainingRows();
    if (!rows.length) return null;
    const ranked = rows.map(row => {
      const tempDistance = Math.abs(number(row.t) - temperature);
      const rainDistance = Math.abs(number(row.r) - rainfall) / 150;
      const distance = tempDistance + rainDistance;
      return { distance, yield: number(row.h) / 10000 };
    }).sort((a, b) => a.distance - b.distance).slice(0, 40);
    const weighted = ranked.reduce((acc, row) => { const weight = 1 / (1 + row.distance); return { sum: acc.sum + row.yield * weight, weight: acc.weight + weight }; }, { sum: 0, weight: 0 });
    return weighted.weight ? weighted.sum / weighted.weight : null;
  }

  function weatherScore(profile, temperature, precipitation, et0 = null) {
    let score = 100;
    if (temperature < profile.minTemp) score -= (profile.minTemp - temperature) * 6;
    if (temperature > profile.maxTemp) score -= (temperature - profile.maxTemp) * 6;
    const tempDistance = Math.abs(temperature - profile.idealTemp);
    score -= tempDistance * 3;

    if (precipitation < profile.minRain) score -= (profile.minRain - precipitation) * 0.16;
    if (precipitation > profile.maxRain) score -= (precipitation - profile.maxRain) * 0.12;
    const rainDistance = Math.abs(precipitation - profile.idealRain);
    score -= rainDistance * 0.025;

    if (et0 && et0 > precipitation) score -= Math.min(18, (et0 - precipitation) * 0.35);
    return Math.max(0, Math.min(100, score));
  }

  async function fetchPlantingRecommendation(latitude, longitude, cropKey) {
    const profile = cropProfiles[cropKey] || cropProfiles.soybeans;
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.search = new URLSearchParams({
      latitude: String(latitude), longitude: String(longitude),
      daily: 'temperature_2m_mean,precipitation_sum,shortwave_radiation_sum,et0_fao_evapotranspiration',
      timezone: 'auto', forecast_days: '16'
    }).toString();

    const response = await fetch(url);
    if (!response.ok) throw new Error(`Open-Meteo respondió con estado ${response.status}`);
    const weather = await response.json();
    if (weather.error) throw new Error(weather.reason || 'No fue posible consultar Open-Meteo');

    const daily = weather.daily;
    const candidates = [];
    for (let i = 0; i <= Math.max(0, daily.time.length - 7); i++) {
      const window = daily.time.slice(i, i + 7);
      if (window.length < 7) continue;
      const temperatures = daily.temperature_2m_mean.slice(i, i + 7).filter(Number.isFinite);
      const rains = daily.precipitation_sum.slice(i, i + 7).filter(Number.isFinite);
      const et0 = daily.et0_fao_evapotranspiration.slice(i, i + 7).filter(Number.isFinite);
      const meanTemp = mean(temperatures);
      const rain7 = rains.reduce((sum, value) => sum + value, 0);
      const rainEstimate = rain7 * (profile.cycleDays / 7);
      const et0Total = et0.reduce((sum, value) => sum + value, 0) * (profile.cycleDays / 7);
      const weatherMatch = weatherScore(profile, meanTemp, rainEstimate, et0Total);
      const datasetYield = cropKey === 'soybeans' ? calibrateSoybeanYield(meanTemp, rainEstimate) : null;
      const datasetBonus = datasetYield ? Math.min(8, datasetYield * 1.2) : 0;
      const score = Math.round(Math.min(100, weatherMatch + datasetBonus));
      candidates.push({ date: window[0], meanTemp, rainEstimate, et0Total, score, datasetYield });
    }

    candidates.sort((a, b) => b.score - a.score);
    return { weather, candidates: candidates.slice(0, 5), profile, timezone: weather.timezone };
  }

  window.CampoInteligente = { mean, trainLinearModel, predictScenario, validatePrediction, solve, records, seedRecords, cropProfiles, calibrateSoybeanYield, weatherScore, fetchPlantingRecommendation, trainingRows };

  renderDashboard();

  document.getElementById('weatherBtn').addEventListener('click', async () => {
    const input = Object.fromEntries(new FormData(form).entries());
    const resultBox = document.getElementById('weatherResult');
    const source = document.getElementById('weatherSource');
    resultBox.innerHTML = '<p>Consultando pronóstico…</p>';
    try {
      const recommendation = await fetchPlantingRecommendation(number(input.latitude), number(input.longitude), input.crop);
      const best = recommendation.candidates[0];
      if (!best) throw new Error('No hay suficientes días pronosticados');

      input.rainfall = Math.round(best.rainEstimate);
      input.temperature = Number(best.meanTemp.toFixed(1));
      form.elements.rainfall.value = input.rainfall;
      form.elements.temperature.value = input.temperature;

      const alternatives = recommendation.candidates.slice(1, 4).map(item => `<li>${item.date}: ${item.score}% · ${item.meanTemp.toFixed(1)} °C · ${Math.round(item.rainEstimate)} mm</li>`).join('');
      const datasetText = best.datasetYield ? `<small>Referencia del dataset: ${best.datasetYield.toFixed(2)} t/ha</small>` : '';
      resultBox.innerHTML = `<strong>${best.date}</strong><span>${recommendation.profile.name} · ${best.score}% recomendable</span><p>${best.meanTemp.toFixed(1)} °C medios · ${Math.round(best.rainEstimate)} mm estimados por el ciclo.</p>${datasetText}<ul>${alternatives}</ul>`;
      source.textContent = `Fuente: Open-Meteo · zona horaria ${recommendation.timezone} · dataset público para calibración`;
      showToast('Fecha de siembra evaluada');
    } catch (error) {
      resultBox.innerHTML = `<p>No fue posible consultar el clima: ${error.message}</p>`;
      source.textContent = 'Fuente: Open-Meteo';
    }
  });
})();
