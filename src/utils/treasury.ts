import type {
  MonthlyChartPoint,
  MonthSummary,
  Player,
  PlayerMonthSummary,
  PlayerPaymentStatus,
  Transaction,
  TransactionCategory,
} from '../types';
import { formatMonthLabel, getCurrentMonthKey, getTodayIsoDate } from './format';

export const MASTER_ADMIN_EMAIL = 'miki.inf.93@gmail.com';
export const DEFAULT_MONTHLY_FEE = 2000;
export const INITIAL_BALANCE_AMOUNT = 6000;
export const INITIAL_BALANCE_DATE = '2026-11-30';
export const TREASURY_START_MONTH = '2026-11';
export const INITIAL_BALANCE_DOC_ID = 'initial-balance-2026-11-30';

export const INCOME_CATEGORIES: TransactionCategory[] = [
  'Cuota mensual',
  'Ingreso extra',
];

export const EXPENSE_CATEGORIES: TransactionCategory[] = [
  'Cancha',
  'Equipamiento',
  'Torneo / Arbitraje',
  'Uniformes',
  'Hidratación',
  'Otro',
];

/**
 * Devuelve el día límite del corte mensual:
 * - En febrero: último día del mes (28 o 29 si es bisiesto).
 * - En todos los demás meses: día 30.
 */
export function getMonthCutoffDay(monthKey: string): number {
  const [yearStr, monthStr] = monthKey.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);

  if (!year || !month) return 30;
  if (month === 2) {
    return new Date(year, 2, 0).getDate();
  }
  return 30;
}

export function getMonthCutoffDate(monthKey: string): string {
  const day = getMonthCutoffDay(monthKey);
  return `${monthKey}-${String(day).padStart(2, '0')}`;
}

export interface CutoffStatusInfo {
  cutoffDate: string;
  cutoffDay: number;
  status: 'upcoming' | 'due_today' | 'passed';
  daysDiff: number;
  label: string;
}

export function getCutoffStatus(monthKey: string, referenceDate = new Date()): CutoffStatusInfo {
  const cutoffDay = getMonthCutoffDay(monthKey);
  const cutoffDate = getMonthCutoffDate(monthKey);
  const todayIso = getTodayIsoDate(referenceDate);

  const [cy, cm, cd] = cutoffDate.split('-').map(Number);
  const [ty, tm, td] = todayIso.split('-').map(Number);

  const cutoffUtc = Date.UTC(cy, cm - 1, cd);
  const todayUtc = Date.UTC(ty, tm - 1, td);
  const daysDiff = Math.round((cutoffUtc - todayUtc) / (1000 * 60 * 60 * 24));

  if (daysDiff === 0) {
    return {
      cutoffDate,
      cutoffDay,
      status: 'due_today',
      daysDiff: 0,
      label: `Hoy es fecha límite de corte (día ${cutoffDay})`,
    };
  }

  if (daysDiff > 0) {
    return {
      cutoffDate,
      cutoffDay,
      status: 'upcoming',
      daysDiff,
      label:
        daysDiff === 1
          ? `Falta 1 día para el corte (día ${cutoffDay})`
          : `Faltan ${daysDiff} días para el corte (día ${cutoffDay})`,
    };
  }

  const overdueDays = Math.abs(daysDiff);
  return {
    cutoffDate,
    cutoffDay,
    status: 'passed',
    daysDiff,
    label:
      overdueDays === 1
        ? `Corte cerrado hace 1 día (día ${cutoffDay})`
        : `Corte cerrado hace ${overdueDays} días (día ${cutoffDay})`,
  };
}

export function isPlayerActiveInMonth(player: Player, monthKey: string): boolean {
  if (!player.active) return false;
  if (!player.startMonth) return true;
  return player.startMonth <= monthKey;
}

export interface GlobalSummary {
  totalInitialBalance: number;
  totalIncome: number;
  totalExpenses: number;
  globalBalance: number;
}

export function calculateGlobalSummary(transactions: Transaction[]): GlobalSummary {
  let totalInitialBalance = 0;
  let totalIncome = 0;
  let totalExpenses = 0;

  for (const tx of transactions) {
    const amount = Number(tx.amount) || 0;
    if (tx.type === 'initial_balance') {
      totalInitialBalance += amount;
    } else if (tx.type === 'income') {
      totalIncome += amount;
    } else if (tx.type === 'expense') {
      totalExpenses += amount;
    }
  }

  return {
    totalInitialBalance,
    totalIncome,
    totalExpenses,
    globalBalance: totalInitialBalance + totalIncome - totalExpenses,
  };
}

export function getPlayerMonthlyFee(
  player: Player,
  defaultMonthlyFee: number = DEFAULT_MONTHLY_FEE
): number {
  if (
    typeof player.customMonthlyFee === 'number' &&
    Number.isFinite(player.customMonthlyFee) &&
    player.customMonthlyFee >= 0
  ) {
    return player.customMonthlyFee;
  }
  return defaultMonthlyFee;
}

export function isPlayerDueTransaction(tx: Transaction): boolean {
  return tx.type === 'income' && (tx.category === 'Cuota mensual' || Boolean(tx.playerId));
}

export function calculateMonthSummary(
  monthKey: string,
  players: Player[],
  transactions: Transaction[],
  monthlyFee: number = DEFAULT_MONTHLY_FEE
): MonthSummary {
  const eligiblePlayers = players
    .filter((p) => isPlayerActiveInMonth(p, monthKey))
    .sort((a, b) => a.fullName.localeCompare(b.fullName, 'es'));

  let duesCollected = 0;
  let monthIncome = 0;
  let monthExpenses = 0;
  const playerContributedMap = new Map<string, number>();

  for (const tx of transactions) {
    const amount = Number(tx.amount) || 0;

    if (tx.type === 'income') {
      if (tx.date.startsWith(monthKey)) {
        monthIncome += amount;
      }
      if (tx.targetMonth === monthKey && isPlayerDueTransaction(tx)) {
        duesCollected += amount;
        if (tx.playerId) {
          playerContributedMap.set(
            tx.playerId,
            (playerContributedMap.get(tx.playerId) ?? 0) + amount
          );
        }
      }
    } else if (tx.type === 'expense' && tx.date.startsWith(monthKey)) {
      monthExpenses += amount;
    }
  }

  const playerStatuses: PlayerMonthSummary[] = eligiblePlayers.map((player) => {
    const expectedFee = getPlayerMonthlyFee(player, monthlyFee);
    const contributed = playerContributedMap.get(player.id) ?? 0;
    const pending = Math.max(0, expectedFee - contributed);
    let status: PlayerPaymentStatus = 'Pendiente';
    if (contributed >= expectedFee) {
      status = 'Al día';
    } else if (contributed > 0) {
      status = 'Parcial';
    }
    return {
      player,
      expectedFee,
      contributed,
      pending,
      status,
    };
  });

  const expectedGoal = playerStatuses.reduce(
    (sum, item) => sum + item.expectedFee,
    0
  );
  const totalPendingDues = playerStatuses.reduce(
    (sum, item) => sum + item.pending,
    0
  );
  const completionPct =
    expectedGoal > 0 ? Math.round((duesCollected / expectedGoal) * 1000) / 10 : 0;

  return {
    monthKey,
    duesCollected,
    totalPendingDues,
    monthIncome,
    monthExpenses,
    expectedGoal,
    completionPct,
    eligiblePlayersCount: eligiblePlayers.length,
    playerStatuses,
  };
}

export function generateMonthSequence(startMonth: string, endMonth: string): string[] {
  const [sy, sm] = startMonth.split('-').map(Number);
  const [ey, em] = endMonth.split('-').map(Number);
  if (!sy || !sm || !ey || !em) return [startMonth];

  const months: string[] = [];
  let y = sy;
  let m = sm;

  while (y < ey || (y === ey && m <= em)) {
    months.push(`${y}-${String(m).padStart(2, '0')}`);
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
    if (months.length > 120) break;
  }

  return months;
}

export function getAvailableMonths(
  transactions: Transaction[],
  referenceDate = new Date()
): string[] {
  const currentMonth = getCurrentMonthKey(referenceDate);
  let maxMonth = currentMonth < TREASURY_START_MONTH ? TREASURY_START_MONTH : currentMonth;

  for (const tx of transactions) {
    const dateMonth = tx.date?.slice(0, 7);
    if (dateMonth && dateMonth > maxMonth) {
      maxMonth = dateMonth;
    }
    if (tx.targetMonth && tx.targetMonth > maxMonth) {
      maxMonth = tx.targetMonth;
    }
  }

  return generateMonthSequence(TREASURY_START_MONTH, maxMonth);
}

export function buildMonthlySeries(
  players: Player[],
  transactions: Transaction[],
  monthlyFee: number = DEFAULT_MONTHLY_FEE,
  referenceDate = new Date()
): MonthlyChartPoint[] {
  const months = getAvailableMonths(transactions, referenceDate);
  let runningBalance = 0;

  return months.map((monthKey) => {
    let ingresos = 0;
    let egresos = 0;
    let saldoInicial = 0;

    for (const tx of transactions) {
      if (!tx.date.startsWith(monthKey)) continue;
      const amount = Number(tx.amount) || 0;
      if (tx.type === 'initial_balance') {
        saldoInicial += amount;
      } else if (tx.type === 'income') {
        ingresos += amount;
      } else if (tx.type === 'expense') {
        egresos += amount;
      }
    }

    runningBalance += saldoInicial + ingresos - egresos;
    const summary = calculateMonthSummary(monthKey, players, transactions, monthlyFee);

    return {
      monthKey,
      label: formatMonthLabel(monthKey, true),
      ingresos,
      egresos,
      saldoInicial,
      balanceAcumulado: runningBalance,
      cumplimientoPct: summary.completionPct,
    };
  });
}

export function getPlayerHistoricalSummary(
  playerId: string,
  transactions: Transaction[]
): {
  history: Transaction[];
  totalContributed: number;
} {
  const history = transactions
    .filter((tx) => tx.type === 'income' && tx.playerId === playerId)
    .sort((a, b) => b.date.localeCompare(a.date));

  const totalContributed = history.reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);

  return { history, totalContributed };
}
