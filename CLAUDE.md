# NovaCel Recargas API · Reglas del repositorio

- Runtime: Node.js 20+ con módulos ESM (`"type": "module"`), sin dependencias externas de npm.
- Verificación obligatoria antes de abrir PR: `npm run check && npm test`.
- Mantener actualizado `contracts/recargas-api.yaml` cuando cambie un endpoint o código de error.
- Todas las reglas de negocio viven en `src/services/recargas.mjs` con pruebas unitarias/HTTP en `test/recargas.test.mjs`.
- Las cortesías aplicadas desde CRM (`canal: "crm"`) tienen tope propio de $10 y están exentas de controles antifraude de tarjetas digitales.
