const MONTH_NAMES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const SHORT_MONTH_NAMES_ES = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

export function formatCurrency(amount: number): string {
  const hasDecimals = Math.abs(amount % 1) > 0.001;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount);
  return `RD$ ${formatted}`;
}

export function formatMonthLabel(monthKey: string, short = false): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const monthIdx = Number(monthStr) - 1;
  if (!yearStr || Number.isNaN(monthIdx) || monthIdx < 0 || monthIdx > 11) {
    return monthKey;
  }
  const name = short ? SHORT_MONTH_NAMES_ES[monthIdx] : MONTH_NAMES_ES[monthIdx];
  return `${name} ${yearStr}`;
}

export function formatDateES(dateStr: string): string {
  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  const monthIdx = Number(monthStr) - 1;
  if (!yearStr || !dayStr || Number.isNaN(monthIdx) || monthIdx < 0 || monthIdx > 11) {
    return dateStr;
  }
  return `${Number(dayStr)} ${SHORT_MONTH_NAMES_ES[monthIdx]} ${yearStr}`;
}

export function getTodayIsoDate(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentMonthKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}
