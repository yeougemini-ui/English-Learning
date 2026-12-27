export function getTodayKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addMinutesIso(minutes: number, from: Date = new Date()): string {
  const next = new Date(from.getTime() + minutes * 60 * 1000);
  return next.toISOString();
}

export function addDaysIso(days: number, from: Date = new Date()): string {
  const next = new Date(from.getTime());
  next.setDate(next.getDate() + days);
  return next.toISOString();
}

export function getLastNDaysKeys(n: number): string[] {
  const keys: string[] = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    keys.push(getTodayKey(d));
  }
  return keys;
}

export function formatShortRuDate(dateKey: string): string {
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}.${parts[1]}`;
}

export function formatStudyDurationRu(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  if (safe === 0) return '0 мин';
  if (safe < 60) return `${safe} сек`;
  const totalMinutes = Math.floor(safe / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${totalMinutes} мин`;
  if (minutes === 0) return `${hours} ч`;
  return `${hours} ч ${minutes} мин`;
}

export function formatRelativeReview(isoDate: string | null): string {
  if (!isoDate) return 'Новая карточка';
  const target = new Date(isoDate);
  if (Number.isNaN(target.getTime())) return 'Не задано';

  const now = new Date();
  const diffMs = target.getTime() - now.getTime();

  if (diffMs <= 0) {
    const overdueDays = Math.floor(Math.abs(diffMs) / (1000 * 60 * 60 * 24));
    if (overdueDays === 0) return 'Повторить сегодня';
    return `Просрочено (${overdueDays} дн.)`;
  }

  const diffMinutes = Math.ceil(diffMs / (1000 * 60));
  if (diffMinutes < 60) {
    return `Через ${diffMinutes} мин`;
  }

  const diffHours = Math.round(diffMs / (1000 * 60 * 60));
  if (diffHours < 20) {
    return `Через ${diffHours} ч`;
  }

  const diffDays = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)));
  if (diffDays === 1) return 'Завтра';
  return `Через ${diffDays} дн.`;
}

export function formatDateTimeRu(isoDate: string | null): string {
  if (!isoDate) return '—';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatDateAndTimeRu(isoDate: string | null): string {
  if (!isoDate) return '—';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}
