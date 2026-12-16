import test from "node:test";
import assert from "node:assert/strict";
import { crearServidor } from "../src/server.mjs";
import { crearServicioRecargas } from "../src/services/recargas.mjs";

async function iniciarServidorPrueba() {
  const server = crearServidor(crearServicioRecargas());
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    cerrar: () => new Promise((resolve) => server.close(resolve))
  };
}

test("GET /health responde estado ok", async () => {
  const app = await iniciarServidorPrueba();
  try {
    const res = await fetch(`${app.baseUrl}/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, "ok");
  } finally {
    await app.cerrar();
  }
});

test("POST /api/recargas aplica un paquete a una línea activa y actualiza saldo/datos", async () => {
  const app = await iniciarServidorPrueba();
  try {
    const res = await fetch(`${app.baseUrl}/api/recargas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        msisdn: "5550101001",
        paqueteId: "rec-10",
        canal: "portal_web",
        referencia: "REF-TEST-001"
      })
    });
    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.transaccion.monto, 10);
    assert.equal(data.linea.saldo, 22.5);
    assert.equal(data.linea.datosGb, 3.7);
  } finally {
    await app.cerrar();
  }
});

test("POST /api/recargas rechaza líneas suspendidas y referencias duplicadas", async () => {
  const app = await iniciarServidorPrueba();
  try {
    const resSuspendida = await fetch(`${app.baseUrl}/api/recargas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ msisdn: "5550103003", paqueteId: "rec-5" })
    });
    assert.equal(resSuspendida.status, 409);

    const primera = await fetch(`${app.baseUrl}/api/recargas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ msisdn: "5550101001", monto: 5, referencia: "REF-DUP-1" })
    });
    assert.equal(primera.status, 201);

    const segunda = await fetch(`${app.baseUrl}/api/recargas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ msisdn: "5550101001", monto: 5, referencia: "REF-DUP-1" })
    });
    assert.equal(segunda.status, 409);
  } finally {
    await app.cerrar();
  }
});

test("CRM puede reactivar línea suspendida y aplicar cortesía dentro del tope de $10", async () => {
  const app = await iniciarServidorPrueba();
  try {
    const reactivar = await fetch(`${app.baseUrl}/api/crm/reactivar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ msisdn: "5550103003", agente: "Sofía R." })
    });
    assert.equal(reactivar.status, 200);
    const reactivada = await reactivar.json();
    assert.equal(reactivada.linea.estado, "activa");

    const cortesiaExcedida = await fetch(`${app.baseUrl}/api/crm/cortesia`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        msisdn: "5550103003",
        monto: 15,
        motivo: "Compensación por demora",
        agente: "Sofía R."
      })
    });
    assert.equal(cortesiaExcedida.status, 400);

    const cortesiaOk = await fetch(`${app.baseUrl}/api/crm/cortesia`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        msisdn: "5550103003",
        monto: 5,
        motivo: "Cortesía por reactivación",
        agente: "Sofía R."
      })
    });
    assert.equal(cortesiaOk.status, 201);
    const data = await cortesiaOk.json();
    assert.equal(data.linea.saldo, 5);
  } finally {
    await app.cerrar();
  }
});
