import { empresas } from "@/lib/empresas";
import VisualizarClient from "./VisualizarClient";

// Las páginas de cada empresa se generan al compilar, así abren al instante
// desde la CDN sin tener que ejecutar código en el servidor.
export const dynamicParams = false;

export function generateStaticParams() {
  return empresas.map((e) => ({ empresa: e.id }));
}

export default function Page() {
  return <VisualizarClient />;
}
