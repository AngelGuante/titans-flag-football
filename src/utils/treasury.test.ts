import { describe, expect, it } from 'vitest';
import type { Player, Transaction } from '../types';
import {
  buildMonthlySeries,
  calculateGlobalSummary,
  calculateMonthSummary,
  getCutoffStatus,
  getMonthCutoffDay,
  getPlayerHistoricalSummary,
} from './treasury';
import { buildPendingWhatsAppMessage, buildWhatsAppShareUrl } from './whatsapp';

const samplePlayers: Player[] = [
  {
    id: 'p1',
    fullName: 'Juan Pérez',
    active: true,
    startMonth: '2026-12',
  },
  {
    id: 'p2',
    fullName: 'Carlos Díaz',
    active: true,
    startMonth: '2026-12',
  },
  {
    id: 'p3',
    fullName: 'Luis Mejía',
    active: false,
    startMonth: '2026-12',
  },
  {
    id: 'p4',
    fullName: 'Pedro Marte',
    active: true,
    startMonth: '2027-01',
  },
];

const sampleTransactions: Transaction[] = [
  {
    id: 'init-1',
    type: 'initial_balance',
    amount: 6000,
    date: '2026-11-30',
    category: 'Saldo inicial',
    description: 'Saldo inicial de caja',
    createdByEmail: 'miki.inf.93@gmail.com',
    createdByName: 'Admin',
  },
  {
    id: 'tx-1',
    type: 'income',
    amount: 500,
    date: '2026-12-05',
    targetMonth: '2026-12',
    playerId: 'p1',
    playerName: 'Juan Pérez',
    category: 'Cuota mensual',
    description: 'Abono 1',
    createdByEmail: 'miki.inf.93@gmail.com',
    createdByName: 'Admin',
  },
  {
    id: 'tx-2',
    type: 'income',
    amount: 1500,
    date: '2026-12-12',
    targetMonth: '2026-12',
    playerId: 'p1',
    playerName: 'Juan Pérez',
    category: 'Cuota mensual',
    description: 'Completa cuota',
    createdByEmail: 'miki.inf.93@gmail.com',
    createdByName: 'Admin',
  },
  {
    id: 'tx-3',
    type: 'income',
    amount: 1000,
    date: '2026-12-14',
    targetMonth: '2026-12',
    playerId: 'p2',
    playerName: 'Carlos Díaz',
    category: 'Cuota mensual',
    description: 'Abono parcial',
    createdByEmail: 'miki.inf.93@gmail.com',
    createdByName: 'Admin',
  },
  {
    id: 'tx-4',
    type: 'expense',
    amount: 1200,
    date: '2026-12-15',
    category: 'Cancha',
    description: 'Alquiler práctica',
    createdByEmail: 'miki.inf.93@gmail.com',
    createdByName: 'Admin',
  },
];

describe('Reglas de fecha de corte mensual', () => {
  it('usa día 30 para meses regulares y último día para febrero (28 o 29)', () => {
    expect(getMonthCutoffDay('2026-12')).toBe(30);
    expect(getMonthCutoffDay('2027-01')).toBe(30);
    expect(getMonthCutoffDay('2027-02')).toBe(28);
    expect(getMonthCutoffDay('2028-02')).toBe(29);
  });

  it('determina correctamente si el corte está vigente, vence hoy o cerró', () => {
    const upcoming = getCutoffStatus('2026-12', new Date(2026, 11, 20));
    expect(upcoming.status).toBe('upcoming');
    expect(upcoming.daysDiff).toBe(10);

    const dueToday = getCutoffStatus('2026-12', new Date(2026, 11, 30));
    expect(dueToday.status).toBe('due_today');
    expect(dueToday.daysDiff).toBe(0);

    const passed = getCutoffStatus('2026-12', new Date(2026, 11, 31));
    expect(passed.status).toBe('passed');
    expect(passed.daysDiff).toBe(-1);
  });
});

describe('Cálculos de tesorería y pagos parciales', () => {
  it('suma el saldo inicial al balance global sin distorsionar las cuotas de diciembre', () => {
    const global = calculateGlobalSummary(sampleTransactions);
    expect(global.totalInitialBalance).toBe(6000);
    expect(global.totalIncome).toBe(3000);
    expect(global.totalExpenses).toBe(1200);
    expect(global.globalBalance).toBe(7800);

    const decSummary = calculateMonthSummary(
      '2026-12',
      samplePlayers,
      sampleTransactions,
      2000
    );
    // Solo p1 y p2 son activos en 2026-12 (p3 inactivo, p4 inicia en 2027-01)
    expect(decSummary.eligiblePlayersCount).toBe(2);
    expect(decSummary.expectedGoal).toBe(4000);
    expect(decSummary.duesCollected).toBe(3000);
    expect(decSummary.completionPct).toBe(75);
    expect(decSummary.monthExpenses).toBe(1200);
  });

  it('calcula estados Al día, Parcial y Pendiente correctamente', () => {
    const decSummary = calculateMonthSummary(
      '2026-12',
      samplePlayers,
      sampleTransactions,
      2000
    );

    const juan = decSummary.playerStatuses.find((s) => s.player.id === 'p1');
    const carlos = decSummary.playerStatuses.find((s) => s.player.id === 'p2');

    expect(juan?.contributed).toBe(2000);
    expect(juan?.pending).toBe(0);
    expect(juan?.status).toBe('Al día');

    expect(carlos?.contributed).toBe(1000);
    expect(carlos?.pending).toBe(1000);
    expect(carlos?.status).toBe('Parcial');
    expect(decSummary.totalPendingDues).toBe(1000);
  });

  it('respeta cuotas mensuales personalizadas por jugador en meta, pendiente y estado', () => {
    const playersWithCustom: Player[] = samplePlayers.map((p) =>
      p.id === 'p2' ? { ...p, customMonthlyFee: 1000 } : p
    );
    const decSummary = calculateMonthSummary(
      '2026-12',
      playersWithCustom,
      sampleTransactions,
      2000
    );

    const carlos = decSummary.playerStatuses.find((s) => s.player.id === 'p2');
    expect(carlos?.expectedFee).toBe(1000);
    expect(carlos?.pending).toBe(0);
    expect(carlos?.status).toBe('Al día');
    expect(decSummary.expectedGoal).toBe(3000);
    expect(decSummary.duesCollected).toBe(3000);
    expect(decSummary.totalPendingDues).toBe(0);
    expect(decSummary.completionPct).toBe(100);
  });

  it('construye la serie histórica desde noviembre 2026 con balance acumulado', () => {
    const series = buildMonthlySeries(
      samplePlayers,
      sampleTransactions,
      2000,
      new Date(2026, 11, 17)
    );

    expect(series.map((s) => s.monthKey)).toEqual(['2026-11', '2026-12']);
    expect(series[0].saldoInicial).toBe(6000);
    expect(series[0].balanceAcumulado).toBe(6000);
    expect(series[1].ingresos).toBe(3000);
    expect(series[1].egresos).toBe(1200);
    expect(series[1].balanceAcumulado).toBe(7800);
    expect(series[1].cumplimientoPct).toBe(75);
  });

  it('obtiene el historial y total histórico de un jugador', () => {
    const juanHistory = getPlayerHistoricalSummary('p1', sampleTransactions);
    expect(juanHistory.totalContributed).toBe(2000);
    expect(juanHistory.history).toHaveLength(2);
  });
});

describe('Generación de recordatorio por WhatsApp', () => {
  it('incluye únicamente los jugadores con saldo pendiente y el enlace a /tesoreria', () => {
    const decSummary = calculateMonthSummary(
      '2026-12',
      samplePlayers,
      sampleTransactions,
      2000
    );
    const msg = buildPendingWhatsAppMessage(
      decSummary,
      'https://titans.web.app',
      7800
    );

    expect(msg).toContain('Titans Flag Football — Recordatorio de Aportes (Diciembre 2026)');
    expect(msg).toContain('día 30');
    expect(msg).toContain('*Total actual en caja:* RD$ 7,800');
    expect(msg).toContain('Pagado del mes: RD$ 3,000 / RD$ 4,000 (75%)');
    expect(msg).toContain('Pendiente por cobrar del mes: RD$ 1,000');
    expect(msg).toContain('- Carlos Díaz: debe RD$ 1,000');
    expect(msg).not.toContain('Juan Pérez');
    expect(msg).toContain('https://titans.web.app/tesoreria');
    expect(buildWhatsAppShareUrl(msg)).toContain('https://wa.me/?text=');
  });

  it('confirma 100% de cumplimiento cuando no hay saldos pendientes', () => {
    const paidAll: Transaction[] = [
      ...sampleTransactions,
      {
        id: 'tx-5',
        type: 'income',
        amount: 1000,
        date: '2026-12-16',
        targetMonth: '2026-12',
        playerId: 'p2',
        playerName: 'Carlos Díaz',
        category: 'Cuota mensual',
        description: 'Completa',
        createdByEmail: 'miki.inf.93@gmail.com',
        createdByName: 'Admin',
      },
    ];
    const decSummary = calculateMonthSummary('2026-12', samplePlayers, paidAll, 2000);
    const msg = buildPendingWhatsAppMessage(decSummary, 'https://titans.web.app');
    expect(msg).toContain('100% de cumplimiento');
  });
});
