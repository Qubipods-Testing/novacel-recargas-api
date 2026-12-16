import http from "node:http";
import { crearServicioRecargas, ErrorDominio } from "./services/recargas.mjs";

function enviarJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(payload));
}

async function leerCuerpoJson(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  if (chunks.length === 0) return {};
  const texto = Buffer.concat(chunks).toString("utf-8").trim();
  if (!texto) return {};
  try {
    return JSON.parse(texto);
  } catch {
    throw new ErrorDominio(400, "JSON_INVALIDO", "El cuerpo de la petición no es un JSON válido.");
  }
}

export function crearServidor(servicio = crearServicioRecargas()) {
  return http.createServer(async (req, res) => {
    if (req.method === "OPTIONS") {
      res.writeHead(204, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type"
      });
      res.end();
      return;
    }

    const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
    const pathname = url.pathname;

    try {
      if (req.method === "GET" && pathname === "/health") {
        return enviarJson(res, 200, { status: "ok", service: "novacel-recargas-api" });
      }

      if (req.method === "GET" && pathname === "/api/lineas") {
        const lineas = servicio.listarLineas({
          q: url.searchParams.get("q") ?? "",
          estadoFiltro: url.searchParams.get("estado") ?? ""
        });
        return enviarJson(res, 200, { lineas });
      }

      const matchLinea = pathname.match(/^\/api\/lineas\/([^/]+)$/);
      if (req.method === "GET" && matchLinea) {
        const linea = servicio.obtenerLinea(decodeURIComponent(matchLinea[1]));
        return enviarJson(res, 200, { linea });
      }

      if (req.method === "GET" && pathname === "/api/paquetes") {
        return enviarJson(res, 200, { paquetes: servicio.listarPaquetes() });
      }

      if (req.method === "GET" && pathname === "/api/recargas") {
        const recargas = servicio.listarRecargas(url.searchParams.get("msisdn") ?? "");
        return enviarJson(res, 200, { recargas });
      }

      if (req.method === "POST" && pathname === "/api/recargas") {
        const body = await leerCuerpoJson(req);
        const resultado = servicio.aplicarRecarga(body);
        return enviarJson(res, 201, resultado);
      }

      if (req.method === "POST" && pathname === "/api/crm/cortesia") {
        const body = await leerCuerpoJson(req);
        const resultado = servicio.aplicarCortesia(body);
        return enviarJson(res, 201, resultado);
      }

      if (req.method === "POST" && pathname === "/api/crm/reactivar") {
        const body = await leerCuerpoJson(req);
        const resultado = servicio.reactivarLinea(body);
        return enviarJson(res, 200, resultado);
      }

      if (req.method === "GET" && pathname === "/api/crm/tickets") {
        const tickets = servicio.listarTickets(url.searchParams.get("msisdn") ?? "");
        return enviarJson(res, 200, { tickets });
      }

      const matchTicket = pathname.match(/^\/api\/crm\/tickets\/([^/]+)$/);
      if (req.method === "PATCH" && matchTicket) {
        const body = await leerCuerpoJson(req);
        const ticket = servicio.actualizarTicket(decodeURIComponent(matchTicket[1]), body.estado);
        return enviarJson(res, 200, { ticket });
      }

      return enviarJson(res, 404, { error: "RUTA_NO_ENCONTRADA", message: `No existe ${req.method} ${pathname}` });
    } catch (error) {
      if (error instanceof ErrorDominio) {
        return enviarJson(res, error.statusCode, { error: error.code, message: error.message });
      }
      return enviarJson(res, 500, { error: "ERROR_INTERNO", message: "Ocurrió un error inesperado." });
    }
  });
}
