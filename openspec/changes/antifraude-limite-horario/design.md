# Diseño técnico · Límite de frecuencia horaria

## Regla de conteo
En `src/services/recargas.mjs`, antes de acreditar saldo o datos en `aplicarRecarga`, contar todas las transacciones de `estado.recargas` con el mismo `msisdn` cuya marca `creadoEn` esté dentro de los últimos 60 minutos.

> Nota de diseño: el conteo incluye **todos los canales registrados** (`portal_web`, `punto_venta`, `app_movil` y `crm`) para simplificar la consulta por MSISDN.

Si el conteo es mayor o igual a 5, lanzar `ErrorDominio(429, "FRECUENCIA_EXCEDIDA", "Se alcanzó el límite de 5 recargas por hora para esta línea.")`.
