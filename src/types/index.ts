export type UserStatus = 'pending' | 'approved' | 'rejected';
export type UserRole = 'admin' | 'member';

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  status: UserStatus;
  role: UserRole;
  createdAt?: unknown;
  lastLoginAt?: unknown;
}

export interface Player {
  id: string;
  fullName: string;
  positionOrNumber?: string;
  phone?: string;
  country?: string; // Código ISO: DO, US, PR, etc.
  customMonthlyFee?: number; // Cuota mensual específica si difiere de settings.monthlyFee
  active: boolean;
  startMonth: string; // YYYY-MM
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type TransactionType = 'income' | 'expense' | 'initial_balance';

export type TransactionCategory =
  | 'Cuota mensual'
  | 'Saldo inicial'
  | 'Ingreso extra'
  | 'Cancha'
  | 'Equipamiento'
  | 'Torneo / Arbitraje'
  | 'Uniformes'
  | 'Hidratación'
  | 'Otro';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  date: string; // YYYY-MM-DD
  targetMonth?: string; // YYYY-MM
  playerId?: string;
  playerName?: string;
  category: TransactionCategory;
  description: string;
  createdByEmail: string;
  createdByName: string;
  createdAt?: unknown;
}

export interface TreasurySettings {
  monthlyFee: number;
  currency: 'RD$';
  teamName: string;
  updatedAt?: unknown;
}

export type PlayerPaymentStatus = 'Al día' | 'Parcial' | 'Pendiente';

export interface PlayerMonthSummary {
  player: Player;
  expectedFee: number;
  contributed: number;
  pending: number;
  status: PlayerPaymentStatus;
}

export interface MonthSummary {
  monthKey: string;
  duesCollected: number;
  totalPendingDues: number;
  monthIncome: number;
  monthExpenses: number;
  expectedGoal: number;
  completionPct: number;
  eligiblePlayersCount: number;
  playerStatuses: PlayerMonthSummary[];
}

export interface MonthlyChartPoint {
  monthKey: string;
  label: string;
  ingresos: number;
  egresos: number;
  saldoInicial: number;
  balanceAcumulado: number;
  cumplimientoPct: number;
}
