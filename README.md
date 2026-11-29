# CampoInteligente

Hackathon Regional 2026 - Santa Cruz  
Reto 2: **Producir con más certeza**

## Descripción

CampoInteligente ayuda a productores pequeños y medianos de soya a estimar rendimiento, producción, costo total y costo por hectárea antes de ejecutar una labor. La solución combina registros reales, un modelo predictivo supervisado y una revisión humana antes de tomar decisiones.

## Funcionalidades implementadas

- Registro de campañas reales con variedad, área, rendimiento, lluvia y costo.
- Modelo de regresión Ridge para estimar rendimiento a partir de área, lluvia, costo y variedad.
- Ajustes agronómicos por lluvia y temperatura.
- Intervalos de rendimiento y nivel de confianza.
- Cálculo de insumos, costo por hectárea y producción esperada.
- Escenarios guardables para revisión de un asesor agronómico.
- Persistencia local en el navegador y exportación JSON.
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
