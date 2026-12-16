import { crearServidor } from "./server.mjs";

const PORT = Number(process.env.PORT ?? 4100);
const server = crearServidor();

server.listen(PORT, () => {
  console.log(`NovaCel Recargas API escuchando en http://localhost:${PORT}`);
});
