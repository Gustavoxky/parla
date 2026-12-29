import { connection } from "next/server";
import { toPhraseText } from "@/lib/phrases";
import { loadPhrases, savePhrase } from "@/server/phrasesDb";

export async function GET() {
  // Sem isto o Next congelaria a resposta no build.
  await connection();
  return Response.json(loadPhrases());
}

export async function POST(request: Request) {
  const phrase = toPhraseText(await request.json().catch(() => null));
  if (!phrase) return Response.json({ error: "Frase inválida" }, { status: 400 });
  return Response.json(savePhrase(phrase));
}
