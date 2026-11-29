# CampoInteligente

Hackathon Regional 2026 - Santa Cruz  
Reto 2: **Producir con más certeza**

## Descripción

CampoInteligente ayuda a productores pequeños y medianos de soya a estimar rendimiento, producción, costo total y costo por hectárea antes de ejecutar una labor. La solución combina registros reales, un modelo predictivo supervisado y una revisión humana antes de tomar decisiones.

## Funcionalidades implementadas

- **Resumen Unificado con Datos Reales (Centro de Mando)**:
  - Conecta todas las vistas en un solo panel coherente sin datos inventados: área total monitoreada real (**647 ha** en 10 parcelas de 6 municipios de Santa Cruz), rendimiento oficial de soya (**2,36 t/ha** ANAPO Verano 2025–2026 frente a **1,91 t/ha** FAOSTAT Bolivia 2024), precio real de diésel (**Bs 20,57/L**, +110%) con costo por hectárea calculado en vivo y estado operativo (En línea / Offline + guías RAG + registros pendientes).
  - Gráfico HiDPI de tendencia histórica real combinando **FAOSTAT Bolivia (2018–2024)** y **ANAPO Verano 2025–2026**, tarjeta viva de **Plan recomendado de parcela** conectada directamente a **Mapa y Decisión**, indicadores reales de contexto Santa Cruz 2023–2026 y grilla interactiva de los **6 municipios con clima en vivo** (clic directo al mapa).
- **Mapa y Decisión por Parcela (Santa Cruz)**:
  - Mapa satelital geoespacial real con Leaflet local (`assets/vendor/leaflet`) y capas intercambiables: **Satélite (Esri World Imagery)**, **Mapa vial (OpenStreetMap)**, **Relieve (OpenTopoMap)** y **Lluvia NASA (GPM IMERG 30 min + celdas Open-Meteo)**.
  - Monitoreo de los 6 municipios productivos priorizados (**Montero, Warnes, San Julián, Pailón, Cuatro Cañadas y Yapacaní**), trazas de los ríos **Piraí, Grande y Yapacaní** con caudal fluvial real (**ECMWF GloFAS**) y 10 parcelas semilla + alta de nuevas parcelas con selección GPS sobre el mapa.
  - Decisión agronómica determinística por tarea (**Pulverizar, Sembrar, Cosechar**) con diésel parametrizable (Bs 20,57/L), Top 3 ventanas óptimas de 4 horas, gráfico horario 72 h (viento, temperatura, lluvia y límite 15 km/h SENASAG), telemetría agro-meteorológica (Delta-T Stull, VPD, humedad del suelo, ET₀ FAO), guardrails físicos obligatorios + EPP SENASAG y respaldo técnico verificable (18 guías ANAPO / CIAT / SENASAG / INIAF).
- **Calculadora y Simulador de Costos Diésel (Bs 20,57/L)**:
  - Cálculo contable 100% determinístico por tarea (**Pulverización 5,8 L/ha**, **Siembra directa 14,5 L/ha**, **Cosecha 22,0 L/ha**), cultivo (**Soya 2,36 t/ha**, **Maíz 4,60 t/ha**), hectáreas, número de pasadas por campaña y control deslizante de precio de diésel con atajos históricos (**Antes Bs 9,80**, **Sep 2026 Bs 17,95**, **Actual Bs 20,57**, **Escenario Bs 24,50**).
  - Visualización de 4 KPIs (costo por pasada, pérdida si la pasada falla por mal clima, costo total de campaña y sobrecosto de combustible frente a Bs 9,80/L), gráfico comparativo en Canvas HTML5 y tabla comparativa por escenario.
- **Modo Campo Offline y Uso Sin Internet (PWA + IndexedDB + Edge AI)**:
  - Controles en la barra superior con indicador de conexión en vivo (**En línea / Sin internet**), interruptor **Modo Campo Offline / Modo Conectado** y contador de **Pendientes**.
  - Aplicación instalable como PWA (`manifest.json` + Service Worker Network-First en `sw.js`) con caché de activos locales y Leaflet empaquetado.
  - Almacenamiento real en **IndexedDB** (`assets/offline-store.js`) con parcelas, pronóstico 72 h, parámetros económicos y 18 guías RAG ANAPO/CIAT/SENASAG.
  - Evaluador directo en campo **Edge AI sin internet** (viento, calor, humedad, lluvia próx. 4 h → Delta-T Stull, guardrails físicos, aptitud logística y costo exacto), mapa SVG local de respaldo en Santa Cruz y cola de sincronización de registros pendientes hacia la bitácora.
- **Sistema bilingüe completo Español / Inglés (`ES | EN`)**:
  - Selector segmentado `ES | EN` en la barra superior con persistencia en `localStorage` y cookie, respaldado por el diccionario modular `assets/i18n.js` con paridad 100% verificada entre español e inglés.
  - Traducción instantánea de toda la interfaz estática y dinámica: vistas de CampoInteligente (Resumen, Historial), Mapa y Decisión (capas, veredictos, guardrails, EPP, costos, citas RAG), Costos Diésel (KPIs, gráfico Canvas y tabla), y Uso Sin Internet / Modo Campo Offline.
- Registro de campañas reales con variedad, área, rendimiento, lluvia y costo.
- Modelo de regresión Ridge / FAOSTAT Bolivia para estimar rendimiento a partir de área, lluvia, costo y variedad.
- Ajustes agronómicos por lluvia y temperatura.
- Intervalos de rendimiento y nivel de confianza.
- Cálculo de insumos, costo por hectárea y producción esperada.
- Escenarios guardables para revisión de un asesor agronómico.
- Persistencia local en el navegador y exportación JSON (campañas, escenarios, parcelas y decisiones de campo).
- Panel de indicadores e historial con estados de revisión.
- Interfaz adaptable para móvil y escritorio.
- Prueba automática ejecutable en el navegador.

## Ejecutar

El prototipo no requiere dependencias ni instalación:

1. Abra `index.html` directamente en el navegador.
2. Para una ejecución con servidor local:
   - VS Code: extensión **Live Server**, abrir `index.html` y seleccionar "Open with Live Server".
   - Windows: desde PowerShell, ejecutar `Start-Process http://127.0.0.1:5500` después de iniciar Live Server.

Las pruebas están disponibles en `test.html`.

## Modelo predictivo

La implementación usa regresión Ridge normalizada sobre los datos históricos. Las variables principales son área, precipitación, costo estimado y variedad. El sistema incorpora:

- Penalización por lluvias fuera del rango recomendable.
- Penalización por temperatura fuera del rango óptimo.
- Límites agronómicos para evitar resultados irreales.
- Nivel de confianza basado en cantidad de datos y ajuste histórico (`R²`).

Los datos iniciales son demostrativos y deben reemplazarse por registros reales. A mayor cantidad y calidad de datos, mejorará la predicción.

## Integración meteorológica y decisión de siembra

El formulario permite ingresar coordenadas y seleccionar el cultivo. Al usar **Consultar Open-Meteo**, la aplicación solicita un pronóstico diario de hasta 16 días con:

- Temperatura media.
- Precipitación acumulada.
- Radiación solar.
- Evapotranspiración FAO.

El sistema evalúa ventanas de 7 días dentro del horizonte disponible y las compara con perfiles ideales por cultivo. Para soya, además, calibra una referencia de rendimiento con los registros públicos procesados en `assets/crop-training.js`.

### Dataset encontrado

Se incorporó el dataset público `Aishwarya-3092/yeild-prediction` desde GitHub:

- Archivo original: `data/crop-yield-dataset.csv`.
- Contiene 3.223 registros de soya con país, año, lluvia anual, temperatura media y rendimiento.
- La versión compacta usada por el navegador está en `assets/crop-training.js`.
- URL pública: https://github.com/Aishwarya-3092/yeild-prediction

Este dataset es internacional y no contiene Bolivia. Por eso debe usarse como calibración general, no como sustituto de ensayos locales. La selección de fecha combina clima proyectado, perfiles agronómicos y datos históricos globales.

### Datos nacionales y horizonte climático

El modelo principal de soya ahora usa datos oficiales de FAOSTAT para Bolivia (rendimiento, 1995-2024). El dataset internacional queda disponible únicamente como respaldo.

Las decisiones climatológicas combinan:
- Pronóstico diario de 16 días.
- Pronóstico estacional de Open-Meteo.
- Climatología histórica de 10 años mediante Open-Meteo Archive/ERA5-IFS.
- Rendimiento histórico nacional por año.

Estas fuentes permiten comparar el clima proyectado con temporadas similares. La predicción estacional tiene mayor incertidumbre que el pronóstico de 16 días y debe revisarse semanalmente.

### Limitaciones adicionales

- Open-Meteo pronostica hasta 16 días; no garantiza la fecha óptima de la campaña completa.
- La recomendación debe validarse con lluvia acumulada real, tipo de suelo y asesor agronómico.
- El dataset público no reemplaza registros locales ni ensayos regionales.

## Rúbrica objetivo

| Criterio | Evidencia en la solución |
|---|---|
| Problema claro y relevante | Reporta costos e incertidumbre para productores de soya. |
| Uso de datos | Historial real editable y persistencia local. |
| Modelo predictivo | Regresión Ridge, intervalo y confianza. |
| Decisión aplicable | Costo, producción, alertas climáticas y plan recomendado. |
| Validación | Pruebas de cálculos, restricciones y intervalo predictivo. |
| Revisión humana | Escenarios pendientes de aprobación agronómica. |
| Usabilidad | Navegación simple, responsive y resultados visuales. |
| Exportación | Exportación completa de registros y escenarios. |
| Transparencia | Documentación de variables, límites y limitaciones. |

## Limitaciones

- Los datos demostrativos no representan un modelo agrícola certificado.
- Debe alimentar el sistema con datos locales históricos antes de uso comercial.
- Antes de ejecutar insumos, un profesional debe revisar la recomendación.
- La persistencia actual es local al navegador; producción requiere API, base de datos y autenticación.

## Registro de integración de avances

1. **Mapa y Decisión por Parcela (Santa Cruz)**: Integración del módulo geoespacial Leaflet (Satélite/OSM/Relieve/Radar NASA GPM), hidrología real ECMWF GloFAS, clima horario 72 h Open-Meteo, guardrails SENASAG/FAO Delta-T, Top 3 ventanas óptimas, respaldo técnico ANAPO/CIAT y alta de parcelas con GPS adaptado a la interfaz oscura de CampoInteligente.
2. **Costos Diésel (Calculadora y Simulador de Shock)**: Integración del simulador determinístico de costos por pasada y campaña (Bs 9,80 → Bs 17,95 → Bs 20,57 → Bs 24,50/L), KPIs de sobrecosto y pérdida por pasada fallida, gráfico comparativo Canvas y tabla de escenarios en la vista **Costos Diésel**.
3. **Modo Campo Offline y Uso Sin Internet (PWA + Edge AI + IndexedDB)**: Integración de `manifest.json`, Service Worker `sw.js`, almacenamiento offline en IndexedDB (`assets/offline-store.js`), interruptor **Modo Campo Offline**, respaldo de mapa SVG local, evaluador Edge AI sin red y cola de sincronización de pendientes en la vista **Uso Sin Internet**.
4. **Sistema Bilingüe Español / Inglés (`ES | EN`) y Pruebas Automáticas**: Integración del selector segmentado `ES | EN`, diccionario modular `assets/i18n.js` con traducción completa de todos los módulos y ampliación de pruebas automáticas en `test.html` (12 pruebas cubriendo predicción, Delta-T, guardrails SENASAG, shock de diésel, Edge AI offline y paridad ES/EN).
5. **Consolidación de navegación (eliminación de "Nueva decisión")**: Se eliminó la vista previa `Nueva decisión` (`#predictor`) para centralizar todo el flujo de toma de decisiones por parcela en **Mapa y Decisión**, conectando la tarjeta de última recomendación del **Resumen** con las decisiones guardadas y simplificando la navegación principal a 5 vistas (**Resumen**, **Mapa y Decisión**, **Costos Diésel**, **Uso Sin Internet** e **Historial**).
6. **Unificación integral del Resumen e Historial con datos reales y diseño responsive**: Se reemplazaron los registros demostrativos del Resumen e Historial por la serie oficial **FAOSTAT Bolivia (2018–2024)** + **ANAPO Verano 2025–2026 (2,36 t/ha)** y costos determinísticos reales con diésel a Bs 20,57/L; se conectaron los KPIs, la tarjeta de decisión activa, los 6 municipios en vivo y la bitácora sincronizada en una sola plataforma coherente y totalmente responsive desde móvil (`320px`) hasta escritorio.
