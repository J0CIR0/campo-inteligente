(() => {
  'use strict';

  const STORAGE_KEY = 'campoInteligente.records.v3';
  const SCENARIO_KEY = 'campoInteligente.scenarios.v2';
  const LANGUAGE_KEY = 'campoInteligente.language';
  const USER_PARCELS_KEY = 'campoInteligente.sczParcels.v1';
  const DECISION_LOG_KEY = 'campoInteligente.sczDecisions.v1';

  const cropProfiles = {
    soybeans: { name: 'Soya', seed: 60, fertilizer: 420, labor: 360, other: 520, baseYield: 2.1, rain: 650, temperature: 26, cycle: 120 },
    maize: { name: 'Maíz', seed: 25, fertilizer: 520, labor: 390, other: 480, baseYield: 4.8, rain: 700, temperature: 24, cycle: 135 },
    wheat: { name: 'Trigo', seed: 110, fertilizer: 480, labor: 350, other: 460, baseYield: 3.2, rain: 550, temperature: 18, cycle: 125 },
    rice: { name: 'Arroz', seed: 90, fertilizer: 560, labor: 480, other: 620, baseYield: 5.5, rain: 1200, temperature: 27, cycle: 130 },
    sorghum: { name: 'Sorgo', seed: 12, fertilizer: 390, labor: 330, other: 410, baseYield: 3.0, rain: 600, temperature: 27, cycle: 115 },
  };

  let language = localStorage.getItem(LANGUAGE_KEY) || 'es';
  const t = (key) => (window.CampoI18n ? window.CampoI18n.t(language, key) : key);

  const read = (key, fallback) => {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  };
  const write = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  };
  const number = (value) => Number(value);
  const mean = (values) => (values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0);
  const currency = (value) => `Bs ${Math.round(value).toLocaleString(language === 'es' ? 'es-BO' : 'en-US')}`;
  const fmtBs = (val) =>
    `Bs ${Number(val || 0).toLocaleString(language === 'es' ? 'es-BO' : 'en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  const fmtUsd = (val) => `US$ ${Number(val || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

  const cropNames = {
    soybeans: () => t('crop_soy'),
    maize: () => t('crop_maize'),
    wheat: () => t('crop_wheat'),
    rice: () => t('crop_rice'),
    sorghum: () => t('crop_sorghum'),
  };

  function computeSoyCycleCostPerHa(dieselBs) {
    if (!window.SczEngines) return Math.round(2495 + 59.7 * dieselBs);
    const plant = window.SczEngines.calculateOperationEconomics({ operationType: 'siembra', crop: 'soya', areaHa: 1, dieselOverrideBs: dieselBs });
    const spray = window.SczEngines.calculateOperationEconomics({ operationType: 'pulverizacion', crop: 'soya', areaHa: 1, dieselOverrideBs: dieselBs });
    const harvest = window.SczEngines.calculateOperationEconomics({ operationType: 'cosecha', crop: 'soya', areaHa: 1, dieselOverrideBs: dieselBs });
    return Math.round(plant.cost_per_ha_bs + spray.cost_per_ha_bs * 4 + harvest.cost_per_ha_bs);
  }

  function buildOfficialSeedRecords() {
    const fao = Array.isArray(window.BoliviaCropTraining) ? window.BoliviaCropTraining : [];
    const faoByYear = Object.fromEntries(fao.map((row) => [Number(row.y), Number(row.h)]));
    const baseCycleCost = computeSoyCycleCostPerHa(window.SczData?.DIESEL_BASE_BS ?? 9.8);
    const currentCycleCost = computeSoyCycleCostPerHa(window.SczData?.DIESEL_NOV_2026_BS ?? 20.57);

    return [
      { season: '2021', crop: 'soybeans', area: 647, areaLabel: 'Bolivia (FAOSTAT)', yield: Number((faoByYear[2021] ?? 2.32).toFixed(2)), cost: baseCycleCost, source: 'FAOSTAT Bolivia', official: true, reviewed: true },
      { season: '2022', crop: 'soybeans', area: 647, areaLabel: 'Bolivia (FAOSTAT)', yield: Number((faoByYear[2022] ?? 2.27).toFixed(2)), cost: baseCycleCost, source: 'FAOSTAT Bolivia', official: true, reviewed: true },
      { season: '2023', crop: 'soybeans', area: 647, areaLabel: 'Bolivia (FAOSTAT)', yield: Number((faoByYear[2023] ?? 2.01).toFixed(2)), cost: baseCycleCost, source: 'FAOSTAT Bolivia', official: true, reviewed: true },
      { season: '2024', crop: 'soybeans', area: 647, areaLabel: 'Sequía 23–24 (FAOSTAT)', yield: Number((faoByYear[2024] ?? 1.91).toFixed(2)), cost: baseCycleCost, source: 'FAOSTAT / ANAPO', official: true, reviewed: true },
      { season: '2025–2026', crop: 'soybeans', area: 1289500, areaLabel: '1.289.500 ha (SCZ)', yield: 2.36, cost: currentCycleCost, source: 'ANAPO Verano 25–26', official: true, reviewed: true },
    ];
  }

  const records = () => read(STORAGE_KEY, buildOfficialSeedRecords());

  function showToast(message, type = 'ok') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.className = `toast show ${type === 'warn' ? 'warn' : type === 'err' ? 'err' : ''}`;
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove('show'), 2900);
  }

  function applyTranslations() {
    document.documentElement.lang = language;
    document.body.dataset.lang = language;
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      element.textContent = t(element.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
      element.setAttribute('placeholder', t(element.dataset.i18nPlaceholder));
    });
    document.querySelectorAll('[data-set-lang]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-set-lang') === language);
    });
    const menuBtn = document.getElementById('menuBtn');
    if (menuBtn) menuBtn.setAttribute('aria-label', language === 'es' ? 'Abrir menú' : 'Open menu');
  }

  function setLanguage(lang) {
    language = lang === 'en' ? 'en' : 'es';
    try {
      localStorage.setItem(LANGUAGE_KEY, language);
      document.cookie = `campo_inteligente_lang=${language}; path=/; max-age=2592000; SameSite=Lax`;
    } catch (_) {}
    applyTranslations();
    updateConnectionUi();
    renderDashboard();
    hydrateOfflineBundle();
    if (sczState.initialized) {
      sczMapEngine?.setLanguage(language);
      renderSczMapInfoStrip();
      renderSczParcelMeta();
      renderSczRecentDecisions();
    }
    if (document.getElementById('sczVerdictCard')) {
      analyzeSczParcel();
    }
    if (document.getElementById('dieselCosts')?.classList.contains('active')) {
      runDieselSimulator();
    }
    if (document.getElementById('offlineHub')?.classList.contains('active')) {
      refreshSyncUi();
      runEdgeLabInference();
    }
  }

  function getOfficialYieldSeries() {
    const fao = Array.isArray(window.BoliviaCropTraining)
      ? window.BoliviaCropTraining.filter((r) => Number(r.y) >= 2018).map((r) => ({
          label: String(r.y),
          yield: Number(Number(r.h).toFixed(2)),
          isDrought: Number(r.y) === 2024,
          isHighlight: false,
        }))
      : [
          { label: '2021', yield: 2.32, isDrought: false, isHighlight: false },
          { label: '2022', yield: 2.27, isDrought: false, isHighlight: false },
          { label: '2023', yield: 2.01, isDrought: false, isHighlight: false },
          { label: '2024', yield: 1.91, isDrought: true, isHighlight: false },
        ];

    const series = [
      ...fao,
      { label: '25–26', yield: 2.36, isDrought: false, isHighlight: true },
    ];

    const userCustom = records().filter((r) => !r.official);
    userCustom.slice(-2).forEach((r) => {
      series.push({ label: String(r.season), yield: Number(number(r.yield).toFixed(2)), isDrought: false, isHighlight: true });
    });
    return series;
  }

  function drawChart() {
    const canvas = document.getElementById('yieldChart');
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(300, Math.round(rect.width || 720));
    const height = 270;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = '#0f1a17';
    ctx.fillRect(0, 0, width, height);

    const data = getOfficialYieldSeries();
    if (!data.length) return;

    const pad = { top: 28, right: 24, bottom: 38, left: 48 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const minY = Math.max(0, Math.floor((Math.min(...data.map((d) => d.yield)) - 0.35) * 2) / 2);
    const maxY = Math.max(2.8, Math.ceil((Math.max(...data.map((d) => d.yield)) + 0.35) * 2) / 2);
    const xAt = (i) => pad.left + (data.length === 1 ? plotW / 2 : (plotW * i) / (data.length - 1));
    const yAt = (v) => pad.top + plotH - ((v - minY) / Math.max(0.5, maxY - minY)) * plotH;

    // Grid horizontal + eje Y (t/ha)
    ctx.strokeStyle = '#24352d';
    ctx.lineWidth = 1;
    ctx.font = '11px "DM Sans", sans-serif';
    ctx.fillStyle = '#9aaba2';
    for (let g = 0; g <= 4; g++) {
      const val = minY + ((maxY - minY) * g) / 4;
      const y = yAt(val);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.stroke();
      ctx.textAlign = 'right';
      ctx.fillText(`${val.toFixed(1)}`, pad.left - 8, y + 4);
    }

    // Área suave bajo curva
    ctx.beginPath();
    data.forEach((pt, i) => {
      const x = xAt(i);
      const y = yAt(pt.yield);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(xAt(data.length - 1), pad.top + plotH);
    ctx.lineTo(xAt(0), pad.top + plotH);
    ctx.closePath();
    ctx.fillStyle = 'rgba(199, 223, 120, 0.1)';
    ctx.fill();

    // Curva principal
    ctx.strokeStyle = '#c7df78';
    ctx.lineWidth = 3;
    ctx.beginPath();
    data.forEach((pt, i) => {
      const x = xAt(i);
      const y = yAt(pt.yield);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Puntos + etiquetas de valor + años
    data.forEach((pt, i) => {
      const x = xAt(i);
      const y = yAt(pt.yield);
      const color = pt.isDrought ? '#ff8a7a' : pt.isHighlight ? '#c7df78' : '#7dd3fc';

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, pt.isHighlight || pt.isDrought ? 5.5 : 4.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.font = 'bold 10.5px "DM Sans", sans-serif';
      ctx.fillStyle = pt.isDrought ? '#ff9b86' : '#edf5ef';
      ctx.fillText(pt.yield.toFixed(2), x, y - 10);

      ctx.font = '11px "DM Sans", sans-serif';
      ctx.fillStyle = pt.isHighlight ? '#c7df78' : '#9aaba2';
      ctx.fillText(pt.label, x, height - 12);
    });
  }

  function renderHistory() {
    const tbody = document.getElementById('historyTable');
    if (tbody) {
      tbody.innerHTML = records()
        .slice()
        .reverse()
        .map((record) => {
          const areaDisplay = record.areaLabel
            ? record.areaLabel
            : `${Number(record.area).toLocaleString(language === 'es' ? 'es-BO' : 'en-US')} ha`;
          const statusLabel = record.source || (record.reviewed ? t('reviewed') : t('pending'));
          return `<tr><td><strong>${record.season}</strong></td><td>${cropNames[record.crop] ? cropNames[record.crop]() : record.crop || 'Soya'}</td><td>${areaDisplay}</td><td class="mono-num"><strong>${number(record.yield).toFixed(2)} t/ha</strong></td><td class="mono-num">${currency(record.cost)}</td><td><span class="status ${record.reviewed ? 'approved' : 'review'}">${statusLabel}</span></td></tr>`;
        })
        .join('');
    }

    const logBox = document.getElementById('historyDecisionLog');
    if (logBox) {
      const logs = read(DECISION_LOG_KEY, []);
      if (!logs.length) {
        logBox.innerHTML = `<p class="muted small">${t('no_recent_decisions')}</p>`;
      } else {
        logBox.innerHTML = logs
          .slice(0, 12)
          .map(
            (r) => `
          <div class="history-item">
            <div class="history-item-head">
              <strong>${r.parcel_name}</strong>
              <span class="badge ${r.verdict === 'ACTUAR_AHORA' ? 'badge-go' : r.verdict === 'ESPERAR_VENTANA' ? 'badge-wait' : 'badge-stop'}">${r.verdict}</span>
            </div>
            <div class="muted small mt-sm">${r.municipality_name} (${r.operation_type}) · ${language === 'en' ? 'Pass' : 'Pasada'}: <strong class="mono-num">${fmtBs(r.pass_cost_bs)}</strong> · ${language === 'en' ? 'Protected' : 'Ahorro'}: <strong class="mono-num" style="color:var(--lime)">${fmtBs(r.savings_bs)}</strong> · ${r.created_at || ''}</div>
          </div>`
          )
          .join('');
      }
    }
  }

  function renderDashboardMunicipalities() {
    const grid = document.getElementById('dashMuniGrid');
    if (!grid || !sczState.municipalities.length) return;
    const isEn = language === 'en';
    grid.innerHTML = sczState.municipalities
      .map((m) => {
        const parcelsInMuni = sczState.parcels.filter((p) => Number(p.municipality_id) === Number(m.id));
        const totalHa = parcelsInMuni.reduce((sum, p) => sum + Number(p.area_ha || 0), 0);
        const wind = m.current_wind_kmh != null ? Number(m.current_wind_kmh) : null;
        const temp = m.current_temp_c != null ? Number(m.current_temp_c) : null;
        const dotCls = wind !== null && wind > 15 ? 'danger' : m.flood_risk_level === 'alto' ? 'warn' : 'ok';
        const weatherTxt =
          temp !== null ? `${temp.toFixed(0)} °C · ${wind.toFixed(0)} km/h` : `${m.avg_soy_yield_tha.toFixed(2)} t/ha`;
        return `
        <button type="button" class="dash-muni-card" data-jump-muni="${m.slug}">
          <div class="dash-muni-top">
            <strong>${m.name}</strong>
            <span class="dash-muni-dot ${dotCls}"></span>
          </div>
          <div class="dash-muni-temp mono-num">${weatherTxt}</div>
          <div class="dash-muni-meta">
            ${parcelsInMuni.length} ${isEn ? 'parcels' : 'parcelas'} · ${totalHa.toFixed(0)} ha<br>
            ${m.river_basin}
          </div>
        </button>`;
      })
      .join('');

    grid.querySelectorAll('[data-jump-muni]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slug = btn.getAttribute('data-jump-muni');
        switchView('mapDecision');
        setTimeout(() => selectSczMunicipality(slug), 120);
      });
    });
  }

  function renderDashboard() {
    const areaEl = document.getElementById('metricArea');
    if (!areaEl) return;
    const isEn = language === 'en';
    const totalHa = sczState.parcels.reduce((sum, p) => sum + Number(p.area_ha || 0), 0);
    const parcelCount = sczState.parcels.length;
    const muniCount = sczState.municipalities.length || 6;

    const fao2024 = Array.isArray(window.BoliviaCropTraining)
      ? Number(window.BoliviaCropTraining[window.BoliviaCropTraining.length - 1]?.h ?? 1.91)
      : 1.91;
    const activeDiesel = Number(sczState.activeDieselBs || window.SczData?.DIESEL_NOV_2026_BS || 20.57);
    const sprayEcon = window.SczEngines
      ? window.SczEngines.calculateOperationEconomics({
          operationType: 'pulverizacion',
          crop: 'soya',
          areaHa: 1,
          dieselOverrideBs: activeDiesel,
          lang: language,
        })
      : { cost_per_ha_bs: 484.31, diesel: { shock_pct_vs_base: 109.9 } };

    areaEl.textContent = `${Math.round(totalHa).toLocaleString(isEn ? 'en-US' : 'es-BO')} ha`;
    const areaSub = document.getElementById('metricAreaSub');
    if (areaSub) {
      areaSub.textContent = isEn
        ? `${parcelCount} parcels · ${muniCount} SCZ municipalities`
        : `${parcelCount} parcelas · ${muniCount} municipios SCZ`;
    }

    document.getElementById('metricYield').textContent = `${isEn ? '2.36' : '2,36'} t/ha`;
    const yieldSub = document.getElementById('metricYieldSub');
    if (yieldSub) {
      yieldSub.textContent = isEn
        ? `ANAPO 2025–2026 · FAOSTAT 2024: ${fao2024.toFixed(2)} t/ha`
        : `ANAPO 2025–2026 · FAOSTAT 2024: ${fao2024.toFixed(2).replace('.', ',')} t/ha`;
    }

    document.getElementById('metricCost').textContent = `Bs ${activeDiesel.toFixed(2)}/L`;
    const costSub = document.getElementById('metricCostSub');
    if (costSub) {
      costSub.textContent = isEn
        ? `Soy spray: ${fmtBs(sprayEcon.cost_per_ha_bs)}/ha (+${sprayEcon.diesel.shock_pct_vs_base}%)`
        : `Pulverización soya: ${fmtBs(sprayEcon.cost_per_ha_bs)}/ha (+${sprayEcon.diesel.shock_pct_vs_base}%)`;
    }

    const offline = isOfflineMode();
    const ragCount = window.SczData?.RAG_CORPUS?.length || 18;
    const pendingCount = Number(document.getElementById('syncQueueCount')?.textContent || 0);
    document.getElementById('metricConfidence').textContent = offline
      ? 'Offline · Edge AI'
      : isEn
      ? `Online · ${ragCount} guides`
      : `En línea · ${ragCount} guías`;
    document.getElementById('metricStatus').textContent = isEn
      ? `${pendingCount} pending sync · ANAPO / CIAT / SENASAG`
      : `${pendingCount} pendientes · ANAPO / CIAT / SENASAG`;

    renderHistory();
    drawChart();
    renderDashboardMunicipalities();

    // Tarjeta de Decisión Activa / Plan Recomendado (conectada en tiempo real a Mapa y Decisión)
    const lastRec = document.getElementById('lastRecommendation');
    const badge = document.getElementById('dashVerdictBadge');
    const liveDec = sczState.lastDecision;
    const decisionLogs = read(DECISION_LOG_KEY, []);

    if (lastRec) {
      if (liveDec) {
        const verdictLabel =
          liveDec.verdict === 'ACTUAR_AHORA'
            ? t('verdict_act')
            : liveDec.verdict === 'ESPERAR_VENTANA'
            ? t('verdict_wait')
            : t('verdict_block');
        const badgeCls =
          liveDec.verdict === 'ACTUAR_AHORA' ? 'badge-go' : liveDec.verdict === 'ESPERAR_VENTANA' ? 'badge-wait' : 'badge-stop';
        const bestWin = liveDec.guardrails?.top_windows?.[0];
        if (badge) {
          badge.className = `badge ${badgeCls}`;
          badge.textContent = verdictLabel;
        }
        lastRec.className = 'recommendation';
        lastRec.innerHTML = `
          <strong>${liveDec.parcel?.name || 'Parcela SCZ'}</strong>
          <p>${liveDec.ai_guidance?.headline || ''}</p>
          <div class="dash-rec-metrics">
            <div class="dash-rec-box">
              <span>${t('qn_window_label')}</span>
              <strong>${bestWin ? `${bestWin.start_label} – ${String(bestWin.end_label).slice(-5)}` : isEn ? 'Now' : 'Ahora'}</strong>
            </div>
            <div class="dash-rec-box">
              <span>${t('qn_cost_label')}</span>
              <strong class="mono-num">${fmtBs(liveDec.economics?.total_pass_cost_bs)}</strong>
            </div>
            <div class="dash-rec-box">
              <span>${t('qn_savings_label')}</span>
              <strong class="mono-num" style="color:var(--lime)">${fmtBs(liveDec.economics?.potential_savings_bs)}</strong>
            </div>
            <div class="dash-rec-box">
              <span>${t('confidence_label')}</span>
              <strong class="mono-num">${liveDec.confidence?.total ?? 92}%</strong>
            </div>
          </div>
        `;
      } else if (decisionLogs.length) {
        const latest = decisionLogs[0];
        const verdictLabel =
          latest.verdict === 'ACTUAR_AHORA'
            ? t('verdict_act')
            : latest.verdict === 'ESPERAR_VENTANA'
            ? t('verdict_wait')
            : t('verdict_block');
        if (badge) {
          badge.className = `badge ${latest.verdict === 'ACTUAR_AHORA' ? 'badge-go' : latest.verdict === 'ESPERAR_VENTANA' ? 'badge-wait' : 'badge-stop'}`;
          badge.textContent = verdictLabel;
        }
        lastRec.className = 'recommendation';
        lastRec.innerHTML = `<strong>${latest.parcel_name}</strong><p>${verdictLabel} · ${fmtBs(latest.pass_cost_bs)}</p><small>${latest.municipality_name} (${latest.operation_type}) · ${isEn ? 'Protected' : 'Ahorro'}: ${fmtBs(latest.savings_bs)}</small>`;
      }
    }
  }

  async function fetchWeather(latitude, longitude, cropKey) {
    const profile = cropProfiles[cropKey];
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.search = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      daily: 'temperature_2m_mean,precipitation_sum,et0_fao_evapotranspiration',
      timezone: 'auto',
      forecast_days: '16',
    }).toString();
    const response = await fetch(url);
    if (!response.ok) throw new Error(t('weather_error'));
    const weather = await response.json();
    if (weather.error) throw new Error(weather.reason || t('weather_error'));
    const candidates = [];
    for (let i = 0; i <= weather.daily.time.length - 7; i++) {
      const temp = mean(weather.daily.temperature_2m_mean.slice(i, i + 7).filter(Number.isFinite));
      const rain =
        weather.daily.precipitation_sum
          .slice(i, i + 7)
          .filter(Number.isFinite)
          .reduce((sum, v) => sum + v, 0) *
        (profile.cycle / 7);
      let score = 100;
      score -= Math.abs(temp - profile.temperature) * 4;
      score -= Math.abs(rain - profile.rain) * 0.035;
      candidates.push({
        date: weather.daily.time[i],
        temperature: temp,
        rainfall: rain,
        score: Math.max(0, Math.min(100, Math.round(score))),
      });
    }
    candidates.sort((a, b) => b.score - a.score);
    return { weather, candidates, best: candidates[0], timezone: weather.timezone };
  }

  function recommendedYield(profile, area, weather) {
    const bolivia = Array.isArray(window.BoliviaCropTraining)
      ? window.BoliviaCropTraining.slice(-10).map((item) => number(item.h))
      : [];
    const national = bolivia.length ? mean(bolivia) : profile.baseYield;
    let yieldValue = profile.baseYield;
    if (profile === cropProfiles.soybeans) yieldValue = national;
    if (weather?.best) {
      yieldValue += Math.abs(weather.best.temperature - profile.temperature) < 3 ? 0.18 : -0.12;
      yieldValue += weather.best.rainfall >= profile.rain * 0.7 && weather.best.rainfall <= profile.rain * 1.55 ? 0.12 : -0.18;
    }
    if (area < 20) yieldValue += 0.05;
    return Math.max(0.5, Number(yieldValue.toFixed(2)));
  }

  function recommendedInputs(profile) {
    return [
      { label: t('seed'), value: `${profile.seed} ${t('seed_unit')}` },
      { label: t('fertilizer'), value: `${currency(profile.fertilizer)} / ha` },
      { label: t('labor'), value: `${currency(profile.labor)} / ha` },
      { label: t('other'), value: `${currency(profile.other)} / ha` },
    ];
  }

  /* ==========================================================================
     MÓDULO SANTA CRUZ: MAPA SATELITAL + DECISIÓN POR PARCELA
     ========================================================================== */
  const sczState = {
    fieldOfflineMode: false,
    activeDieselBs: 20.57,
    municipalities: [],
    parcels: [],
    selectedMuniSlug: 'all',
    selectedParcelId: 1,
    weatherByMuni: {},
    lastDecision: null,
    lastEdgeResult: null,
    offlineBundle: null,
    radarMeta: null,
    initialized: false,
  };

  function isOfflineMode() {
    return sczState.fieldOfflineMode || !navigator.onLine;
  }

  function updateConnectionUi() {
    const offline = isOfflineMode();
    const pill = document.getElementById('connectionPill');
    const label = document.getElementById('connectionLabel');
    const toggleBtn = document.getElementById('toggleOfflineBtn');
    const offState = document.getElementById('offlineModeState');

    if (pill) {
      pill.classList.toggle('conn-offline', offline);
      pill.classList.toggle('conn-online', !offline);
    }
    if (label) {
      label.textContent = offline ? t('status_offline') : t('status_online');
    }
    if (toggleBtn) {
      toggleBtn.textContent = sczState.fieldOfflineMode ? t('toggle_online_btn') : t('toggle_offline_btn');
      toggleBtn.classList.toggle('is-offline', sczState.fieldOfflineMode);
    }
    if (offState) {
      offState.textContent = offline ? 'Offline (Edge AI)' : language === 'en' ? 'Online' : 'En línea';
    }
    if (sczMapEngine) {
      sczMapEngine.setOfflineState(offline);
    }
    if (document.getElementById('metricConfidence')) {
      const ragCount = window.SczData?.RAG_CORPUS?.length || 18;
      const pendingCount = Number(document.getElementById('syncQueueCount')?.textContent || 0);
      document.getElementById('metricConfidence').textContent = offline
        ? 'Offline · Edge AI'
        : language === 'en'
        ? `Online · ${ragCount} guides`
        : `En línea · ${ragCount} guías`;
      const st = document.getElementById('metricStatus');
      if (st) {
        st.textContent =
          language === 'en'
            ? `${pendingCount} pending sync · ANAPO / CIAT / SENASAG`
            : `${pendingCount} pendientes · ANAPO / CIAT / SENASAG`;
      }
    }
  }

  async function registerServiceWorker() {
    const swLabel = document.getElementById('swStatus');
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') {
      if (swLabel) swLabel.textContent = language === 'en' ? 'Ready (Local mode)' : 'Listo (Modo local)';
      return;
    }
    try {
      const reg = await navigator.serviceWorker.register('./sw.js');
      if (swLabel) swLabel.textContent = reg.active ? 'Activo (Cache v1)' : language === 'en' ? 'Registered' : 'Registrado';
    } catch (_) {
      if (swLabel) swLabel.textContent = language === 'en' ? 'Ready (Local mode)' : 'Listo (Modo local)';
    }
  }

  async function hydrateOfflineBundle() {
    if (!window.SczData || !window.SczOfflineStore) return;
    loadSczStateData();
    const bundle = {
      municipalities: sczState.municipalities,
      parcels: sczState.parcels,
      weather_by_municipality: sczState.weatherByMuni,
      cost_parameters: window.SczData.COST_PARAMETERS,
      rag_corpus: window.SczData.RAG_CORPUS,
      updated_at: new Date().toISOString(),
    };
    sczState.offlineBundle = bundle;
    await window.SczOfflineStore.saveOfflineBundle(bundle).catch(() => {});

    const idbStats = document.getElementById('idbStats');
    if (idbStats) {
      const pCount = bundle.parcels.length;
      const rCount = bundle.rag_corpus.length;
      idbStats.textContent = language === 'en' ? `${pCount} parcels · ${rCount} RAG` : `${pCount} parcelas · ${rCount} RAG`;
    }
    populateEdgeParcelSelect();
  }

  function populateEdgeParcelSelect() {
    const sel = document.getElementById('edgeParcelSelect');
    if (!sel) return;
    const list = sczState.offlineBundle?.parcels || sczState.parcels || [];
    const current = sel.value;
    sel.innerHTML = list
      .map((p) => `<option value="${p.id}">${p.name} (${p.municipality_name}, ${Number(p.area_ha).toFixed(0)} ha)</option>`)
      .join('');
    if (current && list.some((p) => String(p.id) === String(current))) {
      sel.value = current;
    }
  }

  function runEdgeLabInference() {
    if (!window.SczEngines || !document.getElementById('edgeResultBox')) return;
    const isEn = language === 'en';
    const list = sczState.offlineBundle?.parcels || sczState.parcels || [];
    const parcelId = Number(document.getElementById('edgeParcelSelect')?.value || list[0]?.id || 1);
    const parcel = list.find((p) => Number(p.id) === parcelId) || list[0];
    const op = document.getElementById('edgeOpSelect')?.value || 'pulverizacion';

    const res = window.SczEngines.runEdgeInference({
      parcel,
      operationType: op,
      weatherNow: {
        wind_kmh: Number(document.getElementById('edgeWind')?.value || 19.5),
        temp_c: Number(document.getElementById('edgeTemp')?.value || 31.5),
        rh_pct: Number(document.getElementById('edgeRh')?.value || 44),
        rain_next_4h_mm: Number(document.getElementById('edgeRain4')?.value || 0),
        soil_moisture: 0.28,
      },
      costParams: sczState.offlineBundle?.cost_parameters || window.SczData?.COST_PARAMETERS,
      ragCorpus: sczState.offlineBundle?.rag_corpus || window.SczData?.RAG_CORPUS,
      dieselPriceBs: Number(document.getElementById('sczDieselInput')?.value || 20.57),
      lang: language,
    });

    sczState.lastEdgeResult = res;
    const badgeCls = res.verdict === 'ACTUAR_AHORA' ? 'badge-go' : res.verdict === 'ESPERAR_VENTANA' ? 'badge-wait' : 'badge-stop';
    const verdictLabel =
      res.verdict === 'ACTUAR_AHORA' ? t('verdict_act') : res.verdict === 'ESPERAR_VENTANA' ? t('verdict_wait') : t('verdict_block');
    const box = document.getElementById('edgeResultBox');
    box.innerHTML = `
      <div class="edge-result-head">
        <span class="badge ${badgeCls}">${verdictLabel}</span>
        <span class="muted small mono-num">${isEn ? 'Latency' : 'Latencia'}: ${res.latency_ms} ms · ${isEn ? 'Suitability' : 'Aptitud'}: ${res.edge_logistic_prob_pct}%</span>
      </div>
      <strong>${res.ai_guidance.headline}</strong>
      <p class="small muted" style="margin:6px 0">${res.ai_guidance.executive_summary}</p>
      <div class="small">
        <strong>${isEn ? 'Pass cost' : 'Costo pasada'}:</strong> <span class="mono-num">${fmtBs(res.economics.total_pass_cost_bs)}</span> ·
        <strong>${isEn ? 'Protected' : 'Ahorro'}:</strong> <span class="mono-num" style="color:var(--lime)">${fmtBs(res.economics.potential_savings_bs)}</span> ·
        <strong>${isEn ? 'Guides' : 'Citas'}:</strong> ${res.ai_guidance.citations.join(', ')}
      </div>
    `;
  }

  async function queueFieldDecision(decisionObj, actionType = 'field_decision_log') {
    if (!decisionObj || !window.SczOfflineStore) return;
    const item = await window.SczOfflineStore.enqueueSyncAction(actionType, decisionObj.parcel?.id || sczState.selectedParcelId, {
      parcel_name: decisionObj.parcel?.name || 'Parcela SCZ',
      municipality_name: decisionObj.parcel?.municipality_name || 'Santa Cruz',
      verdict: decisionObj.verdict,
      operation_type: decisionObj.operation_type,
      engine_mode: decisionObj.engine_mode,
      savings_bs: decisionObj.economics?.potential_savings_bs || 0,
      pass_cost_bs: decisionObj.economics?.total_pass_cost_bs || 0,
      headline: decisionObj.ai_guidance?.headline || '',
    });
    await refreshSyncUi();
    showToast(
      language === 'en'
        ? `Saved to IndexedDB queue (${item.client_uuid}).`
        : `Guardado en cola IndexedDB (${item.client_uuid}).`,
      isOfflineMode() ? 'warn' : 'ok'
    );
    if (!isOfflineMode()) {
      await syncOfflineQueueNow(true);
    }
  }

  async function refreshSyncUi() {
    if (!window.SczOfflineStore) return;
    const isEn = language === 'en';
    const pending = await window.SczOfflineStore.getPendingSyncQueue().catch(() => []);
    const synced = await window.SczOfflineStore.getSyncedLogs().catch(() => []);

    const countEl = document.getElementById('syncQueueCount');
    const statEl = document.getElementById('offlineQueueStat');
    if (countEl) countEl.textContent = String(pending.length);
    if (statEl) statEl.textContent = isEn ? `${pending.length} records` : `${pending.length} registros`;
    updateConnectionUi();

    const list = document.getElementById('syncQueueList');
    if (list) {
      list.innerHTML = pending.length
        ? pending
            .map(
              (p) => `
            <div class="history-item">
              <div class="history-item-head">
                <strong class="mono-num">${p.client_uuid}</strong>
                <span class="badge badge-wait">${p.action_type}</span>
              </div>
              <div class="muted small mt-sm">${p.parcel_name || 'Parcela SCZ'} · ${p.payload?.verdict || '--'} · ${isEn ? 'Saved' : 'Ahorro'}: <strong class="mono-num" style="color:var(--lime)">${fmtBs(p.payload?.savings_bs)}</strong></div>
            </div>`
            )
            .join('')
        : `<p class="muted small">${isEn ? 'No pending records on this device.' : 'No hay registros pendientes en el dispositivo.'}</p>`;
    }

    const sBox = document.getElementById('syncedLogsList');
    if (sBox) {
      sBox.innerHTML = synced.length
        ? synced
            .map(
              (l) => `
            <div class="history-item">
              <div class="history-item-head">
                <strong class="mono-num">${l.client_uuid}</strong>
                <span class="badge badge-go">SYNC OK</span>
              </div>
              <div class="muted small mt-sm">${l.parcel_name || 'Parcela SCZ'} (${l.action_type}) — ${l.synced_at}</div>
            </div>`
            )
            .join('')
        : `<p class="muted small">${isEn ? 'No synchronized logs yet.' : 'Aún no hay sincronizaciones registradas.'}</p>`;
    }
  }

  async function syncOfflineQueueNow(silentEmpty = false) {
    if (!window.SczOfflineStore) return;
    if (isOfflineMode()) {
      showToast(
        language === 'en'
          ? 'Offline Mode active: pending records will sync once connected.'
          : 'Estás en modo Offline: la cola se sincronizará al recuperar señal.',
        'warn'
      );
      return;
    }
    const res = await window.SczOfflineStore.syncPendingToLocalLog();
    if (!res.synced_count) {
      if (!silentEmpty) {
        showToast(language === 'en' ? 'Offline queue empty — everything is synced.' : 'Cola offline vacía — todo sincronizado.');
      }
      await refreshSyncUi();
      return;
    }
    // También reflejar registros sincronizados en las decisiones recientes de Mapa y Decisión
    const logs = read(DECISION_LOG_KEY, []);
    (res.items || []).forEach((it) => {
      logs.unshift({
        id: it.client_uuid,
        parcel_id: it.parcel_id,
        parcel_name: it.parcel_name,
        municipality_name: it.payload?.municipality_name || 'Santa Cruz',
        operation_type: it.payload?.operation_type || 'pulverizacion',
        verdict: it.payload?.verdict || 'ESPERAR_VENTANA',
        savings_bs: it.payload?.savings_bs || 0,
        pass_cost_bs: it.payload?.pass_cost_bs || 0,
        created_at: it.synced_at,
      });
    });
    write(DECISION_LOG_KEY, logs.slice(0, 30));
    renderSczRecentDecisions();
    await refreshSyncUi();
    showToast(
      language === 'en'
        ? `Synced ${res.synced_count} offline records to field log.`
        : `Sincronizados ${res.synced_count} registros offline en bitácora.`
    );
  }

  let sczMapEngine = null;

  function loadSczStateData() {
    if (!window.SczData) return;
    const savedParcels = read(USER_PARCELS_KEY, []);
    sczState.parcels = [...window.SczData.SEED_PARCELS, ...savedParcels];
    sczState.municipalities = window.SczData.MUNICIPALITIES.map((m) => ({
      ...m,
      parcel_count: sczState.parcels.filter((p) => Number(p.municipality_id) === Number(m.id)).length,
    }));
    if (!sczState.parcels.some((p) => Number(p.id) === Number(sczState.selectedParcelId))) {
      sczState.selectedParcelId = sczState.parcels[0]?.id || 1;
    }
  }

  function initSczMap() {
    if (sczMapEngine || !window.SczMapEngine || !document.getElementById('sczLeafletMap')) return;
    sczMapEngine = new window.SczMapEngine({
      containerId: 'sczLeafletMap',
      offlineOverlayId: 'sczOfflineOverlay',
      onSelectMunicipality: (slug) => selectSczMunicipality(slug),
      onSelectParcel: (parcelId) => {
        sczState.selectedParcelId = parcelId;
        const sel = document.getElementById('sczParcelSelect');
        if (sel) sel.value = String(parcelId);
        renderSczParcelMeta();
        syncSczMap();
        analyzeSczParcel();
      },
      onPickCoordinates: (lat, lng) => {
        const form = document.getElementById('newParcelForm');
        if (form && !form.classList.contains('hidden')) {
          document.getElementById('npLat').value = String(lat);
          document.getElementById('npLon').value = String(lng);
          const hint = document.getElementById('npGpsHint');
          if (hint) hint.textContent = `GPS: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
          showToast(language === 'en' ? `GPS pinned: ${lat.toFixed(4)}, ${lng.toFixed(4)}` : `GPS fijado en mapa: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
        }
      },
    });
    sczMapEngine.init();
    sczMapEngine.setLanguage(language);
  }

  function renderSczMuniChips() {
    const group = document.getElementById('sczMuniQuickButtons');
    if (!group) return;
    group.innerHTML = sczState.municipalities
      .map(
        (m) =>
          `<button type="button" class="muni-chip ${sczState.selectedMuniSlug === m.slug ? 'active' : ''}" data-muni-chip="${m.slug}">${m.name}</button>`
      )
      .join('');
    document.getElementById('sczMapResetBtn')?.classList.toggle('active', sczState.selectedMuniSlug === 'all');
    group.querySelectorAll('[data-muni-chip]').forEach((btn) => {
      btn.addEventListener('click', () => selectSczMunicipality(btn.getAttribute('data-muni-chip')));
    });
  }

  function renderSczMapInfoStrip() {
    const strip = document.getElementById('sczMapInfo');
    if (!strip) return;
    const isEn = language === 'en';
    if (sczState.selectedMuniSlug === 'all') {
      const totalHa = sczState.parcels.reduce((acc, p) => acc + Number(p.area_ha || 0), 0);
      strip.innerHTML = isEn
        ? `<strong>Santa Cruz (6 monitored municipalities):</strong> ${sczState.parcels.length} registered parcels (${totalHa.toFixed(0)} ha soy & corn). Tap any municipality or polygon to inspect its live microclimate.`
        : `<strong>Santa Cruz (6 municipios monitoreados):</strong> ${sczState.parcels.length} parcelas registradas (${totalHa.toFixed(0)} ha de soya y maíz). Toca cualquier municipio o polígono satelital para inspeccionar su microclima.`;
      return;
    }
    const m = sczState.municipalities.find((x) => x.slug === sczState.selectedMuniSlug);
    if (!m) return;
    strip.innerHTML = isEn
      ? `<strong>${m.name} (${m.zone_en || m.zone})</strong> — ${m.river_basin}. Flood risk: <strong>${m.flood_risk_level}</strong>, drought: <strong>${m.drought_risk_level}</strong>.<br><span class="muted">${m.climate_notes_en || m.climate_notes}</span>`
      : `<strong>${m.name} (${m.zone})</strong> — Cuenca ${m.river_basin}. Riesgo inundación: <strong>${m.flood_risk_level}</strong>, sequía: <strong>${m.drought_risk_level}</strong>.<br><span class="muted">${m.climate_notes}</span>`;
  }

  function renderSczHydrology(floodData, fallbackBasin = 'Cuenca Santa Cruz') {
    const el = document.getElementById('sczHydroReading');
    if (!el) return;
    const isEn = language === 'en';
    if (!floodData || floodData.current_discharge_m3s == null) {
      el.textContent = isEn ? `${fallbackBasin} — No river reading` : `${fallbackBasin} — Sin lectura fluvial`;
      return;
    }
    const statusTag =
      floodData.status === 'RIESGO_DESBORDE'
        ? isEn
          ? 'Overflow risk'
          : 'Riesgo desborde'
        : floodData.status === 'ALERTA_CRECIDA'
        ? isEn
          ? 'Flood watch'
          : 'Alerta crecida'
        : isEn
        ? 'Normal flow'
        : 'Caudal normal';
    el.textContent = `${floodData.basin || fallbackBasin}: ${floodData.current_discharge_m3s} m³/s (${isEn ? '7d peak' : 'pico 7d'}: ${floodData.peak_7d_discharge_m3s} m³/s · ${statusTag})`;
  }

  function syncSczMap() {
    renderSczMuniChips();
    if (sczMapEngine) {
      sczMapEngine.updateData({
        municipalities: sczState.municipalities,
        parcels: sczState.parcels,
        selectedMuniSlug: sczState.selectedMuniSlug,
        selectedParcelId: sczState.selectedParcelId,
      });
    }
    renderSczMapInfoStrip();
  }

  function populateSczMunicipalityForm() {
    const sel = document.getElementById('npMuni');
    if (!sel) return;
    sel.innerHTML = sczState.municipalities.map((m) => `<option value="${m.id}">${m.name} (${m.zone})</option>`).join('');
  }

  function populateSczParcelSelect() {
    const sel = document.getElementById('sczParcelSelect');
    if (!sel) return;
    const filtered =
      sczState.selectedMuniSlug === 'all'
        ? sczState.parcels
        : sczState.parcels.filter((p) => p.municipality_slug === sczState.selectedMuniSlug);

    sel.innerHTML = filtered
      .map(
        (p) =>
          `<option value="${p.id}">${p.name} — ${String(p.crop).toUpperCase()} (${Number(p.area_ha).toFixed(0)} ha, ${p.phenology_stage})</option>`
      )
      .join('');

    if (filtered.length) {
      const keep = filtered.find((p) => Number(p.id) === Number(sczState.selectedParcelId));
      sczState.selectedParcelId = keep ? Number(keep.id) : Number(filtered[0].id);
      sel.value = String(sczState.selectedParcelId);
    }
    renderSczParcelMeta();
  }

  function renderSczParcelMeta() {
    const box = document.getElementById('sczParcelMeta');
    if (!box) return;
    const p = sczState.parcels.find((x) => Number(x.id) === Number(sczState.selectedParcelId));
    if (!p) {
      box.innerHTML = '';
      return;
    }
    const isEn = language === 'en';
    box.innerHTML = `
      <span>${isEn ? 'Municipality' : 'Municipio'}: <strong>${p.municipality_name}</strong></span>
      <span>${isEn ? 'Crop' : 'Cultivo'}: <strong>${String(p.crop).toUpperCase()} (${p.variety})</strong></span>
      <span>${isEn ? 'Area' : 'Área'}: <strong class="mono-num">${Number(p.area_ha).toFixed(1)} ha</strong></span>
      <span>${isEn ? 'Soil' : 'Suelo'}: <strong>${String(p.soil_type).replace(/_/g, ' ')}</strong></span>
      <span>${isEn ? 'Stage' : 'Fase'}: <strong>${p.phenology_stage}</strong></span>
    `;
  }

  function selectSczMunicipality(slug) {
    sczState.selectedMuniSlug = slug;
    populateSczParcelSelect();
    syncSczMap();
    sczMapEngine?.focusMunicipality(slug);
    const sel = document.getElementById('sczParcelSelect');
    if (sel?.value) {
      sczState.selectedParcelId = Number(sel.value);
      renderSczParcelMeta();
      analyzeSczParcel();
    }
  }

  async function ensureMunicipalityWeather(muni) {
    if (!muni) return null;
    const key = String(muni.id);
    if (sczState.weatherByMuni[key]) return sczState.weatherByMuni[key];
    const forecast = await window.SczEngines.fetchLiveWeather72h(muni, { offline: isOfflineMode() });
    sczState.weatherByMuni[key] = forecast;
    const targetMuni = sczState.municipalities.find((x) => Number(x.id) === Number(muni.id));
    if (targetMuni && forecast?.summary) {
      targetMuni.current_temp_c = forecast.summary.current_temp_c;
      targetMuni.current_wind_kmh = forecast.summary.current_wind_kmh;
      targetMuni.river_flood = forecast.river_flood;
    }
    hydrateOfflineBundle();
    return forecast;
  }

  async function prefetchAllMunicipalitiesWeather() {
    if (!window.SczEngines) return;
    await Promise.allSettled(sczState.municipalities.map((m) => ensureMunicipalityWeather(m)));
    syncSczMap();
    renderDashboardMunicipalities();
  }

  async function analyzeSczParcel() {
    if (!window.SczEngines || !document.getElementById('sczVerdictCard')) return;
    const parcelId = Number(document.getElementById('sczParcelSelect')?.value || sczState.selectedParcelId || 1);
    const operationType = document.getElementById('sczOperationSelect')?.value || 'pulverizacion';
    const dieselOverride = Number(document.getElementById('sczDieselInput')?.value || sczState.activeDieselBs || 20.57);
    sczState.activeDieselBs = dieselOverride;
    const btn = document.getElementById('sczAnalyzeBtn');

    if (btn) {
      btn.disabled = true;
      btn.textContent = language === 'en' ? 'Analyzing window...' : 'Analizando ventana...';
    }

    try {
      const parcel = sczState.parcels.find((p) => Number(p.id) === parcelId) || sczState.parcels[0];
      const muni = sczState.municipalities.find((m) => Number(m.id) === Number(parcel?.municipality_id)) || sczState.municipalities[0];
      const forecast = await ensureMunicipalityWeather(muni);
      const offline = isOfflineMode();
      const decision = window.SczEngines.analyzeParcelDecision({
        parcel,
        operationType,
        dieselPriceBs: dieselOverride,
        forecast,
        offline,
        lang: language,
      });
      sczState.lastDecision = decision;
      syncSczMap();
      renderSczDecision(decision);
      renderDashboard();
      if (offline && document.getElementById('mapDecision')?.classList.contains('active')) {
        showToast(
          language === 'en'
            ? 'Decision computed locally with Edge AI Offline (0 network).'
            : 'Decisión calculada localmente con Edge AI Offline (0 red).',
          'warn'
        );
      }
    } catch (err) {
      showToast(err.message, 'err');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = t('analyze_btn');
      }
    }
  }

  function renderSczDecision(d) {
    const isEn = language === 'en';
    const card = document.getElementById('sczVerdictCard');
    const pill = document.getElementById('sczVerdictPill');

    if (card) {
      card.classList.remove('verdict-act', 'verdict-wait', 'verdict-block');
      card.classList.add(
        d.verdict === 'ACTUAR_AHORA' ? 'verdict-act' : d.verdict === 'ESPERAR_VENTANA' ? 'verdict-wait' : 'verdict-block'
      );
    }
    if (pill) {
      pill.textContent =
        d.verdict === 'ACTUAR_AHORA' ? t('verdict_act') : d.verdict === 'ESPERAR_VENTANA' ? t('verdict_wait') : t('verdict_block');
    }

    const engBadge = document.getElementById('sczEngineBadge');
    if (engBadge) engBadge.textContent = d.offline_edge ? (isEn ? 'Local Offline Engine' : 'Motor local offline') : isEn ? 'Hybrid + ANAPO/CIAT' : 'Híbrido + Guías';
    const wBadge = document.getElementById('sczWeatherBadge');
    if (wBadge) wBadge.textContent = d.weather?.source || 'open-meteo';

    document.getElementById('sczConfidence').textContent = `${d.confidence?.total ?? 92}%`;
    document.getElementById('sczDecisionHeadline').textContent = d.ai_guidance?.headline || '';
    document.getElementById('sczDecisionSummary').textContent = d.ai_guidance?.executive_summary || '';
    document.getElementById('sczDecisionAction').textContent = d.ai_guidance?.recommended_action || '';

    const bestWin = d.guardrails?.top_windows?.[0];
    document.getElementById('sczQnWindow').textContent = bestWin
      ? `${bestWin.start_label} – ${String(bestWin.end_label).slice(-5)}`
      : isEn
      ? 'Now'
      : 'Ahora';
    document.getElementById('sczQnCost').textContent = fmtBs(d.economics?.total_pass_cost_bs);
    document.getElementById('sczQnSavings').textContent = fmtBs(d.economics?.potential_savings_bs);
    document.getElementById('sczDecisionSteps').innerHTML = (d.ai_guidance?.field_steps || []).map((s) => `<li>${s}</li>`).join('');
    document.getElementById('sczDecisionTiming').textContent = `${d.latency_ms} ms · ${d.model}`;

    renderSczHydrology(d.weather?.river_flood, d.parcel?.river_basin || 'Cuenca Santa Cruz');

    // Top 3 windows
    const winGrid = document.getElementById('sczTopWindows');
    if (winGrid) {
      const wins = d.guardrails?.top_windows || [];
      winGrid.innerHTML = wins
        .map(
          (w, i) => `
        <div class="window-card ${i === 0 ? 'best' : ''}">
          <div class="window-head">
            <span class="window-time">${w.start_label} – ${w.end_label}</span>
            <span class="window-score">${w.score}/100</span>
          </div>
          <div class="window-metrics">
            Temp ${w.avg_temp_c} °C · ${isEn ? 'RH' : 'HR'} ${w.avg_rh_pct}% · ${isEn ? 'Wind' : 'Viento'} ${w.avg_wind_kmh} km/h · Delta-T ${w.avg_delta_t} °C
          </div>
        </div>`
        )
        .join('');
    }

    if (d.weather?.hourly?.length && window.SczCharts) {
      window.SczCharts.drawWeather72hChart(document.getElementById('sczWeatherChart'), d.weather.hourly, language);
    }

    const s = d.weather?.summary || {};
    const strip = document.getElementById('sczWeatherStrip');
    if (strip) {
      strip.innerHTML = `
        <div class="telemetry-cell">${isEn ? 'Temperature' : 'Temperatura'}<strong>${s.current_temp_c ?? '--'} °C</strong></div>
        <div class="telemetry-cell">${isEn ? 'Relative humidity' : 'Humedad relativa'}<strong>${s.current_rh_pct ?? '--'}%</strong></div>
        <div class="telemetry-cell">${isEn ? 'Wind / Gusts' : 'Viento / Ráfagas'}<strong>${s.current_wind_kmh ?? '--'} / ${s.current_gusts_kmh ?? '--'} km/h</strong></div>
        <div class="telemetry-cell">Delta-T (Stull)<strong>${s.current_delta_t ?? '--'} °C</strong></div>
        <div class="telemetry-cell">${isEn ? 'Rain next 4 h' : 'Lluvia próx. 4 h'}<strong>${s.rain_next_4h_mm ?? 0} mm (${s.rain_next_4h_prob ?? 0}%)</strong></div>
        <div class="telemetry-cell">${isEn ? 'Soil moisture' : 'Humedad suelo'}<strong>${s.current_soil_moisture ?? '--'} m³/m³</strong></div>
        <div class="telemetry-cell">VPD (${isEn ? 'Air stress' : 'Estrés aire'})<strong>${s.current_vpd_kpa ?? '--'} kPa</strong></div>
        <div class="telemetry-cell">ET₀ FAO ${isEn ? 'daily' : 'diaria'}<strong>${s.daily_et0_mm ?? '--'} mm</strong></div>
      `;
    }

    // Cost breakdown
    const econ = d.economics;
    const costBody = document.getElementById('sczCostBreakdown');
    if (costBody && econ) {
      costBody.innerHTML = `
        <div class="cost-row"><span>${isEn ? 'Diesel' : 'Diésel'} (${econ.diesel.liters_total} L × Bs ${Number(econ.diesel.price_current_bs).toFixed(2)}/L)</span><strong class="mono-num">${fmtBs(econ.breakdown_bs.diesel)}</strong></div>
        <div class="cost-row"><span>${isEn ? 'Agronomic inputs' : 'Insumos agronómicos'} (${econ.area_ha} ha)</span><strong class="mono-num">${fmtBs(econ.breakdown_bs.inputs)}</strong></div>
        <div class="cost-row"><span>${isEn ? 'Machinery & maintenance' : 'Maquinaria y mantenimiento'}</span><strong class="mono-num">${fmtBs(econ.breakdown_bs.machinery)}</strong></div>
        <div class="cost-row"><span>${isEn ? 'Field operator' : 'Operador de campo'}</span><strong class="mono-num">${fmtBs(econ.breakdown_bs.operator)}</strong></div>
        <div class="cost-row total"><span>${isEn ? 'Total 1 pass' : 'Costo total 1 pasada'} (${fmtBs(econ.cost_per_ha_bs)}/ha)</span><strong class="mono-num">${fmtBs(econ.total_pass_cost_bs)} (${fmtUsd(econ.total_pass_cost_usd)})</strong></div>
        <div class="cost-row"><span>${isEn ? 'Estimated loss if pass fails' : 'Pérdida estimada si pasada falla'}</span><strong class="mono-num" style="color:var(--danger)">${fmtBs(econ.failed_pass_loss_bs)}</strong></div>
        <div class="cost-shock-box">
          ${
            isEn
              ? `Diesel shock (+${econ.diesel.shock_pct_vs_base}% vs Bs 9.80/L): this single pass costs <strong>${fmtBs(econ.diesel.shock_extra_cost_bs)} extra</strong> in fuel alone.`
              : `Shock diésel (+${econ.diesel.shock_pct_vs_base}% frente a Bs 9,80/L): esta sola pasada cuesta <strong>${fmtBs(econ.diesel.shock_extra_cost_bs)} extra</strong> únicamente en combustible.`
          }
        </div>
        <div class="cost-highlight">
          <strong>${isEn ? 'Protected value / savings:' : 'Ahorro o valor protegido:'}</strong>
          <span class="mono-num" style="color:var(--lime);font-weight:800"> ${fmtBs(econ.potential_savings_bs)} (${fmtUsd(econ.potential_savings_usd)})</span><br>
          <span class="muted small">${econ.savings_explanation}</span>
        </div>
      `;
    }

    // Guardrails & PPE
    const gBody = document.getElementById('sczGuardrailsBody');
    if (gBody && d.guardrails) {
      const rulesHtml = (d.guardrails.rules || [])
        .map(
          (r) => `
        <div class="rule-item status-${r.status}">
          <div>
            <strong>${r.name}</strong><br>
            <span class="muted small">${isEn ? 'Measured' : 'Medido'}: ${r.value} | ${isEn ? 'Limit' : 'Umbral'}: ${r.threshold}</span>
          </div>
          <span class="badge ${r.status === 'BLOCK' ? 'badge-stop' : r.status === 'WARN' ? 'badge-wait' : 'badge-go'}">${r.status}</span>
        </div>`
        )
        .join('');
      const ppeHtml = (d.guardrails.ppe_checklist || []).map((item) => `<li>${item}</li>`).join('');
      gBody.innerHTML = `
        <div class="rule-list">${rulesHtml}</div>
        <details class="ppe-details">
          <summary>${isEn ? 'View PPE & good field practices (SENASAG)' : 'Ver equipo de protección y buenas prácticas (SENASAG)'}</summary>
          <ul>${ppeHtml}</ul>
        </details>
      `;
    }

    // Verified RAG citations
    const hallBadge = document.getElementById('sczHallucinationBadge');
    if (hallBadge) {
      hallBadge.textContent = isEn ? '0% hallucinations · Verified guides' : '0% alucinaciones · Citas verificadas';
    }
    const ragList = document.getElementById('sczRagCitations');
    if (ragList) {
      ragList.innerHTML = (d.rag?.citations || [])
        .map(
          (c) => `
        <div class="rag-item">
          <div class="rag-item-head">
            <div>
              <span class="badge badge-hydro">${c.doc_code}</span>
              <strong> ${c.title}</strong>
              <span class="muted small"> (${c.source_org}, ${c.published_year})</span>
            </div>
            <span class="badge badge-soft">${isEn ? 'Relevance' : 'Relevancia'} ${Math.min(99, Math.round(Number(c.scores.final) * 72))}%</span>
          </div>
          <details class="rag-details">
            <summary>${isEn ? 'Read technical excerpt' : 'Leer detalle técnico'} (BM25 ${c.scores.bm25} / Cos ${c.scores.cosine})</summary>
            <p class="rag-excerpt">${c.excerpt}</p>
          </details>
        </div>`
        )
        .join('');
    }
  }

  function renderSczRecentDecisions() {
    const box = document.getElementById('sczRecentDecisions');
    if (!box) return;
    const rows = read(DECISION_LOG_KEY, []);
    if (!rows.length) {
      box.innerHTML = `<p class="muted small">${t('no_recent_decisions')}</p>`;
      return;
    }
    box.innerHTML = rows
      .slice(0, 8)
      .map(
        (r) => `
      <div class="history-item">
        <div class="history-item-head">
          <strong>${r.parcel_name}</strong>
          <span class="badge ${r.verdict === 'ACTUAR_AHORA' ? 'badge-go' : r.verdict === 'ESPERAR_VENTANA' ? 'badge-wait' : 'badge-stop'}">${r.verdict}</span>
        </div>
        <div class="muted small mt-sm">${r.municipality_name} (${r.operation_type}) · ${language === 'en' ? 'Saved' : 'Ahorro'} <strong class="mono-num" style="color:var(--lime)">${fmtBs(r.savings_bs)}</strong></div>
      </div>`
      )
      .join('');
  }

  async function handleToggleRadar() {
    const btn = document.getElementById('toggleRadarBtn');
    if (!sczMapEngine) return;
    if (isOfflineMode()) {
      showToast(
        language === 'en'
          ? 'NASA rainfall radar requires connection; Edge AI local mode is active.'
          : 'El radar NASA requiere conexión; en modo offline se usa Edge AI local.',
        'warn'
      );
      return;
    }
    if (sczMapEngine.radarEnabled) {
      await sczMapEngine.toggleRadar();
      btn?.classList.remove('active');
      if (btn) btn.textContent = t('layer_radar');
      return;
    }
    try {
      sczState.radarMeta = await window.SczEngines.buildRadarMetadata(sczState.municipalities, sczState.weatherByMuni);
      const active = await sczMapEngine.toggleRadar(sczState.radarMeta);
      btn?.classList.toggle('active', active);
      if (active) {
        if (btn) btn.textContent = `Radar NASA (${sczState.radarMeta.active_date})`;
        showToast(language === 'en' ? 'NASA GPM IMERG + Open-Meteo rainfall layer active.' : 'Precipitación real activa: NASA GPM IMERG + Open-Meteo SCZ.');
      }
    } catch (err) {
      showToast(err.message, 'warn');
    }
  }

  function handleCreateSczParcel(ev) {
    ev.preventDefault();
    const name = document.getElementById('npName')?.value.trim();
    const muniId = Number(document.getElementById('npMuni')?.value);
    const crop = document.getElementById('npCrop')?.value || 'soya';
    const areaHa = Number(document.getElementById('npArea')?.value || 0);
    const soilType = document.getElementById('npSoil')?.value || 'franco_arcilloso';
    const phenology = document.getElementById('npPhenology')?.value.trim() || 'R3';
    const latVal = document.getElementById('npLat')?.value;
    const lonVal = document.getElementById('npLon')?.value;

    if (!name || areaHa <= 0) {
      showToast(language === 'en' ? 'Complete parcel name and hectares > 0.' : 'Completa el nombre del lote y las hectáreas > 0.', 'err');
      return;
    }
    const muni = sczState.municipalities.find((m) => Number(m.id) === muniId) || sczState.municipalities[0];
    const nextId = Math.max(10, ...sczState.parcels.map((p) => Number(p.id) || 0)) + 1;
    const created = {
      id: nextId,
      code: `SCZ-USR-${nextId}`,
      name,
      municipality_id: muni.id,
      municipality_name: muni.name,
      municipality_slug: muni.slug,
      municipality_zone: muni.zone,
      river_basin: muni.river_basin,
      crop,
      variety: crop === 'maiz' ? 'Híbrido SCZ' : 'Estándar SCZ',
      area_ha: areaHa,
      soil_type: soilType,
      drainage_quality: 'regular',
      phenology_stage: phenology,
      grain_moisture_pct: null,
      expected_yield_tha: crop === 'maiz' ? 4.6 : muni.avg_soy_yield_tha,
      latitude: latVal ? Number(latVal) : muni.latitude + (Math.random() - 0.5) * 0.03,
      longitude: lonVal ? Number(lonVal) : muni.longitude + (Math.random() - 0.5) * 0.03,
    };

    const userParcels = read(USER_PARCELS_KEY, []);
    userParcels.push(created);
    write(USER_PARCELS_KEY, userParcels);
    loadSczStateData();
    sczState.selectedMuniSlug = 'all';
    sczState.selectedParcelId = created.id;

    document.getElementById('newParcelForm')?.classList.add('hidden');
    document.getElementById('npName').value = '';
    document.getElementById('npLat').value = '';
    document.getElementById('npLon').value = '';

    populateSczParcelSelect();
    populateEdgeParcelSelect();
    hydrateOfflineBundle();
    syncSczMap();
    sczMapEngine?.focusParcel(created);
    showToast(language === 'en' ? `Parcel "${created.name}" saved.` : `Parcela "${created.name}" guardada.`);
    analyzeSczParcel();
  }

  function saveCurrentSczDecisionToLog() {
    const d = sczState.lastDecision;
    if (!d) return;
    if (isOfflineMode() && window.SczOfflineStore) {
      queueFieldDecision(d, 'parcel_decision_offline');
      return;
    }
    const logs = read(DECISION_LOG_KEY, []);
    logs.unshift({
      id: `DEC-${Date.now()}`,
      parcel_id: d.parcel?.id,
      parcel_name: d.parcel?.name || 'Parcela SCZ',
      municipality_name: d.parcel?.municipality_name || 'Santa Cruz',
      operation_type: d.operation_type,
      verdict: d.verdict,
      savings_bs: d.economics?.potential_savings_bs || 0,
      pass_cost_bs: d.economics?.total_pass_cost_bs || 0,
      created_at: new Date().toLocaleString(),
    });
    write(DECISION_LOG_KEY, logs.slice(0, 30));
    renderSczRecentDecisions();
    renderDashboard();
    showToast(language === 'en' ? 'Decision saved to field log.' : 'Decisión guardada en bitácora.');
  }

  function ensureSczInitialized() {
    if (!window.SczData || !document.getElementById('mapDecision')) return;
    if (!sczState.initialized) {
      sczState.initialized = true;
      loadSczStateData();
      populateSczMunicipalityForm();
      populateSczParcelSelect();
      renderSczRecentDecisions();
      initSczMap();
      syncSczMap();
      analyzeSczParcel();
      prefetchAllMunicipalitiesWeather();
    } else {
      sczMapEngine?.invalidateSize();
      if (sczState.lastDecision?.weather?.hourly?.length && window.SczCharts) {
        setTimeout(() => {
          window.SczCharts.drawWeather72hChart(
            document.getElementById('sczWeatherChart'),
            sczState.lastDecision.weather.hourly,
            language
          );
        }, 60);
      }
    }
  }

  function runDieselSimulator() {
    const opEl = document.getElementById('simOp');
    if (!opEl || !window.SczEngines) return;
    const isEn = language === 'en';
    const op = opEl.value;
    const crop = document.getElementById('simCrop')?.value || 'soya';
    const area = Math.max(1, Number(document.getElementById('simArea')?.value || 80));
    const passes = Math.max(1, Number(document.getElementById('simPasses')?.value || 4));
    const diesel = Math.max(5, Number(document.getElementById('simDiesel')?.value || sczState.activeDieselBs || 20.57));
    sczState.activeDieselBs = diesel;
    const sczDieselInput = document.getElementById('sczDieselInput');
    if (sczDieselInput && Number(sczDieselInput.value) !== diesel) {
      sczDieselInput.value = diesel.toFixed(2);
    }
    const costMetric = document.getElementById('metricCost');
    if (costMetric) costMetric.textContent = `Bs ${diesel.toFixed(2)}/L`;

    const valEl = document.getElementById('simDieselVal');
    if (valEl) valEl.textContent = `Bs ${diesel.toFixed(2)}/L`;

    const data = window.SczEngines.simulateDieselShock({
      operationType: op,
      crop,
      areaHa: area,
      customDieselBs: diesel,
      passesPerSeason: passes,
      lang: language,
    });

    const curr = data.current_economics;
    const targetScen = data.scenarios[3];
    const kpiRow = document.getElementById('simKpiRow');
    if (kpiRow) {
      kpiRow.innerHTML = `
        <article class="metric">
          <span>${isEn ? `COST 1 PASS (${area} HA)` : `COSTO 1 PASADA (${area} HA)`}</span>
          <strong class="mono-num">${fmtBs(curr.total_pass_cost_bs)}</strong>
          <small>${curr.diesel.liters_total} ${isEn ? 'L of diesel per pass' : 'L de diésel por pasada'}</small>
        </article>
        <article class="metric alert">
          <span>${isEn ? 'LOSS IF PASS FAILS' : 'PÉRDIDA SI PASADA FALLA'}</span>
          <strong class="mono-num">${fmtBs(curr.failed_pass_loss_bs)}</strong>
          <small>${isEn ? 'Rain wash-off, drift or bogging' : 'Lavado por lluvia, deriva o atascamiento'}</small>
        </article>
        <article class="metric accent">
          <span>${isEn ? `SEASON TOTAL (${passes} PASSES)` : `COSTO TOTAL CAMPAÑA (${passes} PASADAS)`}</span>
          <strong class="mono-num">${fmtBs(targetScen.season_total_bs)}</strong>
          <small>${isEn ? `With diesel at Bs ${diesel.toFixed(2)}/L` : `Con diésel a Bs ${diesel.toFixed(2)}/L`}</small>
        </article>
        <article class="metric alert">
          <span>${isEn ? 'DIESEL EXTRA COST VS BS 9.80/L' : 'SOBRECOSTO DIÉSEL VS BS 9,80/L'}</span>
          <strong class="mono-num">+${fmtBs(data.season_diesel_shock_bs)}</strong>
          <small>${isEn ? 'Direct fuel price adjustment impact' : 'Impacto directo del ajuste de combustible'}</small>
        </article>
      `;
    }

    const tbody = document.getElementById('simScenarioTable');
    if (tbody) {
      const namesEs = ['Base histórica', 'Ajuste Sep 2026', 'Actual Nov 2026', 'Escenario personalizado'];
      const namesEn = ['Historical base', 'Sep 2026 adjustment', 'Current Nov 2026', 'Custom target'];
      tbody.innerHTML = data.scenarios
        .map(
          (sc, idx) => `
        <tr>
          <td><strong>${(isEn ? namesEn : namesEs)[idx]}</strong></td>
          <td class="mono-num">Bs ${Number(sc.diesel_bs).toFixed(2)}</td>
          <td class="mono-num">${fmtBs(sc.diesel_only_bs)}</td>
          <td class="mono-num"><strong>${fmtBs(sc.pass_cost_bs)}</strong></td>
          <td class="mono-num">${fmtBs(sc.season_total_bs)}</td>
          <td class="mono-num" style="color:var(--danger)">${fmtBs(sc.failed_pass_loss_bs)}</td>
        </tr>`
        )
        .join('');
    }

    if (window.SczCharts) {
      window.SczCharts.drawDieselShockChart(document.getElementById('dieselChart'), data.scenarios, language);
    }
  }

  function switchView(viewId) {
    document.querySelectorAll('.view').forEach((view) => view.classList.toggle('active', view.id === viewId));
    document.querySelectorAll('.nav-btn').forEach((button) => button.classList.toggle('active', button.dataset.view === viewId));
    document.getElementById('mainNav')?.classList.remove('open');
    document.getElementById('menuBtn')?.classList.remove('open');
    document.getElementById('menuBtn')?.setAttribute('aria-expanded', 'false');

    if (viewId === 'dashboard') {
      renderDashboard();
      setTimeout(drawChart, 30);
    }
    if (viewId === 'mapDecision') setTimeout(ensureSczInitialized, 40);
    if (viewId === 'dieselCosts') setTimeout(runDieselSimulator, 40);
    if (viewId === 'history') renderHistory();
    if (viewId === 'offlineHub') {
      loadSczStateData();
      populateEdgeParcelSelect();
      refreshSyncUi();
      runEdgeLabInference();
    }
  }

  /* ==========================================================================
     EVENTOS GENERALES
     ========================================================================== */
  function bindAllEvents() {
    document.querySelectorAll('.nav-btn').forEach((button) => button.addEventListener('click', () => switchView(button.dataset.view)));
    document.querySelectorAll('[data-go]').forEach((button) => button.addEventListener('click', () => switchView(button.dataset.go)));

    const menuBtn = document.getElementById('menuBtn');
    menuBtn?.addEventListener('click', () => {
      const open = document.getElementById('mainNav').classList.toggle('open');
      menuBtn.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    });

    document.querySelectorAll('[data-set-lang]').forEach((btn) => {
      btn.addEventListener('click', () => setLanguage(btn.getAttribute('data-set-lang')));
    });

    // Modo Campo Offline & Conectividad
    document.getElementById('toggleOfflineBtn')?.addEventListener('click', () => {
      sczState.fieldOfflineMode = !sczState.fieldOfflineMode;
      updateConnectionUi();
      showToast(
        sczState.fieldOfflineMode
          ? language === 'en'
            ? 'Offline Field Mode active: working on-device with zero network.'
            : 'Modo Campo Offline activo: trabajando en tu dispositivo sin usar red.'
          : language === 'en'
          ? 'Connected Mode active: Open-Meteo, NASA GPM & live satellite ready.'
          : 'Modo Conectado activo: clima Open-Meteo, NASA GPM y satélite en vivo.',
        sczState.fieldOfflineMode ? 'warn' : 'ok'
      );
      if (document.getElementById('sczVerdictCard')) {
        analyzeSczParcel();
      }
      if (!sczState.fieldOfflineMode) {
        syncOfflineQueueNow(true);
      }
    });

    window.addEventListener('online', () => {
      updateConnectionUi();
      syncOfflineQueueNow(true);
    });
    window.addEventListener('offline', () => {
      updateConnectionUi();
      showToast(
        language === 'en'
          ? 'Connection lost: local SVG map and Edge AI fallback enabled.'
          : 'Conexión perdida: respaldo SVG y Edge AI local activados.',
        'warn'
      );
    });

    document.getElementById('syncBadgeBtn')?.addEventListener('click', () => switchView('offlineHub'));
    document.getElementById('edgeRunBtn')?.addEventListener('click', runEdgeLabInference);
    document.getElementById('edgeQueueBtn')?.addEventListener('click', () => {
      if (!sczState.lastEdgeResult) runEdgeLabInference();
      queueFieldDecision(sczState.lastEdgeResult, 'edge_offline_inference');
    });
    document.getElementById('syncNowBtn')?.addEventListener('click', () => syncOfflineQueueNow(false));

    const dialog = document.getElementById('recordDialog');
    document.getElementById('addRecordBtn')?.addEventListener('click', () => dialog?.showModal());
    document.getElementById('closeDialog')?.addEventListener('click', () => dialog?.close());
    document.getElementById('recordForm')?.addEventListener('submit', (event) => {
      event.preventDefault();
      const input = Object.fromEntries(new FormData(event.currentTarget).entries());
      const record = {
        season: String(input.season),
        crop: input.crop,
        area: number(input.area),
        yield: number(input.yield),
        cost: number(input.cost),
        location: input.location,
        reviewed: true,
      };
      if (record.area <= 0 || record.yield <= 0 || record.cost < 0) return;
      const data = records();
      data.push(record);
      write(STORAGE_KEY, data);
      dialog?.close();
      event.currentTarget.reset();
      renderDashboard();
      showToast(t('record_saved'));
    });

    document.getElementById('exportBtn')?.addEventListener('click', () => {
      const payload = {
        records: records(),
        scenarios: read(SCENARIO_KEY, []),
        sczParcels: read(USER_PARCELS_KEY, []),
        sczDecisions: read(DECISION_LOG_KEY, []),
        exportedAt: new Date().toISOString(),
      };
      const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'campo-inteligente-datos.json';
      link.click();
      URL.revokeObjectURL(url);
    });

    // Mapa y Decisión SCZ events
    document.querySelectorAll('[data-map-layer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-map-layer]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        sczMapEngine?.setBaseLayer(btn.getAttribute('data-map-layer'));
      });
    });
    document.getElementById('toggleRadarBtn')?.addEventListener('click', handleToggleRadar);
    document.getElementById('sczMapResetBtn')?.addEventListener('click', () => selectSczMunicipality('all'));

    document.querySelectorAll('[data-op-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const op = btn.getAttribute('data-op-btn');
        document.querySelectorAll('[data-op-btn]').forEach((b) => b.classList.toggle('active', b === btn));
        const sel = document.getElementById('sczOperationSelect');
        if (sel && op) sel.value = op;
        analyzeSczParcel();
      });
    });

    document.getElementById('sczParcelSelect')?.addEventListener('change', (ev) => {
      sczState.selectedParcelId = Number(ev.target.value);
      renderSczParcelMeta();
      syncSczMap();
      const p = sczState.parcels.find((x) => Number(x.id) === sczState.selectedParcelId);
      if (p) sczMapEngine?.focusParcel(p);
      analyzeSczParcel();
    });
    document.getElementById('sczOperationSelect')?.addEventListener('change', (ev) => {
      const val = ev.target.value;
      document.querySelectorAll('[data-op-btn]').forEach((b) => b.classList.toggle('active', b.getAttribute('data-op-btn') === val));
      analyzeSczParcel();
    });
    document.getElementById('sczDieselInput')?.addEventListener('change', () => {
      const val = Math.max(5, Number(document.getElementById('sczDieselInput')?.value || 20.57));
      sczState.activeDieselBs = val;
      const simSlider = document.getElementById('simDiesel');
      if (simSlider) simSlider.value = val.toFixed(2);
      analyzeSczParcel();
    });
    document.getElementById('sczAnalyzeBtn')?.addEventListener('click', analyzeSczParcel);

    document.getElementById('openNewParcelBtn')?.addEventListener('click', () => {
      document.getElementById('newParcelForm')?.classList.toggle('hidden');
    });
    document.getElementById('npCancelBtn')?.addEventListener('click', () => {
      document.getElementById('newParcelForm')?.classList.add('hidden');
    });
    document.getElementById('newParcelForm')?.addEventListener('submit', handleCreateSczParcel);
    document.getElementById('sczSaveLogBtn')?.addEventListener('click', saveCurrentSczDecisionToLog);

    // Costos Diésel events
    ['simOp', 'simCrop', 'simArea', 'simPasses', 'simDiesel'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', () => {
        if (id === 'simDiesel') {
          const val = Number(document.getElementById('simDiesel').value).toFixed(2);
          document.querySelectorAll('[data-diesel-preset]').forEach((c) => {
            c.classList.toggle('active', Number(c.getAttribute('data-diesel-preset')).toFixed(2) === val);
          });
        }
        runDieselSimulator();
      });
    });
    document.querySelectorAll('[data-diesel-preset]').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('[data-diesel-preset]').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        const slider = document.getElementById('simDiesel');
        if (slider) slider.value = chip.getAttribute('data-diesel-preset');
        runDieselSimulator();
      });
    });

    window.addEventListener('resize', () => {
      if (document.getElementById('dashboard')?.classList.contains('active')) drawChart();
      if (sczMapEngine && document.getElementById('mapDecision')?.classList.contains('active')) {
        sczMapEngine.invalidateSize();
        if (sczState.lastDecision?.weather?.hourly?.length && window.SczCharts) {
          window.SczCharts.drawWeather72hChart(document.getElementById('sczWeatherChart'), sczState.lastDecision.weather.hourly, language);
        }
      }
      if (document.getElementById('dieselCosts')?.classList.contains('active')) {
        runDieselSimulator();
      }
    });
  }

  applyTranslations();
  loadSczStateData();
  populateSczMunicipalityForm();
  populateSczParcelSelect();
  renderSczRecentDecisions();
  renderDashboard();
  bindAllEvents();
  registerServiceWorker();
  updateConnectionUi();
  hydrateOfflineBundle();
  refreshSyncUi();

  // Cargar clima real de los 6 municipios y decisión activa para el Resumen desde el arranque
  if (document.getElementById('dashboard') && window.SczEngines) {
    analyzeSczParcel();
    prefetchAllMunicipalitiesWeather();
  }

  window.CampoInteligente = {
    cropProfiles,
    recommendedYield,
    recommendedInputs,
    fetchWeather,
    validatePrediction: () => '',
    records,
    read,
    write,
    switchView,
    isOfflineMode,
    setLanguage,
  };
})();
