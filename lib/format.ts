export function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateID(dateStr: string): string {
  if (!dateStr) return "-";
  const parsed = new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

export function formatShortDateID(dateStr: string): string {
  if (!dateStr) return "-";
  const parsed = new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function computeProjectReadiness(
  milestones: { status: string }[],
  tasks: { completed: boolean }[]
): number {
  const totalMilestones = milestones.length || 1;
  const milestoneScore =
    milestones.reduce((acc, m) => {
      if (m.status === "Selesai") return acc + 1;
      if (m.status === "Sedang Berjalan") return acc + 0.5;
      return acc;
    }, 0) / totalMilestones;

  const totalTasks = tasks.length || 1;
  const taskScore = tasks.filter((t) => t.completed).length / totalTasks;

  return Math.round((milestoneScore * 0.4 + taskScore * 0.6) * 100);
}

export const ADMIN_WA_NUMBER = "6285338714313";

export function buildWhatsAppLink(phone: string, text: string): string {
  const digits = phone.replace(/\D/g, "");
  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}
