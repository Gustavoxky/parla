import { connection } from "next/server";
import { loadProgress } from "@/server/progressDb";

export async function GET() {
  // O SQLite responde na hora, e sem isto o Next congelaria a resposta no build.
  await connection();
  return Response.json(loadProgress());
}
