export function crearEstadoInicial() {
  return {
    lineas: [
      {
        msisdn: "5550101001",
        titular: "María Fernanda López",
        plan: "Prepago Libre",
        segmento: "estandar",
        estado: "activa",
        saldo: 12.5,
        datosGb: 3.2,
        antiguedadMeses: 14,
        ultimaRecarga: "2026-12-15T14:20:00Z"
      },
      {
        msisdn: "5550102002",
        titular: "Carlos Eduardo Méndez",
        plan: "Prepago Max",
        segmento: "estandar",
        estado: "activa",
        saldo: 1.75,
        datosGb: 0.4,
        antiguedadMeses: 8,
        ultimaRecarga: "2026-12-10T09:05:00Z"
      },
      {
        msisdn: "5550103003",
        titular: "Ana Sofía Torres",
        plan: "Prepago Libre",
        segmento: "estandar",
        estado: "suspendida",
        motivoSuspension: "Inactividad mayor a 90 días",
        saldo: 0,
        datosGb: 0,
        antiguedadMeses: 22,
        ultimaRecarga: "2026-09-02T18:40:00Z"
      },
      {
        msisdn: "5550104004",
        titular: "Roberto Alejandro Silva",
        plan: "Prepago VIP",
        segmento: "vip",
        estado: "activa",
        saldo: 28.0,
        datosGb: 11.5,
        antiguedadMeses: 46,
        ultimaRecarga: "2026-12-16T08:15:00Z"
      },
      {
        msisdn: "5550105005",
        titular: "Lucía Patricia Vargas",
        plan: "Híbrido Control 20",
        segmento: "vip",
        estado: "activa",
        saldo: 9.0,
        datosGb: 6.0,
        antiguedadMeses: 31,
        ultimaRecarga: "2026-12-14T19:50:00Z"
      },
      {
        msisdn: "5550106006",
        titular: "Diego Andrés Morales",
        plan: "Prepago Libre",
        segmento: "estandar",
        estado: "bloqueada",
        motivoSuspension: "Reporte por extravío de SIM",
        saldo: 6.25,
        datosGb: 1.1,
        antiguedadMeses: 5,
        ultimaRecarga: "2026-12-11T12:10:00Z"
      }
    ],
    paquetes: [
      {
        id: "rec-5",
        tipo: "saldo",
        nombre: "Recarga $5",
        precio: 5,
        saldoAcreditado: 5,
        datosGb: 0,
        vigenciaDias: 30,
        descripcion: "Saldo libre para llamadas, SMS y consumo bajo demanda."
      },
      {
        id: "rec-10",
        tipo: "saldo",
        nombre: "Recarga $10",
        precio: 10,
        saldoAcreditado: 10,
        datosGb: 0.5,
        vigenciaDias: 30,
        descripcion: "Incluye $10 de saldo libre más 500 MB de cortesía."
      },
      {
        id: "rec-20",
        tipo: "saldo",
        nombre: "Recarga $20",
        precio: 20,
        saldoAcreditado: 20,
        datosGb: 1.5,
        vigenciaDias: 30,
        descripcion: "Ideal para alto consumo. Incluye 1.5 GB adicionales."
      },
      {
        id: "pkg-5gb",
        tipo: "paquete",
        nombre: "Paquete 5 GB · 7 días",
        precio: 8,
        saldoAcreditado: 0,
        datosGb: 5,
        vigenciaDias: 7,
        descripcion: "Navegación 5G de alta velocidad + WhatsApp sin consumo."
      },
      {
        id: "pkg-15gb",
        tipo: "paquete",
        nombre: "Paquete 15 GB · 15 días",
        precio: 15,
        saldoAcreditado: 0,
        datosGb: 15,
        vigenciaDias: 15,
        descripcion: "15 GB libres + llamadas ilimitadas a toda red NovaCel."
      }
    ],
    recargas: [
      {
        id: "TX-20261216-001",
        msisdn: "5550104004",
        paqueteId: "pkg-15gb",
        concepto: "Paquete 15 GB · 15 días",
        monto: 15,
        saldoAcreditado: 0,
        datosGb: 15,
        canal: "portal_web",
        referencia: "REF-884210",
        estado: "aplicada",
        creadoEn: "2026-12-16T08:15:00Z"
      },
      {
        id: "TX-20261215-002",
        msisdn: "5550101001",
        paqueteId: "rec-10",
        concepto: "Recarga $10",
        monto: 10,
        saldoAcreditado: 10,
        datosGb: 0.5,
        canal: "portal_web",
        referencia: "REF-884102",
        estado: "aplicada",
        creadoEn: "2026-12-15T14:20:00Z"
      },
      {
        id: "TX-20261214-003",
        msisdn: "5550105005",
        paqueteId: "pkg-5gb",
        concepto: "Paquete 5 GB · 7 días",
        monto: 8,
        saldoAcreditado: 0,
        datosGb: 5,
        canal: "punto_venta",
        referencia: "REF-883945",
        estado: "aplicada",
        creadoEn: "2026-12-14T19:50:00Z"
      }
    ],
    tickets: [
      {
        id: "TK-401",
        msisdn: "5550102002",
        asunto: "Demora en acreditación de recarga en comercio",
        prioridad: "alta",
        estado: "abierto",
        creadoEn: "2026-12-16T10:15:00Z"
      },
      {
        id: "TK-402",
        msisdn: "5550103003",
        asunto: "Solicitud de reactivación de línea prepago",
        prioridad: "media",
        estado: "abierto",
        creadoEn: "2026-12-16T11:30:00Z"
      },
      {
        id: "TK-403",
        msisdn: "5550104004",
        asunto: "Consulta por renovación de beneficios VIP",
        prioridad: "baja",
        estado: "en_proceso",
        creadoEn: "2026-12-15T16:45:00Z"
      }
    ]
  };
}
