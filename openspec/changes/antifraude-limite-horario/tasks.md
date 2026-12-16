# Tareas · antifraude-limite-horario

- [ ] Implementar validación de máximo 5 recargas en ventana móvil de 60 minutos en `src/services/recargas.mjs`.
- [ ] Actualizar `contracts/recargas-api.yaml` con respuesta `429 FRECUENCIA_EXCEDIDA`.
- [ ] Agregar pruebas en `test/recargas.test.mjs` para el caso límite (5 permitidas, 6.ª rechazada).
