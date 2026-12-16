# NovaCel Recargas API

Servicio backend de recargas prepago, activación de paquetes de datos y soporte al CRM de **NovaCel**.

## Endpoints principales

- `GET /health` — estado del servicio.
- `GET /api/lineas` — lista de suscriptores prepago e híbridos (soporta `?q=` y `?estado=`).
- `GET /api/lineas/:msisdn` — detalle de una línea con saldo, plan, recargas recientes y tickets.
- `GET /api/paquetes` — catálogo de recargas y paquetes de datos activos.
- `GET /api/recargas` — historial de transacciones (soporta `?msisdn=`).
- `POST /api/recargas` — aplica una recarga o paquete a una línea activa.
- `POST /api/crm/cortesia` — aplica una recarga de cortesía desde el CRM (tope $10).
- `POST /api/crm/reactivar` — reactiva una línea suspendida por inactividad.
- `GET /api/crm/tickets` — lista de tickets de atención.
- `PATCH /api/crm/tickets/:id` — actualiza el estado de un ticket (`abierto`, `en_proceso`, `resuelto`).

## Contrato

Ver especificación OpenAPI en [`contracts/recargas-api.yaml`](contracts/recargas-api.yaml).

## Ejecución local

```bash
npm start
# Escucha en http://localhost:4100
```

## Pruebas

```bash
npm test
```
