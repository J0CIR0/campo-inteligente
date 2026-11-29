(() => {
  'use strict';

  function setupCanvas(canvas, cssHeight) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(300, Math.round(rect.width || canvas.width || 760));
    const height = cssHeight || Math.round(canvas.height || 260);

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return { ctx, width, height };
  }

  function drawWeather72hChart(canvas, hourly = [], lang = 'es') {
    if (!canvas || !hourly.length) return;
    const { ctx, width, height } = setupCanvas(canvas, 250);

    const pad = { top: 24, right: 46, bottom: 34, left: 42 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    ctx.fillStyle = '#0f1a17';
    ctx.fillRect(0, 0, width, height);

    const n = Math.min(72, hourly.length);
    const slice = hourly.slice(0, n);
    const maxVal = Math.max(40, ...slice.map((h) => Math.max(Number(h.temp_c) || 0, Number(h.wind_kmh) || 0))) + 3;
    const maxRain = Math.max(10, ...slice.map((h) => Number(h.precip_mm) || 0));

    const xAt = (i) => pad.left + (i / Math.max(1, n - 1)) * plotW;
    const yAt = (v) => pad.top + plotH - (Math.max(0, v) / maxVal) * plotH;

    // Bandas de aptitud y bloqueo
    const stepW = plotW / Math.max(1, n);
    for (let i = 0; i < n; i++) {
      const score = Number(slice[i].suitability_score ?? 70);
      if (!slice[i].is_blocked && score >= 72) {
        ctx.fillStyle = 'rgba(199, 223, 120, 0.12)';
        ctx.fillRect(pad.left + i * stepW, pad.top, stepW + 0.6, plotH);
      } else if (slice[i].is_blocked) {
        ctx.fillStyle = 'rgba(255, 138, 122, 0.11)';
        ctx.fillRect(pad.left + i * stepW, pad.top, stepW + 0.6, plotH);
      }
    }

    // Rejilla horizontal
    ctx.strokeStyle = '#24352d';
    ctx.lineWidth = 1;
    ctx.font = '11px "DM Sans", system-ui, sans-serif';
    ctx.fillStyle = '#9aaba2';
    for (let g = 0; g <= 4; g++) {
      const val = (maxVal / 4) * g;
      const y = yAt(val);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.stroke();
      ctx.textAlign = 'right';
      ctx.fillText(`${Math.round(val)}`, pad.left - 8, y + 4);
    }

    // Barras de lluvia
    for (let i = 0; i < n; i++) {
      const rain = Number(slice[i].precip_mm) || 0;
      if (rain > 0) {
        const barH = (rain / maxRain) * (plotH * 0.58);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.fillRect(xAt(i) - Math.max(2, stepW * 0.35), pad.top + plotH - barH, Math.max(4, stepW * 0.7), barH);
      }
    }

    // Línea límite duro SENASAG viento = 15 km/h
    const yLimit15 = yAt(15);
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#ff8a7a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(pad.left, yLimit15);
    ctx.lineTo(pad.left + plotW, yLimit15);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#ff9b86';
    ctx.textAlign = 'right';
    ctx.font = 'bold 10px "DM Sans", system-ui, sans-serif';
    ctx.fillText(lang === 'en' ? '15 km/h max' : '15 km/h máx.', pad.left + plotW - 4, yLimit15 - 5);

    // Temperatura (°C)
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    slice.forEach((h, i) => {
      const x = xAt(i);
      const y = yAt(Number(h.temp_c) || 0);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Viento (km/h)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    slice.forEach((h, i) => {
      const x = xAt(i);
      const y = yAt(Number(h.wind_kmh) || 0);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Eje X cada 12 horas
    ctx.fillStyle = '#9aaba2';
    ctx.font = '11px "DM Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < n; i += 12) {
      ctx.fillText(String(slice[i].label || `+${i}h`), xAt(i), height - 10);
    }

    // Eje derecho lluvia
    ctx.fillStyle = '#7dd3fc';
    ctx.textAlign = 'left';
    ctx.fillText(`${maxRain.toFixed(0)}mm`, pad.left + plotW + 6, pad.top + 10);
    ctx.fillText('0mm', pad.left + plotW + 6, pad.top + plotH + 4);
  }

  function drawDieselShockChart(canvas, scenarios = [], lang = 'es') {
    if (!canvas || !scenarios.length) return;
    const { ctx, width, height } = setupCanvas(canvas, 275);
    const isEn = lang === 'en';
    const locale = isEn ? 'en-US' : 'es-BO';

    const pad = { top: 34, right: 20, bottom: 52, left: 78 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    ctx.fillStyle = '#0f1a17';
    ctx.fillRect(0, 0, width, height);

    const maxVal = Math.max(1000, ...scenarios.map((s) => Math.max(s.pass_cost_bs, s.failed_pass_loss_bs))) * 1.18;
    const yAt = (v) => pad.top + plotH - (v / maxVal) * plotH;

    // Grid
    ctx.strokeStyle = '#24352d';
    ctx.fillStyle = '#9aaba2';
    ctx.font = '11px "DM Sans", system-ui, sans-serif';
    for (let g = 0; g <= 4; g++) {
      const v = (maxVal / 4) * g;
      const y = yAt(v);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.stroke();
      ctx.textAlign = 'right';
      ctx.fillText(`Bs ${Math.round(v).toLocaleString(locale)}`, pad.left - 8, y + 4);
    }

    const groupW = plotW / scenarios.length;
    const barW = Math.min(44, groupW * 0.28);

    scenarios.forEach((sc, idx) => {
      const center = pad.left + groupW * (idx + 0.5);

      const hPass = (sc.pass_cost_bs / maxVal) * plotH;
      ctx.fillStyle = idx === 2 ? '#c7df78' : '#3d7860';
      ctx.fillRect(center - barW - 4, pad.top + plotH - hPass, barW, hPass);

      const hFuel = (sc.diesel_only_bs / maxVal) * plotH;
      ctx.fillStyle = idx >= 2 ? '#ff8a7a' : '#f59e0b';
      ctx.fillRect(center + 4, pad.top + plotH - hFuel, barW, hFuel);

      ctx.fillStyle = '#edf5ef';
      ctx.font = 'bold 10px "DM Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.round(sc.pass_cost_bs).toLocaleString(locale)}`, center - barW / 2 - 4, pad.top + plotH - hPass - 6);
      ctx.fillStyle = idx >= 2 ? '#ff9b86' : '#fbbf24';
      ctx.fillText(`${Math.round(sc.diesel_only_bs).toLocaleString(locale)}`, center + barW / 2 + 4, pad.top + plotH - hFuel - 6);

      ctx.fillStyle = '#edf5ef';
      ctx.font = 'bold 11px "DM Sans", system-ui, sans-serif';
      ctx.fillText(`Bs ${Number(sc.diesel_bs).toFixed(2)}/L`, center, height - 26);

      ctx.font = '10px "DM Sans", system-ui, sans-serif';
      ctx.fillStyle = '#9aaba2';
      const tagsEs = ['Base', 'Sep 2026', 'Nov 2026', 'Objetivo'];
      const tagsEn = ['Base', 'Sep 2026', 'Nov 2026', 'Target'];
      ctx.fillText((isEn ? tagsEn : tagsEs)[idx] || sc.label, center, height - 11);
    });

    // Leyenda superior
    ctx.font = 'bold 11px "DM Sans", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#c7df78';
    ctx.fillRect(pad.left, 10, 10, 10);
    ctx.fillStyle = '#edf5ef';
    ctx.fillText(isEn ? 'Total Pass Cost (Bs)' : 'Costo Total 1 Pasada (Bs)', pad.left + 15, 19);

    ctx.fillStyle = '#ff8a7a';
    ctx.fillRect(pad.left + 190, 10, 10, 10);
    ctx.fillStyle = '#edf5ef';
    ctx.fillText(isEn ? 'Diesel Component (Bs)' : 'Componente Diésel (Bs)', pad.left + 205, 19);
  }

  window.SczCharts = {
    drawWeather72hChart,
    drawDieselShockChart,
  };
})();
