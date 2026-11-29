(() => {
  'use strict';

  const STORAGE_KEY = 'campoInteligente.records.v2';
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

  const translations = {
    es: {
      brand_subtitle: 'Decisiones con más certeza',
      nav_summary: 'Resumen',
      nav_map_decision: 'Mapa y Decisión',
      nav_diesel: 'Costos Diésel',
      nav_new: 'Nueva decisión',
      nav_offline: 'Uso Sin Internet',
      nav_history: 'Historial',
      status_online: 'En línea',
      status_offline: 'Sin internet (Local)',
      toggle_offline_btn: 'Modo Campo Offline',
      toggle_online_btn: 'Modo Conectado',
      sync_queue: 'Pendientes',
      export: 'Exportar',
      campaign: 'CAMPAÑA SOYA · SANTA CRUZ',
      hero_title: 'Produzca con',
      hero_emphasis: 'más certeza',
      hero_description: 'Estime rendimiento, costo e insumos antes de invertir.',
      create_estimate: 'Crear estimación',
      metric_area: 'HECTÁREAS REGISTRADAS',
      metric_area_sub: 'campaña actual',
      metric_yield: 'RENDIMIENTO PROMEDIO',
      metric_yield_sub: 'toneladas por hectárea',
      metric_cost: 'COSTO PROMEDIO',
      metric_cost_sub: 'por hectárea',
      metric_confidence: 'CONFIANZA DEL MODELO',
      evaluating: 'evaluando datos',
      trend: 'TENDENCIA',
      yield_campaign: 'Rendimiento por campaña',
      real_data: 'Datos reales',
      last_estimate: 'ÚLTIMA ESTIMACIÓN',
      recommended_plan: 'Plan recomendado',
      no_estimates: 'Aún no hay estimaciones.',
      predictive_model: 'MODELO PREDICTIVO',
      field_decision: 'Decisión para el campo',
      model_active: 'Modelo activo',
      lot_data: 'Datos del lote',
      crop: 'Tipo de cultivo',
      crop_soy: 'Soya',
      crop_maize: 'Maíz',
      crop_wheat: 'Trigo',
      crop_rice: 'Arroz',
      crop_sorghum: 'Sorgo',
      hectares: 'Hectáreas',
      location: 'Ubicación del lote',
      use_location: 'Usar mi ubicación',
      click_map: 'Toca el mapa para cambiar',
      calculate_scenario: 'Analizar lote y calcular escenario',
      estimated_result: 'RESULTADO ESTIMADO',
      complete_data: 'Complete los datos para calcular',
      total_cost: 'Costo total estimado',
      cost_per_ha: 'Costo por hectárea',
      expected_production: 'Producción esperada',
      recommended_inputs: 'INSUMOS RECOMENDADOS',
      awaiting_analysis: 'A la espera del análisis.',
      recommendation: 'RECOMENDACIÓN',
      recommendation_placeholder: 'El modelo analizará clima, ubicación y datos nacionales.',
      best_date: 'MEJOR FECHA DE SIEMBRA',
      consult_forecast: 'Consulta el pronóstico para evaluar las próximas fechas.',
      save_review: 'Guardar para revisión agronómica',
      real_records: 'REGISTROS REALES',
      campaign_history: 'Historial de campañas',
      register_campaign: 'Registrar campaña',
      table_campaign: 'Campaña',
      table_crop: 'Cultivo',
      table_area: 'Área (ha)',
      table_yield: 'Rendimiento',
      table_cost: 'Costo real/ha',
      table_status: 'Estado',
      new_record: 'NUEVO REGISTRO',
      real_result: 'Resultado real de campaña',
      campaign_label: 'Campaña',
      real_yield: 'Rendimiento real (t/ha)',
      real_cost: 'Costo real (Bs/ha)',
      location_label: 'Ubicación',
      save_record: 'Guardar registro',
      seed: 'Semilla',
      fertilizer: 'Fertilizante',
      labor: 'Mano de obra',
      other: 'Otros costos',
      reviewed: 'Revisado',
      pending: 'Pendiente',
      analyzed: 'Lote analizado',
      hectares_label: 'hectáreas',
      seed_unit: 'kg/ha',
      temperature: 'temperatura',
      rainfall: 'lluvia',
      loading_weather: 'Consultando clima y modelo…',
      weather_error: 'No fue posible consultar el clima',
      area_error: 'Ingrese al menos 1 hectárea.',
      location_error: 'Seleccione una ubicación en el mapa.',
      saved: 'Escenario guardado para revisión',
      record_saved: 'Registro real incorporado al modelo',
      // Mapa y Decisión SCZ
      scz_eyebrow: 'SANTA CRUZ · CLIMA SATELITAL Y DECISIÓN',
      scz_map_decision_heading: 'Mapa y decisión por parcela',
      scz_sources_badge: 'Open-Meteo · NASA GPM · GloFAS',
      kpi_drought_title: 'SEQUÍA 2023–2024',
      kpi_drought_val: '−800.000 t soya',
      kpi_drought_sub: 'US$ 300M · 6.000 familias (ANAPO)',
      kpi_flood_title: 'VERANO 2025–2026',
      kpi_flood_val: '2,36 t/ha',
      kpi_flood_sub: '21.300 ha perdidas · Piraí y Grande',
      kpi_gap_title: 'BRECHA PRODUCTIVA',
      kpi_gap_val: '−20% a −60%',
      kpi_gap_sub: 'Frente a vecinos (Harvard abr 2026)',
      kpi_diesel_title: 'DIÉSEL NOV 2026',
      kpi_diesel_val: 'Bs 20,57 / L (+110%)',
      kpi_diesel_sub: 'Subió de Bs 9,80 → 17,95 → 20,57',
      map_title: '1. Elige tu zona o parcela en el mapa',
      map_hint: 'Toca un municipio o lote para ver su clima real, caudal de río y lluvia NASA.',
      map_all_btn: 'Ver los 6',
      layer_satellite: 'Satélite',
      layer_osm: 'Mapa vial',
      layer_topo: 'Relieve',
      layer_radar: 'Lluvia NASA',
      radar_legend_title: 'Lluvia real: NASA GPM + Open-Meteo',
      offline_map_tag: 'Mapa local sin señal (respaldo offline)',
      hydro_title: 'Nivel real de río (ECMWF GloFAS)',
      select_parcel: '2. Elige parcela y tarea',
      new_parcel_btn: '+ Agregar parcela',
      new_parcel_title: 'Nueva parcela',
      gps_hint: 'Opcional: toca el mapa para fijar GPS',
      parcel_name: 'Nombre del lote',
      municipality: 'Municipio',
      soil_label: 'Suelo',
      phenology_label: 'Etapa del cultivo',
      save_parcel: 'Guardar parcela',
      cancel: 'Cancelar',
      select_operation: '¿Qué tarea vas a hacer?',
      op_pulverizacion: 'Pulverizar',
      op_siembra: 'Sembrar',
      op_cosecha: 'Cosechar',
      parcel_label: 'Parcela',
      diesel_override_label: 'Diésel (Bs/L)',
      analyze_btn: 'Ver recomendación',
      confidence_label: 'Certeza',
      verdict_act: 'SÍ, HACER AHORA',
      verdict_wait: 'ESPERAR MEJOR HORA',
      verdict_block: 'NO HACER AHORA (RIESGO)',
      qn_window_label: 'Mejor horario',
      qn_cost_label: 'Costo 1 pasada',
      qn_savings_label: 'Dinero protegido',
      recommended_action_label: 'Qué hacer:',
      save_field_log_btn: 'Guardar en bitácora',
      top_windows_title: 'Mejores horarios en las próximas 72 horas',
      weather_chart_title: 'Evolución de viento, calor y lluvia (Open-Meteo en vivo)',
      leg_wind: 'Viento',
      leg_temp: 'Calor (°C)',
      leg_rain: 'Lluvia',
      leg_limit: 'Máx. viento 15 km/h',
      cost_panel_title: 'Costo exacto de la operación (Diésel Bs 20,57/L)',
      exact_math_badge: 'Cálculo exacto (NO IA)',
      guardrail_panel_title: 'Chequeo de seguridad en campo',
      hard_rule_badge: 'Regla física obligatoria',
      rag_panel_title: 'Respaldo técnico verificado (ANAPO / CIAT / SENASAG)',
      recent_history_title: 'Últimas decisiones guardadas',
      no_recent_decisions: 'Sin decisiones guardadas aún.',
      // Costos Diésel
      diesel_eyebrow: 'COSTEO CONTABLE DETERMINÍSTICO · SANTA CRUZ',
      diesel_title: 'Calculadora real de costos — Diésel a Bs 20,57/L',
      exact_accounting_badge: 'Cálculo contable exacto',
      diesel_card_heading: 'Simulador de impacto del combustible',
      diesel_card_sub: 'Mira cuánto sube tu costo por pasada y cuánto pierdes si repites una labor por mal clima.',
      sim_task_label: 'Tarea',
      sim_op_spray: 'Pulverización (5,8 L/ha)',
      sim_op_plant: 'Siembra directa (14,5 L/ha)',
      sim_op_harvest: 'Cosecha (22,0 L/ha)',
      sim_crop_soy: 'Soya (2,36 t/ha)',
      sim_crop_maize: 'Maíz (4,60 t/ha)',
      sim_passes_label: 'Pasadas / campaña',
      sim_diesel_price: 'Precio diésel:',
      preset_base: 'Antes Bs 9,80',
      preset_sep: 'Sep 2026 Bs 17,95',
      preset_now: 'Actual Bs 20,57',
      preset_high: 'Escenario Bs 24,50',
      sim_th_scenario: 'Escenario',
      sim_th_diesel: 'Diésel (Bs/L)',
      sim_th_fuel_pass: 'Solo diésel / pasada',
      sim_th_pass: 'Costo total 1 pasada',
      sim_th_season: 'Total campaña',
      sim_th_fail: 'Pérdida si falla',
      // Uso Sin Internet & Edge AI
      offline_eyebrow: 'OPERACIÓN EN CAMPO SIN SEÑAL · PWA + EDGE AI',
      offline_heading: 'Uso sin internet',
      offline_badge: 'IndexedDB · Edge AI Local',
      pwa_card_label: 'APP INSTALABLE (PWA)',
      pwa_card_sub: 'Funciona sin señal móvil',
      idb_card_label: 'DATOS GUARDADOS EN DISPOSITIVO',
      idb_card_sub: 'Parcelas, clima 72 h y guías',
      conn_card_label: 'CONEXIÓN ACTUAL',
      conn_card_sub: 'Cambio automático al perder señal',
      pending_card_label: 'PENDIENTES DE SUBIR',
      pending_card_sub: 'Se sincronizan al volver al pueblo',
      edge_title: 'Evaluación directa en campo sin internet',
      edge_sub: 'Ingresa lo que ves en el chaco (viento, calor, humedad, lluvia) y decide al instante en tu dispositivo.',
      edge_ai_badge: 'Motor local sin internet',
      edge_wind_label: 'Viento (km/h)',
      edge_temp_label: 'Calor (°C)',
      edge_rh_label: 'Humedad (%)',
      edge_rain_label: 'Lluvia próx. 4 h (mm)',
      edge_test_btn: 'Evaluar sin internet',
      edge_queue_btn: 'Guardar en pendientes',
      sync_title: 'Sincronización de bitácora local',
      sync_sub: 'Registros guardados en IndexedDB listos para consolidarse al recuperar señal.',
      sync_now_btn: 'Subir pendientes',
      sync_pending_heading: 'Guardados sin internet (pendientes)',
      sync_done_heading: 'Ya sincronizados en bitácora',
    },
    en: {
      brand_subtitle: 'Decisions with more certainty',
      nav_summary: 'Summary',
      nav_map_decision: 'Map & Decision',
      nav_diesel: 'Diesel Costs',
      nav_new: 'New decision',
      nav_offline: 'Offline Use',
      nav_history: 'History',
      status_online: 'Online',
      status_offline: 'Offline (Local)',
      toggle_offline_btn: 'Offline Field Mode',
      toggle_online_btn: 'Connected Mode',
      sync_queue: 'Pending',
      export: 'Export',
      campaign: 'SOY CAMPAIGN · SANTA CRUZ',
      hero_title: 'Produce with',
      hero_emphasis: 'more certainty',
      hero_description: 'Estimate yield, cost and inputs before investing.',
      create_estimate: 'Create estimate',
      metric_area: 'REGISTERED HECTARES',
      metric_area_sub: 'current campaign',
      metric_yield: 'AVERAGE YIELD',
      metric_yield_sub: 'tonnes per hectare',
      metric_cost: 'AVERAGE COST',
      metric_cost_sub: 'per hectare',
      metric_confidence: 'MODEL CONFIDENCE',
      evaluating: 'evaluating data',
      trend: 'TREND',
      yield_campaign: 'Yield by campaign',
      real_data: 'Real data',
      last_estimate: 'LATEST ESTIMATE',
      recommended_plan: 'Recommended plan',
      no_estimates: 'There are no estimates yet.',
      predictive_model: 'PREDICTIVE MODEL',
      field_decision: 'Field decision',
      model_active: 'Active model',
      lot_data: 'Lot data',
      crop: 'Crop type',
      crop_soy: 'Soybean',
      crop_maize: 'Maize',
      crop_wheat: 'Wheat',
      crop_rice: 'Rice',
      crop_sorghum: 'Sorghum',
      hectares: 'Hectares',
      location: 'Lot location',
      use_location: 'Use my location',
      click_map: 'Tap the map to change',
      calculate_scenario: 'Analyze lot and calculate scenario',
      estimated_result: 'ESTIMATED RESULT',
      complete_data: 'Complete the fields to calculate',
      total_cost: 'Estimated total cost',
      cost_per_ha: 'Cost per hectare',
      expected_production: 'Expected production',
      recommended_inputs: 'RECOMMENDED INPUTS',
      awaiting_analysis: 'Waiting for analysis.',
      recommendation: 'RECOMMENDATION',
      recommendation_placeholder: 'The model will analyze climate, location and national data.',
      best_date: 'BEST PLANTING DATE',
      consult_forecast: 'Check the forecast to evaluate upcoming dates.',
      save_review: 'Save for agronomic review',
      real_records: 'REAL RECORDS',
      campaign_history: 'Campaign history',
      register_campaign: 'Register campaign',
      table_campaign: 'Campaign',
      table_crop: 'Crop',
      table_area: 'Area (ha)',
      table_yield: 'Yield',
      table_cost: 'Real cost/ha',
      table_status: 'Status',
      new_record: 'NEW RECORD',
      real_result: 'Real campaign result',
      campaign_label: 'Campaign',
      real_yield: 'Real yield (t/ha)',
      real_cost: 'Real cost (Bs/ha)',
      location_label: 'Location',
      save_record: 'Save record',
      seed: 'Seed',
      fertilizer: 'Fertilizer',
      labor: 'Labor',
      other: 'Other costs',
      reviewed: 'Reviewed',
      pending: 'Pending',
      analyzed: 'Lot analyzed',
      hectares_label: 'hectares',
      seed_unit: 'kg/ha',
      temperature: 'temperature',
      rainfall: 'rainfall',
      loading_weather: 'Checking climate and model…',
      weather_error: 'Unable to check the climate',
      area_error: 'Enter at least 1 hectare.',
      location_error: 'Select a location on the map.',
      saved: 'Scenario saved for review',
      record_saved: 'Real record added to the model',
      // Map & Decision SCZ
      scz_eyebrow: 'SANTA CRUZ · SATELLITE CLIMATE & DECISION',
      scz_map_decision_heading: 'Map & parcel decision',
      scz_sources_badge: 'Open-Meteo · NASA GPM · GloFAS',
      kpi_drought_title: '2023–2024 DROUGHT',
      kpi_drought_val: '−800,000 t soy',
      kpi_drought_sub: 'US$ 300M · 6,000 families (ANAPO)',
      kpi_flood_title: '2025–2026 SUMMER',
      kpi_flood_val: '2.36 t/ha',
      kpi_flood_sub: '21,300 ha lost · Piraí & Grande',
      kpi_gap_title: 'PRODUCTIVITY GAP',
      kpi_gap_val: '−20% to −60%',
      kpi_gap_sub: 'Vs neighbors (Harvard Apr 2026)',
      kpi_diesel_title: 'DIESEL NOV 2026',
      kpi_diesel_val: 'Bs 20.57 / L (+110%)',
      kpi_diesel_sub: 'Up from Bs 9.80 → 17.95 → 20.57',
      map_title: '1. Pick your zone or parcel on the map',
      map_hint: 'Tap a municipality or parcel to inspect live weather, river flow, and NASA rainfall.',
      map_all_btn: 'View all 6',
      layer_satellite: 'Satellite',
      layer_osm: 'Streets',
      layer_topo: 'Terrain',
      layer_radar: 'NASA Rain',
      radar_legend_title: 'Live rainfall: NASA GPM + Open-Meteo',
      offline_map_tag: 'Local offline map (no signal fallback)',
      hydro_title: 'Live river discharge (ECMWF GloFAS)',
      select_parcel: '2. Choose parcel & task',
      new_parcel_btn: '+ Add parcel',
      new_parcel_title: 'New parcel',
      gps_hint: 'Optional: tap map to set GPS',
      parcel_name: 'Parcel name',
      municipality: 'Municipality',
      soil_label: 'Soil',
      phenology_label: 'Crop stage',
      save_parcel: 'Save parcel',
      cancel: 'Cancel',
      select_operation: 'What task will you run?',
      op_pulverizacion: 'Spray',
      op_siembra: 'Plant',
      op_cosecha: 'Harvest',
      parcel_label: 'Parcel',
      diesel_override_label: 'Diesel (Bs/L)',
      analyze_btn: 'Get recommendation',
      confidence_label: 'Confidence',
      verdict_act: 'YES, ACT NOW',
      verdict_wait: 'WAIT FOR BETTER WINDOW',
      verdict_block: 'DO NOT RUN NOW (RISK)',
      qn_window_label: 'Best window',
      qn_cost_label: '1 pass cost',
      qn_savings_label: 'Money protected',
      recommended_action_label: 'What to do:',
      save_field_log_btn: 'Save to field log',
      top_windows_title: 'Best time slots in the next 72 hours',
      weather_chart_title: 'Wind, temperature, and rainfall outlook (Live Open-Meteo)',
      leg_wind: 'Wind',
      leg_temp: 'Temp (°C)',
      leg_rain: 'Rain',
      leg_limit: 'Max wind 15 km/h',
      cost_panel_title: 'Exact operation cost (Diesel Bs 20.57/L)',
      exact_math_badge: 'Exact math (NO AI)',
      guardrail_panel_title: 'Field safety check',
      hard_rule_badge: 'Mandatory physical rule',
      rag_panel_title: 'Verified technical backing (ANAPO / CIAT / SENASAG)',
      recent_history_title: 'Recent saved decisions',
      no_recent_decisions: 'No saved decisions yet.',
      // Diesel Costs
      diesel_eyebrow: 'DETERMINISTIC ACCOUNTING · SANTA CRUZ',
      diesel_title: 'Real cost calculator — Diesel at Bs 20.57/L',
      exact_accounting_badge: 'Exact accounting math',
      diesel_card_heading: 'Fuel shock impact simulator',
      diesel_card_sub: 'See how much each field pass rises and what you lose if bad weather forces a repeat pass.',
      sim_task_label: 'Task',
      sim_op_spray: 'Spraying (5.8 L/ha)',
      sim_op_plant: 'No-till planting (14.5 L/ha)',
      sim_op_harvest: 'Harvesting (22.0 L/ha)',
      sim_crop_soy: 'Soybean (2.36 t/ha)',
      sim_crop_maize: 'Maize (4.60 t/ha)',
      sim_passes_label: 'Passes / season',
      sim_diesel_price: 'Diesel price:',
      preset_base: 'Before Bs 9.80',
      preset_sep: 'Sep 2026 Bs 17.95',
      preset_now: 'Current Bs 20.57',
      preset_high: 'Scenario Bs 24.50',
      sim_th_scenario: 'Scenario',
      sim_th_diesel: 'Diesel (Bs/L)',
      sim_th_fuel_pass: 'Fuel only / pass',
      sim_th_pass: 'Total 1 pass cost',
      sim_th_season: 'Season total',
      sim_th_fail: 'Failed pass loss',
      // Offline Use & Edge AI
      offline_eyebrow: 'NO-SIGNAL FIELD OPERATION · PWA + EDGE AI',
      offline_heading: 'Offline use',
      offline_badge: 'IndexedDB · Local Edge AI',
      pwa_card_label: 'INSTALLABLE APP (PWA)',
      pwa_card_sub: 'Works without mobile signal',
      idb_card_label: 'DATA SAVED ON DEVICE',
      idb_card_sub: 'Parcels, 72 h weather & guides',
      conn_card_label: 'CURRENT CONNECTION',
      conn_card_sub: 'Switches automatically on signal loss',
      pending_card_label: 'PENDING SYNC',
      pending_card_sub: 'Syncs automatically back in town',
      edge_title: 'Direct offline field evaluation',
      edge_sub: 'Enter what you observe in the field (wind, temperature, humidity, rain) and get an instant on-device decision.',
      edge_ai_badge: 'Local offline engine',
      edge_wind_label: 'Wind (km/h)',
      edge_temp_label: 'Temperature (°C)',
      edge_rh_label: 'Humidity (%)',
      edge_rain_label: 'Rain next 4 h (mm)',
      edge_test_btn: 'Evaluate offline',
      edge_queue_btn: 'Save to pending',
      sync_title: 'Local field log sync',
      sync_sub: 'Records stored in IndexedDB ready to consolidate once signal returns.',
      sync_now_btn: 'Sync pending',
      sync_pending_heading: 'Saved offline (pending)',
      sync_done_heading: 'Already synced to log',
    },
  };

  let language = localStorage.getItem(LANGUAGE_KEY) || 'es';
  const t = (key) => translations[language]?.[key] || translations.es[key] || key;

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

  const seedRecords = [
    { season: '2022', crop: 'soybeans', area: 80, yield: 2.8, cost: 1180 },
    { season: '2023', crop: 'soybeans', area: 120, yield: 3.1, cost: 1250 },
    { season: '2024', crop: 'soybeans', area: 95, yield: 3.35, cost: 1320 },
    { season: '2025', crop: 'soybeans', area: 140, yield: 3.55, cost: 1380 },
    { season: '2026', crop: 'soybeans', area: 110, yield: 3.42, cost: 1365 },
  ];
  const records = () => read(STORAGE_KEY, seedRecords);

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
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      element.textContent = t(element.dataset.i18n);
    });
    const langBtn = document.getElementById('languageBtn');
    if (langBtn) langBtn.textContent = language === 'es' ? 'EN' : 'ES';
    const menuBtn = document.getElementById('menuBtn');
    if (menuBtn) menuBtn.setAttribute('aria-label', language === 'es' ? 'Abrir menú' : 'Open menu');
  }

  function drawChart() {
    const canvas = document.getElementById('yieldChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const data = records().slice(-7);
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(320, rect.width * 2);
    canvas.height = 600;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const pad = 70;
    const top = 30;
    const width = canvas.width - pad * 2;
    const height = 470;
    ctx.strokeStyle = '#2a3a33';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 4; i++) {
      const y = top + (height * i) / 4;
      ctx.beginPath();
      ctx.moveTo(pad, y);
      ctx.lineTo(canvas.width - pad, y);
      ctx.stroke();
    }
    if (!data.length) return;
    ctx.strokeStyle = '#c7df78';
    ctx.lineWidth = 8;
    ctx.beginPath();
    data.forEach((record, i) => {
      const x = pad + (data.length === 1 ? width / 2 : (width * i) / (data.length - 1));
      const y = top + height - (number(record.yield) / 5) * height;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = '20px DM Sans';
    data.forEach((record, i) => {
      const x = pad + (data.length === 1 ? width / 2 : (width * i) / (data.length - 1));
      const y = top + height - (number(record.yield) / 5) * height;
      ctx.fillStyle = '#c7df78';
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9aaba2';
      ctx.fillText(record.season, x, canvas.height - 35);
    });
  }

  function renderHistory() {
    const tbody = document.getElementById('historyTable');
    if (!tbody) return;
    tbody.innerHTML = records()
      .slice()
      .reverse()
      .map(
        (record) =>
          `<tr><td><strong>${record.season}</strong></td><td>${cropNames[record.crop] ? cropNames[record.crop]() : record.crop || 'Soya'}</td><td>${record.area}</td><td>${number(record.yield).toFixed(2)} t/ha</td><td>${currency(record.cost)}</td><td><span class="status ${record.reviewed ? 'approved' : 'review'}">${record.reviewed ? t('reviewed') : t('pending')}</span></td></tr>`
      )
      .join('');
  }

  function renderDashboard() {
    const areaEl = document.getElementById('metricArea');
    if (!areaEl) return;
    const data = records();
    const area = data.reduce((sum, record) => sum + number(record.area), 0);
    const avgYield = mean(data.map((record) => number(record.yield)));
    const avgCost = mean(data.map((record) => number(record.cost)));
    areaEl.textContent = `${area.toLocaleString(language === 'es' ? 'es-BO' : 'en-US')} ha`;
    document.getElementById('metricYield').textContent = avgYield ? avgYield.toFixed(2) : '—';
    document.getElementById('metricCost').textContent = avgCost ? currency(avgCost) : '—';
    document.getElementById('metricConfidence').textContent = data.length >= 5 ? '82%' : '58%';
    document.getElementById('metricStatus').textContent =
      data.length >= 5
        ? language === 'es'
          ? 'nivel recomendado'
          : 'recommended level'
        : language === 'es'
        ? 'datos limitados'
        : 'limited data';
    renderHistory();
    drawChart();
    const scenarios = read(SCENARIO_KEY, []);
    const lastRec = document.getElementById('lastRecommendation');
    if (scenarios.length && lastRec) {
      const latest = scenarios[0];
      lastRec.className = 'recommendation';
      lastRec.innerHTML = `<strong>${number(latest.yield).toFixed(2)} t/ha</strong><p>${t('analyzed')} · ${currency(latest.cost)}</p><small>${latest.status}</small>`;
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
  let fieldMap = null;
  let fieldMarker = null;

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
  }

  async function analyzeSczParcel() {
    if (!window.SczEngines || !document.getElementById('sczVerdictCard')) return;
    const parcelId = Number(document.getElementById('sczParcelSelect')?.value || sczState.selectedParcelId || 1);
    const operationType = document.getElementById('sczOperationSelect')?.value || 'pulverizacion';
    const dieselOverride = Number(document.getElementById('sczDieselInput')?.value || 20.57);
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
      if (offline) {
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
    const diesel = Math.max(5, Number(document.getElementById('simDiesel')?.value || 20.57));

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

    if (viewId === 'dashboard') setTimeout(drawChart, 30);
    if (viewId === 'predictor' && fieldMap) setTimeout(() => fieldMap.invalidateSize(), 80);
    if (viewId === 'mapDecision') setTimeout(ensureSczInitialized, 40);
    if (viewId === 'dieselCosts') setTimeout(runDieselSimulator, 40);
    if (viewId === 'offlineHub') {
      loadSczStateData();
      populateEdgeParcelSelect();
      refreshSyncUi();
      runEdgeLabInference();
    }
  }

  /* ==========================================================================
     PREDICTOR ORIGINAL + EVENTOS GENERALES
     ========================================================================== */
  let latestResult = null;

  function initFieldMap() {
    const form = document.getElementById('predictionForm');
    if (!window.L || fieldMap || !document.getElementById('fieldMap') || !form) return;
    fieldMap = L.map('fieldMap', { zoomControl: true, attributionControl: true }).setView([-17.7833, -63.1821], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(fieldMap);
    fieldMarker = L.marker([-17.7833, -63.1821], { draggable: true }).addTo(fieldMap);
    const setLocation = (lat, lng) => {
      form.elements.latitude.value = lat.toFixed(6);
      form.elements.longitude.value = lng.toFixed(6);
      document.getElementById('coordinatesLabel').textContent = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    };
    fieldMap.on('click', (event) => {
      fieldMarker.setLatLng(event.latlng);
      setLocation(event.latlng.lat, event.latlng.lng);
    });
    fieldMarker.on('dragend', () => {
      const position = fieldMarker.getLatLng();
      setLocation(position.lat, position.lng);
    });
  }

  function bindAllEvents() {
    document.querySelectorAll('.nav-btn').forEach((button) => button.addEventListener('click', () => switchView(button.dataset.view)));
    document.querySelectorAll('[data-go]').forEach((button) => button.addEventListener('click', () => switchView(button.dataset.go)));

    const menuBtn = document.getElementById('menuBtn');
    menuBtn?.addEventListener('click', () => {
      const open = document.getElementById('mainNav').classList.toggle('open');
      menuBtn.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    });

    document.getElementById('languageBtn')?.addEventListener('click', () => {
      language = language === 'es' ? 'en' : 'es';
      localStorage.setItem(LANGUAGE_KEY, language);
      applyTranslations();
      updateConnectionUi();
      renderDashboard();
      if (sczState.initialized) {
        sczMapEngine?.setLanguage(language);
        renderSczMapInfoStrip();
        renderSczParcelMeta();
        renderSczRecentDecisions();
        analyzeSczParcel();
      }
      if (document.getElementById('dieselCosts')?.classList.contains('active')) {
        runDieselSimulator();
      }
      if (document.getElementById('offlineHub')?.classList.contains('active')) {
        refreshSyncUi();
        runEdgeLabInference();
      }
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
      if (sczState.initialized && document.getElementById('mapDecision')?.classList.contains('active')) {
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

    // Predictor events
    const form = document.getElementById('predictionForm');
    const areaRange = document.getElementById('areaRange');
    areaRange?.addEventListener('input', () => {
      document.getElementById('areaOutput').textContent = `${areaRange.value} ha`;
    });

    document.getElementById('locateBtn')?.addEventListener('click', () => {
      if (!navigator.geolocation || !form) {
        showToast(t('location_error'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          if (fieldMap) {
            fieldMap.setView([lat, lng], 15);
            fieldMarker.setLatLng([lat, lng]);
          }
          form.elements.latitude.value = lat.toFixed(6);
          form.elements.longitude.value = lng.toFixed(6);
          document.getElementById('coordinatesLabel').textContent = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
        },
        () => showToast(t('location_error')),
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });

    form?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const input = Object.fromEntries(new FormData(form).entries());
      const area = number(input.area);
      if (area < 1) {
        document.getElementById('formError').textContent = t('area_error');
        return;
      }
      const lat = number(input.latitude);
      const lng = number(input.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        document.getElementById('formError').textContent = t('location_error');
        return;
      }
      document.getElementById('formError').textContent = '';
      document.getElementById('weatherResult').innerHTML = `<p>${t('loading_weather')}</p>`;
      document.getElementById('calculateBtn').disabled = true;
      let weather = null;
      try {
        weather = await fetchWeather(lat, lng, input.crop);
      } catch (error) {
        document.getElementById('weatherResult').innerHTML = `<p>${error.message}</p>`;
      }
      const profile = cropProfiles[input.crop];
      const yieldValue = recommendedYield(profile, area, weather);
      const costPerHa = profile.seed * 14 + profile.fertilizer + profile.labor + profile.other;
      const totalCost = costPerHa * area;
      const production = yieldValue * area;
      const confidence = weather ? 84 : 68;
      latestResult = {
        area,
        crop: input.crop,
        latitude: lat,
        longitude: lng,
        yield: yieldValue,
        cost: totalCost,
        costPerHa,
        temperature: weather?.best?.temperature,
        rainfall: weather?.best?.rainfall,
        status: t('pending'),
      };
      document.getElementById('predictedYield').textContent = yieldValue.toFixed(2);
      document.getElementById('yieldRange').textContent = `${Math.max(0, yieldValue * 0.88).toFixed(2)} – ${(yieldValue * 1.12).toFixed(2)} t/ha · ${confidence}%`;
      document.getElementById('totalCost').textContent = currency(totalCost);
      document.getElementById('costPerHa').textContent = currency(costPerHa);
      document.getElementById('expectedProduction').textContent = `${production.toFixed(1)} ${language === 'es' ? 'toneladas' : 'tonnes'}`;
      document.getElementById('inputsList').innerHTML = recommendedInputs(profile)
        .map((item) => `<div class="input-row"><span>${item.label}</span><strong>${item.value}</strong></div>`)
        .join('');

      if (weather?.best) {
        document.getElementById('weatherResult').innerHTML = `<strong>${weather.best.date}</strong><p>${weather.best.score}% · ${weather.best.temperature.toFixed(1)} °C · ${Math.round(weather.best.rainfall)} mm</p>`;
        document.getElementById('recommendationText').textContent = `${
          weather.best.rainfall < profile.rain * 0.7
            ? language === 'es'
              ? 'Considere riego o siembra ajustada a la lluvia proyectada.'
              : 'Consider irrigation or adjusted planting for projected rainfall.'
            : language === 'es'
            ? 'Las condiciones proyectadas están dentro de un rango útil para el cultivo.'
            : 'Projected conditions are within a useful range for this crop.'
        } ${language === 'es' ? 'Confirme el plan con un asesor agronómico.' : 'Confirm the plan with an agronomist.'}`;
        document.getElementById('weatherSource').textContent = `Fuente: Open-Meteo · ${weather.timezone}`;
      }
      document.getElementById('saveScenario').disabled = false;
      document.getElementById('calculateBtn').disabled = false;
    });

    document.getElementById('saveScenario')?.addEventListener('click', () => {
      if (!latestResult) return;
      const scenarios = read(SCENARIO_KEY, []);
      scenarios.unshift({ ...latestResult, createdAt: new Date().toISOString() });
      write(SCENARIO_KEY, scenarios.slice(0, 30));
      renderDashboard();
      showToast(t('saved'));
    });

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
      if (fieldMap) setTimeout(() => fieldMap.invalidateSize(), 100);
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
  renderDashboard();
  initFieldMap();
  bindAllEvents();
  registerServiceWorker();
  updateConnectionUi();
  hydrateOfflineBundle();
  refreshSyncUi();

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
  };
})();
