import { deletePhrase } from "@/server/phrasesDb";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id)) return Response.json({ error: "Frase desconhecida" }, { status: 404 });
  return Response.json({ removed: deletePhrase(id) });
}
