export const money = (n: number | string | null | undefined, currency = 'INR') =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(Number(n || 0));
export const dateTime = (d: string | Date | null | undefined) => (d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—');
export const dateOnly = (d: string | Date | null | undefined) => (d ? new Date(d).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }) : '—');
export const timeOnly = (d: string | Date | null | undefined) => (d ? new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '—');
export const title = (s: string) => s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
export const relative = (d: string | Date) => {
  const diff = (new Date(d).getTime() - Date.now()) / 60000;
  const abs = Math.abs(diff);
  const unit = abs < 60 ? `${Math.round(abs)} min` : abs < 1440 ? `${Math.round(abs / 60)} hr` : `${Math.round(abs / 1440)} day(s)`;
  return diff >= 0 ? `in ${unit}` : `${unit} ago`;
};
