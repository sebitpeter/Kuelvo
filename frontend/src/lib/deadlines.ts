export type DeadlineStatus =
  | "overdue"
  | "today"
  | "urgent"
  | "upcoming"
  | "scheduled";

export function getDaysRemaining(
  dueDate: string,
  now = new Date()
): number {
  const [year, month, day] = dueDate.split("-").map(Number);

  const today = Date.UTC(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  const deadline = Date.UTC(year, month - 1, day);

  return Math.round(
    (deadline - today) / 86400000
  );
}

export function getDeadlineStatus(
  days: number
): DeadlineStatus {
  if (days < 0) return "overdue";
  if (days === 0) return "today";
  if (days <= 3) return "urgent";
  if (days <= 7) return "upcoming";

  return "scheduled";
}

export function getDeadlineLabel(days: number): string {
  if (days < 0) {
    const count = Math.abs(days);

    return `${count} day${count === 1 ? "" : "s"} overdue`;
  }

  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";

  return `Due in ${days} days`;
}
