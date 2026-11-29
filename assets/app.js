(() => {
  'use strict';

  const STORAGE_KEY = 'campoInteligente.records.v2';
  const SCENARIO_KEY = 'campoInteligente.scenarios.v2';
  const LANGUAGE_KEY = 'campoInteligente.language';

  const cropProfiles = {
    soybeans: { name: 'Soya', seed: 60, fertilizer: 420, labor: 360, other: 520, baseYield: 2.1, rain: 650, temperature: 26, cycle: 120 },
    maize: { name: 'Maíz', seed: 25, fertilizer: 520, labor: 390, other: 480, baseYield: 4.8, rain: 700, temperature: 24, cycle: 135 },
    wheat: { name: 'Trigo', seed: 110, fertilizer: 480, labor: 350, other: 460, baseYield: 3.2, rain: 550, temperature: 18, cycle: 125 },
    rice: { name: 'Arroz', seed: 90, fertilizer: 560, labor: 480, other: 620, baseYield: 5.5, rain: 1200, temperature: 27, cycle: 130 },
    sorghum: { name: 'Sorgo', seed: 12, fertilizer: 390, labor: 330, other: 410, baseYield: 3.0, rain: 600, temperature: 27, cycle: 115 }
  };

  const translations = {
    es: {
      brand_subtitle:'Decisiones con más certeza',nav_summary:'Resumen',nav_new:'Nueva decisión',nav_history:'Historial',export:'Exportar',campaign:'CAMPAÑA SOYA · SANTA CRUZ',hero_title:'Produzca con',hero_emphasis:'más certeza',hero_description:'Estime rendimiento, costo e insumos antes de invertir.',create_estimate:'Crear estimación',metric_area:'HECTÁREAS REGISTRADAS',metric_area_sub:'campaña actual',metric_yield:'RENDIMIENTO PROMEDIO',metric_yield_sub:'toneladas por hectárea',metric_cost:'COSTO PROMEDIO',metric_cost_sub:'por hectárea',metric_confidence:'CONFIANZA DEL MODELO',evaluating:'evaluando datos',trend:'TENDENCIA',yield_campaign:'Rendimiento por campaña',real_data:'Datos reales',last_estimate:'ÚLTIMA ESTIMACIÓN',recommended_plan:'Plan recomendado',no_estimates:'Aún no hay estimaciones.',predictive_model:'MODELO PREDICTIVO',field_decision:'Decisión para el campo',model_active:'Modelo activo',lot_data:'Datos del lote',crop:'Tipo de cultivo',crop_soy:'Soya',crop_maize:'Maíz',crop_wheat:'Trigo',crop_rice:'Arroz',crop_sorghum:'Sorgo',hectares:'Hectáreas',location:'Ubicación del lote',use_location:'Usar mi ubicación',click_map:'Toca el mapa para cambiar',calculate_scenario:'Analizar lote y calcular escenario',estimated_result:'RESULTADO ESTIMADO',complete_data:'Complete los datos para calcular',total_cost:'Costo total estimado',cost_per_ha:'Costo por hectárea',expected_production:'Producción esperada',recommended_inputs:'INSUMOS RECOMENDADOS',awaiting_analysis:'A la espera del análisis.',recommendation:'RECOMENDACIÓN',recommendation_placeholder:'El modelo analizará clima, ubicación y datos nacionales.',best_date:'MEJOR FECHA DE SIEMBRA',consult_forecast:'Consulta el pronóstico para evaluar las próximas fechas.',save_review:'Guardar para revisión agronómica',real_records:'REGISTROS REALES',campaign_history:'Historial de campañas',register_campaign:'Registrar campaña',table_campaign:'Campaña',table_crop:'Cultivo',table_area:'Área (ha)',table_yield:'Rendimiento',table_cost:'Costo real/ha',table_status:'Estado',new_record:'NUEVO REGISTRO',real_result:'Resultado real de campaña',campaign_label:'Campaña',real_yield:'Rendimiento real (t/ha)',real_cost:'Costo real (Bs/ha)',location_label:'Ubicación',save_record:'Guardar registro',seed:'Semilla',fertilizer:'Fertilizante',labor:'Mano de obra',other:'Otros costos',reviewed:'Revisado',pending:'Pendiente',analyzed:'Lote analizado',hectares_label:'hectáreas',seed_unit:'kg/ha',temperature:'temperatura',rainfall:'lluvia',loading_weather:'Consultando clima y modelo…',weather_error:'No fue posible consultar el clima',area_error:'Ingrese al menos 1 hectárea.',location_error:'Seleccione una ubicación en el mapa.',saved:'Escenario guardado para revisión',record_saved:'Registro real incorporado al modelo'
    },
    en: {
      brand_subtitle:'Decisions with more certainty',nav_summary:'Summary',nav_new:'New decision',nav_history:'History',export:'Export',campaign:'SOY CAMPAIGN · SANTA CRUZ',hero_title:'Produce with',hero_emphasis:'more certainty',hero_description:'Estimate yield, cost and inputs before investing.',create_estimate:'Create estimate',metric_area:'REGISTERED HECTARES',metric_area_sub:'current campaign',metric_yield:'AVERAGE YIELD',metric_yield_sub:'tonnes per hectare',metric_cost:'AVERAGE COST',metric_cost_sub:'per hectare',metric_confidence:'MODEL CONFIDENCE',evaluating:'evaluating data',trend:'TREND',yield_campaign:'Yield by campaign',real_data:'Real data',last_estimate:'LATEST ESTIMATE',recommended_plan:'Recommended plan',no_estimates:'There are no estimates yet.',predictive_model:'PREDICTIVE MODEL',field_decision:'Field decision',model_active:'Active model',lot_data:'Lot data',crop:'Crop type',crop_soy:'Soybean',crop_maize:'Maize',crop_wheat:'Wheat',crop_rice:'Rice',crop_sorghum:'Sorghum',hectares:'Hectares',location:'Lot location',use_location:'Use my location',click_map:'Tap the map to change',calculate_scenario:'Analyze lot and calculate scenario',estimated_result:'ESTIMATED RESULT',complete_data:'Complete the fields to calculate',total_cost:'Estimated total cost',cost_per_ha:'Cost per hectare',expected_production:'Expected production',recommended_inputs:'RECOMMENDED INPUTS',awaiting_analysis:'Waiting for analysis.',recommendation:'RECOMMENDATION',recommendation_placeholder:'The model will analyze climate, location and national data.',best_date:'BEST PLANTING DATE',consult_forecast:'Check the forecast to evaluate upcoming dates.',save_review:'Save for agronomic review',real_records:'REAL RECORDS',campaign_history:'Campaign history',register_campaign:'Register campaign',table_campaign:'Campaign',table_crop:'Crop',table_area:'Area (ha)',table_yield:'Yield',table_cost:'Real cost/ha',table_status:'Status',new_record:'NEW RECORD',real_result:'Real campaign result',campaign_label:'Campaign',real_yield:'Real yield (t/ha)',real_cost:'Real cost (Bs/ha)',location_label:'Location',save_record:'Save record',seed:'Seed',fertilizer:'Fertilizer',labor:'Labor',other:'Other costs',reviewed:'Reviewed',pending:'Pending',analyzed:'Lot analyzed',hectares_label:'hectares',seed_unit:'kg/ha',temperature:'temperature',rainfall:'rainfall',loading_weather:'Checking climate and model…',weather_error:'Unable to check the climate',area_error:'Enter at least 1 hectare.',location_error:'Select a location on the map.',saved:'Scenario saved for review',record_saved:'Real record added to the model'
    }
  };

  let language = localStorage.getItem(LANGUAGE_KEY) || 'es';
  const t = key => translations[language][key] || key;

  const read = (key, fallback) => { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch { return fallback; } };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const number = value => Number(value);
  const mean = values => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
  const currency = value => `Bs ${Math.round(value).toLocaleString(language === 'es' ? 'es-BO' : 'en-US')}`;

  const cropNames = { soybeans: () => t('crop_soy'), maize: () => t('crop_maize'), wheat: () => t('crop_wheat'), rice: () => t('crop_rice'), sorghum: () => t('crop_sorghum') };
  const seedRecords = [
    { season:'2022', crop:'soybeans', area:80, yield:2.8, cost:1180 },
    { season:'2023', crop:'soybeans', area:120, yield:3.1, cost:1250 },
    { season:'2024', crop:'soybeans', area:95, yield:3.35, cost:1320 },
    { season:'2025', crop:'soybeans', area:140, yield:3.55, cost:1380 },
    { season:'2026', crop:'soybeans', area:110, yield:3.42, cost:1365 }
  ];
  const records = () => read(STORAGE_KEY, seedRecords);

  function applyTranslations() {
    document.documentElement.lang = language;
    document.querySelectorAll('[data-i18n]').forEach(element => { element.textContent = t(element.dataset.i18n); });
    document.getElementById('languageBtn').textContent = language === 'es' ? 'EN' : 'ES';
    document.getElementById('menuBtn').setAttribute('aria-label', language === 'es' ? 'Abrir menú' : 'Open menu');
  }

  function switchView(viewId) {
    document.querySelectorAll('.view').forEach(view => view.classList.toggle('active', view.id === viewId));
    document.querySelectorAll('.nav-btn').forEach(button => button.classList.toggle('active', button.dataset.view === viewId));
    document.getElementById('mainNav').classList.remove('open');
    document.getElementById('menuBtn').classList.remove('open');
    document.getElementById('menuBtn').setAttribute('aria-expanded','false');
    if (viewId === 'dashboard') setTimeout(drawChart, 30);
  }

  function drawChart() {
    const canvas = document.getElementById('yieldChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const data = records().slice(-7);
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(320, rect.width * 2); canvas.height = 600;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const pad = 70, top = 30, width = canvas.width - pad * 2, height = 470;
    ctx.strokeStyle = '#2a3a33'; ctx.lineWidth = 2;
    for (let i = 0; i <= 4; i++) { const y = top + height * i / 4; ctx.beginPath(); ctx.moveTo(pad,y); ctx.lineTo(canvas.width-pad,y); ctx.stroke(); }
    if (!data.length) return;
    ctx.strokeStyle = '#c7df78'; ctx.lineWidth = 8; ctx.beginPath();
    data.forEach((record,i) => { const x = pad + (data.length === 1 ? width/2 : width*i/(data.length-1)); const y = top + height - number(record.yield)/5*height; i ? ctx.lineTo(x,y) : ctx.moveTo(x,y); }); ctx.stroke();
    ctx.textAlign = 'center'; ctx.font = '20px DM Sans';
    data.forEach((record,i) => { const x = pad + (data.length === 1 ? width/2 : width*i/(data.length-1)); const y = top + height - number(record.yield)/5*height; ctx.fillStyle='#c7df78';ctx.beginPath();ctx.arc(x,y,12,0,Math.PI*2);ctx.fill();ctx.fillStyle='#9aaba2';ctx.fillText(record.season,x,canvas.height-35); });
  }

  function renderHistory() {
    const tbody = document.getElementById('historyTable');
    tbody.innerHTML = records().slice().reverse().map(record => `<tr><td><strong>${record.season}</strong></td><td>${cropNames[record.crop] ? cropNames[record.crop]() : (record.crop || 'Soya')}</td><td>${record.area}</td><td>${number(record.yield).toFixed(2)} t/ha</td><td>${currency(record.cost)}</td><td><span class="status ${record.reviewed?'approved':'review'}">${record.reviewed?t('reviewed'):t('pending')}</span></td></tr>`).join('');
  }

  function renderDashboard() {
    const data = records();
    const area = data.reduce((sum,record) => sum + number(record.area),0);
    const avgYield = mean(data.map(record => number(record.yield)));
    const avgCost = mean(data.map(record => number(record.cost)));
    document.getElementById('metricArea').textContent = `${area.toLocaleString(language==='es'?'es-BO':'en-US')} ha`;
    document.getElementById('metricYield').textContent = avgYield ? avgYield.toFixed(2) : '—';
    document.getElementById('metricCost').textContent = avgCost ? currency(avgCost) : '—';
    document.getElementById('metricConfidence').textContent = data.length >= 5 ? '82%' : '58%';
    document.getElementById('metricStatus').textContent = data.length >= 5 ? (language==='es'?'nivel recomendado':'recommended level') : (language==='es'?'datos limitados':'limited data');
    renderHistory(); drawChart();
    const scenarios = read(SCENARIO_KEY, []);
    if (scenarios.length) {
      const latest = scenarios[0];
      document.getElementById('lastRecommendation').className = 'recommendation';
      document.getElementById('lastRecommendation').innerHTML = `<strong>${number(latest.yield).toFixed(2)} t/ha</strong><p>${t('analyzed')} · ${currency(latest.cost)}</p><small>${latest.status}</small>`;
    }
  }

  function showToast(message) { const toast=document.getElementById('toast');toast.textContent=message;toast.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove('show'),2800); }

  async function fetchWeather(latitude, longitude, cropKey) {
    const profile = cropProfiles[cropKey];
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.search = new URLSearchParams({latitude:String(latitude),longitude:String(longitude),daily:'temperature_2m_mean,precipitation_sum,et0_fao_evapotranspiration',timezone:'auto',forecast_days:'16'}).toString();
    const response = await fetch(url); if (!response.ok) throw new Error(t('weather_error')); const weather=await response.json();
    if (weather.error) throw new Error(weather.reason || t('weather_error'));
    const candidates=[];
    for(let i=0;i<=weather.daily.time.length-7;i++){
      const temp=mean(weather.daily.temperature_2m_mean.slice(i,i+7).filter(Number.isFinite));
      const rain=weather.daily.precipitation_sum.slice(i,i+7).filter(Number.isFinite).reduce((sum,v)=>sum+v,0)*(profile.cycle/7);
      let score=100;
      score-=Math.abs(temp-profile.temperature)*4;
      score-=Math.abs(rain-profile.rain)*0.035;
      candidates.push({date:weather.daily.time[i],temperature:temp,rainfall:rain,score:Math.max(0,Math.min(100,Math.round(score)))});
    }
    candidates.sort((a,b)=>b.score-a.score);
    return {weather,candidates,best:candidates[0],timezone:weather.timezone};
  }

  function recommendedYield(profile, area, weather) {
    const bolivia = Array.isArray(window.BoliviaCropTraining) ? window.BoliviaCropTraining.slice(-10).map(item=>number(item.h)) : [];
    const national = bolivia.length ? mean(bolivia) : profile.baseYield;
    let yieldValue = profile.baseYield;
    if (profile === cropProfiles.soybeans) yieldValue=national;
    if (weather?.best) {
      yieldValue += Math.abs(weather.best.temperature-profile.temperature)<3 ? 0.18 : -0.12;
      yieldValue += weather.best.rainfall>=profile.rain*0.7 && weather.best.rainfall<=profile.rain*1.55 ? 0.12 : -0.18;
    }
    if (area<20) yieldValue+=0.05;
    return Math.max(0.5,Number(yieldValue.toFixed(2)));
  }

  function recommendedInputs(profile) {
    return [
      {label:t('seed'),value:`${profile.seed} ${t('seed_unit')}`},
      {label:t('fertilizer'),value:`${currency(profile.fertilizer)} / ha`},
      {label:t('labor'),value:`${currency(profile.labor)} / ha`},
      {label:t('other'),value:`${currency(profile.other)} / ha`}
    ];
  }

  let latestResult = null;

  document.querySelectorAll('.nav-btn').forEach(button=>button.addEventListener('click',()=>switchView(button.dataset.view)));
  document.querySelectorAll('[data-go]').forEach(button=>button.addEventListener('click',()=>switchView(button.dataset.go)));

  const menuBtn=document.getElementById('menuBtn');
  menuBtn.addEventListener('click',()=>{const open=document.getElementById('mainNav').classList.toggle('open');menuBtn.classList.toggle('open',open);menuBtn.setAttribute('aria-expanded',String(open));});

  document.getElementById('languageBtn').addEventListener('click',()=>{language=language==='es'?'en':'es';localStorage.setItem(LANGUAGE_KEY,language);applyTranslations();renderDashboard();});

  const form=document.getElementById('predictionForm');
  const areaRange=document.getElementById('areaRange');
  areaRange.addEventListener('input',()=>document.getElementById('areaOutput').textContent=`${areaRange.value} ha`);

  let map=null,marker=null;
  function initMap(){
    if(!window.L||map)return;
    map=L.map('fieldMap',{zoomControl:true,attributionControl:true}).setView([-17.7833,-63.1821],12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(map);
    marker=L.marker([-17.7833,-63.1821],{draggable:true}).addTo(map);
    const setLocation=(lat,lng)=>{form.elements.latitude.value=lat.toFixed(6);form.elements.longitude.value=lng.toFixed(6);document.getElementById('coordinatesLabel').textContent=`${lat.toFixed(4)}, ${lng.toFixed(4)}`;};
    map.on('click',event=>{marker.setLatLng(event.latlng);setLocation(event.latlng.lat,event.latlng.lng);});
    marker.on('dragend',()=>{const position=marker.getLatLng();setLocation(position.lat,position.lng);});
  }

  document.getElementById('locateBtn').addEventListener('click',()=>{
    if(!navigator.geolocation){showToast(t('location_error'));return;}
    navigator.geolocation.getCurrentPosition(position=>{const lat=position.coords.latitude,lng=position.coords.longitude;if(map){map.setView([lat,lng],15);marker.setLatLng([lat,lng]);}form.elements.latitude.value=lat.toFixed(6);form.elements.longitude.value=lng.toFixed(6);document.getElementById('coordinatesLabel').textContent=`${lat.toFixed(4)}, ${lng.toFixed(4)}`;},()=>showToast(t('location_error')),{enableHighAccuracy:true,timeout:10000});
  });

  form.addEventListener('submit',async event=>{
    event.preventDefault();
    const input=Object.fromEntries(new FormData(form).entries());
    const area=number(input.area);
    if(area<1){document.getElementById('formError').textContent=t('area_error');return;}
    const lat=number(input.latitude),lng=number(input.longitude); if(!Number.isFinite(lat)||!Number.isFinite(lng)){document.getElementById('formError').textContent=t('location_error');return;}
    document.getElementById('formError').textContent='';document.getElementById('weatherResult').innerHTML=`<p>${t('loading_weather')}</p>`;
    document.getElementById('calculateBtn').disabled=true;
    let weather=null;
    try{weather=await fetchWeather(lat,lng,input.crop);}catch(error){document.getElementById('weatherResult').innerHTML=`<p>${error.message}</p>`;}
    const profile=cropProfiles[input.crop];
    const yieldValue=recommendedYield(profile,area,weather);
    const costPerHa=profile.seed*14+profile.fertilizer+profile.labor+profile.other;
    const totalCost=costPerHa*area;
    const production=yieldValue*area;
    const confidence=weather?84:68;
    latestResult={area,crop:input.crop,latitude:lat,longitude:lng,yield:yieldValue,cost:totalCost,costPerHa,temperature:weather?.best?.temperature,rainfall:weather?.best?.rainfall,status:t('pending')};
    document.getElementById('predictedYield').textContent=yieldValue.toFixed(2);
    document.getElementById('yieldRange').textContent=`${Math.max(0,yieldValue*.88).toFixed(2)} – ${(yieldValue*1.12).toFixed(2)} t/ha · ${confidence}%`;
    document.getElementById('totalCost').textContent=currency(totalCost);
    document.getElementById('costPerHa').textContent=currency(costPerHa);
    document.getElementById('expectedProduction').textContent=`${production.toFixed(1)} toneladas`;
    document.getElementById('inputsList').innerHTML=recommendedInputs(profile).map(item=>`<div class="input-row"><span>${item.label}</span><strong>${item.value}</strong></div>`).join('');

    if(weather?.best){
      document.getElementById('weatherResult').innerHTML=`<strong>${weather.best.date}</strong><p>${weather.best.score}% · ${weather.best.temperature.toFixed(1)} °C · ${Math.round(weather.best.rainfall)} mm</p>`;
      document.getElementById('recommendationText').textContent=`${weather.best.rainfall<profile.rain*.7?(language==='es'?'Considere riego o siembra ajustada a la lluvia proyectada.':'Consider irrigation or adjusted planting for projected rainfall.'):language==='es'?'Las condiciones proyectadas están dentro de un rango útil para el cultivo.':'Projected conditions are within a useful range for this crop.'} ${language==='es'?'Confirme el plan con un asesor agronómico.':'Confirm the plan with an agronomist.'}`;
      document.getElementById('weatherSource').textContent=`Fuente: Open-Meteo · ${weather.timezone}`;
    }
    document.getElementById('saveScenario').disabled=false;
    document.getElementById('calculateBtn').disabled=false;
  });

  document.getElementById('saveScenario').addEventListener('click',()=>{if(!latestResult)return;const scenarios=read(SCENARIO_KEY,[]);scenarios.unshift({...latestResult,createdAt:new Date().toISOString()});write(SCENARIO_KEY,scenarios.slice(0,30));renderDashboard();showToast(t('saved'));});

  const dialog=document.getElementById('recordDialog');
  document.getElementById('addRecordBtn').addEventListener('click',()=>dialog.showModal());
  document.getElementById('closeDialog').addEventListener('click',()=>dialog.close());
  document.getElementById('recordForm').addEventListener('submit',event=>{event.preventDefault();const input=Object.fromEntries(new FormData(event.currentTarget).entries());const record={season:String(input.season),crop:input.crop,area:number(input.area),yield:number(input.yield),cost:number(input.cost),location:input.location,reviewed:true};if(record.area<=0||record.yield<=0||record.cost<0)return;const data=records();data.push(record);write(STORAGE_KEY,data);dialog.close();event.currentTarget.reset();renderDashboard();showToast(t('record_saved'));});

  document.getElementById('exportBtn').addEventListener('click',()=>{const payload={records:records(),scenarios:read(SCENARIO_KEY,[]),exportedAt:new Date().toISOString()};const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='campo-inteligente-datos.json';link.click();URL.revokeObjectURL(url);});

  window.addEventListener('resize',()=>{if(document.getElementById('dashboard').classList.contains('active'))drawChart();if(map)setTimeout(()=>map.invalidateSize(),100);});

  applyTranslations();renderDashboard();initMap();
  window.CampoInteligente={cropProfiles,recommendedYield,recommendedInputs,fetchWeather,validatePrediction:()=>'',records,read,write};
})();
