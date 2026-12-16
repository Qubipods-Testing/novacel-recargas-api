import { crearEstadoInicial } from "../data/seed.mjs";

const CANALES_VALIDOS = new Set(["portal_web", "punto_venta", "app_movil", "crm"]);
const ESTADOS_TICKET = new Set(["abierto", "en_proceso", "resuelto"]);
const TOPE_CORTESIA_USD = 10;

export class ErrorDominio extends Error {
  constructor(statusCode, code, message) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function normalizarMsisdn(valor) {
  return String(valor ?? "").replace(/\D/g, "");
}

export function crearServicioRecargas(estadoInicial = crearEstadoInicial()) {
  const estado = structuredClone(estadoInicial);
  let secuenciaTx = estado.recargas.length + 1;

  function listarLineas({ q = "", estadoFiltro = "" } = {}) {
    const texto = String(q).trim().toLowerCase();
    const filtroEstado = String(estadoFiltro).trim().toLowerCase();

    return estado.lineas.filter((linea) => {
      if (filtroEstado && linea.estado !== filtroEstado) return false;
      if (!texto) return true;
      return (
        linea.msisdn.includes(texto) ||
        linea.titular.toLowerCase().includes(texto) ||
        linea.plan.toLowerCase().includes(texto)
      );
    });
  }

  function obtenerLinea(msisdnRaw) {
    const msisdn = normalizarMsisdn(msisdnRaw);
    const linea = estado.lineas.find((item) => item.msisdn === msisdn);
    if (!linea) {
      throw new ErrorDominio(404, "LINEA_NO_ENCONTRADA", `La línea ${msisdnRaw} no existe en NovaCel.`);
    }
    const recargas = estado.recargas.filter((tx) => tx.msisdn === msisdn);
    const tickets = estado.tickets.filter((tk) => tk.msisdn === msisdn);
    return { ...linea, recargas, tickets };
  }

  function listarPaquetes() {
    return estado.paquetes;
  }

  function listarRecargas(msisdnRaw = "") {
    const msisdn = normalizarMsisdn(msisdnRaw);
    if (!msisdn) return estado.recargas;
    return estado.recargas.filter((tx) => tx.msisdn === msisdn);
  }

  function aplicarRecarga({ msisdn: msisdnRaw, monto, paqueteId, canal = "portal_web", referencia }) {
    const msisdn = normalizarMsisdn(msisdnRaw);
    if (msisdn.length < 8) {
      throw new ErrorDominio(400, "MSISDN_INVALIDO", "Ingresa un número de teléfono válido de al menos 8 dígitos.");
    }
    if (!CANALES_VALIDOS.has(canal)) {
      throw new ErrorDominio(400, "CANAL_INVALIDO", `Canal no soportado: ${canal}.`);
    }

    const linea = estado.lineas.find((item) => item.msisdn === msisdn);
    if (!linea) {
      throw new ErrorDominio(404, "LINEA_NO_ENCONTRADA", `No encontramos la línea ${msisdn}.`);
    }
    if (linea.estado !== "activa") {
      throw new ErrorDominio(
        409,
        "LINEA_NO_ACTIVA",
        `La línea ${msisdn} está ${linea.estado}. Debe reactivarse antes de recibir recargas.`
      );
    }

    const refLimpia = referencia ? String(referencia).trim() : `REF-${Date.now()}-${secuenciaTx}`;
    const duplicada = estado.recargas.find((tx) => tx.referencia === refLimpia);
    if (duplicada) {
      throw new ErrorDominio(
        409,
        "REFERENCIA_DUPLICADA",
        `La referencia ${refLimpia} ya fue procesada en la transacción ${duplicada.id}.`
      );
    }

    let concepto = "";
    let importeFinal = 0;
    let saldoAcreditado = 0;
    let datosGb = 0;
    let paqueteUsado = null;

    if (paqueteId) {
      const paquete = estado.paquetes.find((p) => p.id === paqueteId);
      if (!paquete) {
        throw new ErrorDominio(404, "PAQUETE_NO_ENCONTRADO", `El paquete ${paqueteId} no está disponible.`);
      }
      paqueteUsado = paquete.id;
      concepto = paquete.nombre;
      importeFinal = paquete.precio;
      saldoAcreditado = paquete.saldoAcreditado;
      datosGb = paquete.datosGb;
    } else {
      const valor = Number(monto);
      if (!Number.isFinite(valor) || valor < 1 || valor > 100) {
        throw new ErrorDominio(400, "MONTO_INVALIDO", "El monto de recarga libre debe estar entre $1 y $100.");
      }
      concepto = `Recarga libre $${valor.toFixed(2)}`;
      importeFinal = Number(valor.toFixed(2));
      saldoAcreditado = importeFinal;
    }

    linea.saldo = Number((linea.saldo + saldoAcreditado).toFixed(2));
    linea.datosGb = Number((linea.datosGb + datosGb).toFixed(2));
    const ahora = new Date().toISOString();
    linea.ultimaRecarga = ahora;

    const tx = {
      id: `TX-20261216-${String(secuenciaTx++).padStart(3, "0")}`,
      msisdn,
      paqueteId: paqueteUsado,
      concepto,
      monto: importeFinal,
      saldoAcreditado,
      datosGb,
      canal,
      referencia: refLimpia,
      estado: "aplicada",
      creadoEn: ahora
    };

    estado.recargas.unshift(tx);
    return { transaccion: tx, linea: { ...linea } };
  }

  function aplicarCortesia({ msisdn: msisdnRaw, monto, motivo, agente }) {
    const valor = Number(monto);
    if (!Number.isFinite(valor) || valor <= 0 || valor > TOPE_CORTESIA_USD) {
      throw new ErrorDominio(
        400,
        "TOPE_CORTESIA_EXCEDIDO",
        `La recarga de cortesía debe ser mayor a $0 y no superar $${TOPE_CORTESIA_USD}.`
      );
    }
    if (!motivo || String(motivo).trim().length < 5) {
      throw new ErrorDominio(400, "MOTIVO_REQUERIDO", "Debes indicar un motivo de al menos 5 caracteres.");
    }
    if (!agente || String(agente).trim().length < 2) {
      throw new ErrorDominio(400, "AGENTE_REQUERIDO", "Debes indicar el agente responsable.");
    }

    const resultado = aplicarRecarga({
      msisdn: msisdnRaw,
      monto: valor,
      canal: "crm"
    });
    resultado.transaccion.concepto = `Cortesía CRM ($${valor.toFixed(2)}) · ${String(motivo).trim()}`;
    resultado.transaccion.agente = String(agente).trim();
    return resultado;
  }

  function reactivarLinea({ msisdn: msisdnRaw, agente }) {
    const msisdn = normalizarMsisdn(msisdnRaw);
    if (!agente || String(agente).trim().length < 2) {
      throw new ErrorDominio(400, "AGENTE_REQUERIDO", "Indica el nombre del agente que reactiva la línea.");
    }
    const linea = estado.lineas.find((item) => item.msisdn === msisdn);
    if (!linea) {
      throw new ErrorDominio(404, "LINEA_NO_ENCONTRADA", `La línea ${msisdn} no existe.`);
    }
    if (linea.estado === "bloqueada") {
      throw new ErrorDominio(
        409,
        "LINEA_BLOQUEADA",
        "Las líneas bloqueadas por extravío requieren validación presencial de identidad."
      );
    }
    if (linea.estado === "activa") {
      return { linea: { ...linea }, mensaje: "La línea ya estaba activa." };
    }
    linea.estado = "activa";
    delete linea.motivoSuspension;
    linea.reactivadaPor = String(agente).trim();
    linea.reactivadaEn = new Date().toISOString();
    return { linea: { ...linea }, mensaje: "Línea reactivada correctamente." };
  }

  function listarTickets(msisdnRaw = "") {
    const msisdn = normalizarMsisdn(msisdnRaw);
    if (!msisdn) return estado.tickets;
    return estado.tickets.filter((tk) => tk.msisdn === msisdn);
  }

  function actualizarTicket(id, nuevoEstado) {
    if (!ESTADOS_TICKET.has(nuevoEstado)) {
      throw new ErrorDominio(400, "ESTADO_TICKET_INVALIDO", `Estado no válido: ${nuevoEstado}.`);
    }
    const ticket = estado.tickets.find((tk) => tk.id === id);
    if (!ticket) {
      throw new ErrorDominio(404, "TICKET_NO_ENCONTRADO", `No existe el ticket ${id}.`);
    }
    ticket.estado = nuevoEstado;
    ticket.actualizadoEn = new Date().toISOString();
    return { ...ticket };
  }

  return {
    listarLineas,
    obtenerLinea,
    listarPaquetes,
    listarRecargas,
    aplicarRecarga,
    aplicarCortesia,
    reactivarLinea,
    listarTickets,
    actualizarTicket
  };
}
