/** Dia local no formato YYYY-MM-DD. */
export function dayKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const today = () => dayKey(new Date());

export function addDays(day: string, amount: number): string {
  const [y, m, d] = day.split("-").map(Number);
  // UTC evita saltos de horário de verão; aqui só importa o calendário.
  return new Date(Date.UTC(y, m - 1, d + amount)).toISOString().slice(0, 10);
}
