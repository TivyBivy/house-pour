const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

export function formatPourDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const now = Date.now();
  const diffMs = now - date.getTime();
  const diffMins = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMs / 3_600_000);
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (diffMs >= 0 && diffMins < 1) return 'Just now';
  if (diffMs >= 0 && diffMins < 60) return `${diffMins}m ago`;
  if (diffMs >= 0 && diffHours < 24) return `${diffHours}h ago`;
  if (diffMs >= 0 && diffDays < 7) return `${diffDays}d ago`;
  return SHORT_DATE_FORMATTER.format(date);
}
