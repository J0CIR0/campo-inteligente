# Evidencia de cumplimiento – Reto 2

## 1. Problema
CampoInteligente permite decidir insumos y presupuesto con una estimación de rendimiento antes de sembrar o ejecutar labores.

## 2. Datos
- Carga histórica desde registros precargados.
- Registro manual de campañas reales.
- Variables: temporada, variedad, hectáreas, lluvia, rendimiento y costo.
- Exportación de datos a JSON.

## 3. Modelo predictivo
- Regresión Ridge supervisada.
- Normalización de variables.
- Ajustes por precipitación y temperatura.
- Restricciones agronómicas y intervalo de confianza.
- El nivel de confianza aumenta con cantidad y ajuste de los datos.

## 4. Pruebas
Abra `test.html`. Se verifican:
- Promedio histórico.
- Validación de hectáreas.
- Validación de rangos climáticos.
- Composición del costo por hectárea.
- Límites del rendimiento.
- Confianza del modelo.
- Contención de la estimación dentro del intervalo.
- Resolución de ecuaciones lineales.

## 5. Decisión humana
Los escenarios pueden marcarse como pendientes de revisión agronómica y deben ser validados por un profesional antes de aplicarse.

## 6. Trazabilidad
Los registros, escenarios y fecha de exportación quedan disponibles para revisión posterior.

## 7. Próximo paso para producción
1. Migrar la persistencia a PostgreSQL/MySQL.
2. Incorporar autenticación y permisos por productor/asesor.
3. Validar el modelo con datos reales por zona.
4. Medir MAE, RMSE y calibración por temporada.
5. Conectar meteorología y precios actualizados.

## Integración externa

- Open-Meteo Forecast API para temperatura, lluvia, radiación y evapotranspiración.
- Coordenadas configurables para cada lote.
- Evaluación automática de las próximas fechas de siembra.
- Resultado ordenado por nivel de recomendación y alternativas.
- Dataset público de 3.223 registros de soya usado como referencia general.
- Los datos locales siguen teniendo prioridad para el rendimiento por campaña.

## Fuentes

- Open-Meteo: https://open-meteo.com/en/docs
- Dataset: https://github.com/Aishwarya-3092/yeild-prediction
- Open-Meteo Weather API Terms: https://open-meteo.com/en/terms
