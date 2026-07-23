function fmt(d: Date) {
  return d.toISOString().slice(0, 10);
}

export function computeStreak(loggedDates: Set<string>, today = new Date()): number {
  let streak = 0;
  const cursor = new Date(today);
  cursor.setHours(0, 0, 0, 0);

  if (!loggedDates.has(fmt(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (loggedDates.has(fmt(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function lastNDates(n: number, today = new Date()): string[] {
  const dates: string[] = [];
  const cursor = new Date(today);
  cursor.setHours(0, 0, 0, 0);
  for (let i = 0; i < n; i++) {
    dates.push(fmt(cursor));
    cursor.setDate(cursor.getDate() - 1);
  }
  return dates;
}
