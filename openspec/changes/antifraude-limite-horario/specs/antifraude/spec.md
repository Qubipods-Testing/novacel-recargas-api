# Especificación · Antifraude Frecuencia Horaria

## Requisitos

### REQ-AF-01: Tope de 5 recargas por hora por línea
El servicio DEBE rechazar con HTTP 429 (`FRECUENCIA_EXCEDIDA`) cualquier recarga cuando la línea ya acumule 5 recargas en los últimos 60 minutos, contando todas las recargas de la línea sin distinguir canal.

#### Escenario: Sexta recarga en menos de una hora
- **Dado** una línea activa con 5 recargas aplicadas en los últimos 40 minutos
- **Cuando** llega una sexta solicitud a `POST /api/recargas`
- **Entonces** el backend responde `429` con `error: "FRECUENCIA_EXCEDIDA"`.
