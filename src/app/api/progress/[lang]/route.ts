import { LANGS } from "@/lib/lang";
import { toProgress } from "@/lib/progress";
import { saveProgress } from "@/server/progressDb";

export async function PUT(request: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang: id } = await params;
  const lang = LANGS.find((l) => l === id);
  if (!lang) return Response.json({ error: "Idioma desconhecido" }, { status: 404 });
  const progress = toProgress(await request.json().catch(() => null));
  if (!progress) return Response.json({ error: "Progresso inválido" }, { status: 400 });
  return Response.json(saveProgress(lang, progress));
}
