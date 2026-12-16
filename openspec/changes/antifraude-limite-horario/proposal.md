# Propuesta · Control antifraude de frecuencia horaria en recargas

## Problema
Prevención de Fraude detectó pruebas automatizadas de tarjetas con múltiples recargas seguidas a la misma línea en menos de 60 minutos.

## Solución propuesta
Limitar a un máximo de **5 recargas exitosas por hora** por cada `msisdn` en `POST /api/recargas`, devolviendo HTTP `429` con código `FRECUENCIA_EXCEDIDA` y registrando el intento rechazado en bitácora.
