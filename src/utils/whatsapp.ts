import type { MonthSummary } from '../types';
import { formatCurrency, formatMonthLabel } from './format';
import { getMonthCutoffDay } from './treasury';

export function buildPendingWhatsAppMessage(
  monthSummary: MonthSummary,
  originUrl: string,
  globalBalance?: number
): string {
  const monthLabel = formatMonthLabel(monthSummary.monthKey);
  const cutoffDay = getMonthCutoffDay(monthSummary.monthKey);
  const pendingPlayers = monthSummary.playerStatuses.filter((p) => p.pending > 0);
  const treasuryUrl = `${originUrl.replace(/\/$/, '')}/tesoreria`;

  const lines: string[] = [
    `*Titans Flag Football — Recordatorio de Aportes (${monthLabel})*`,
    `Fecha límite de corte: día ${cutoffDay} del mes.`,
    '',
  ];

  if (typeof globalBalance === 'number') {
    lines.push(`*Total actual en caja:* ${formatCurrency(globalBalance)}`);
  }

  if (monthSummary.eligiblePlayersCount === 0) {
    lines.push('Aún no hay jugadores activos registrados en el roster para este mes.');
  } else {
    lines.push(
      `Pagado del mes: ${formatCurrency(monthSummary.duesCollected)} / ${formatCurrency(monthSummary.expectedGoal)} (${monthSummary.completionPct.toFixed(0)}%)`
    );
    lines.push(
      `Pendiente por cobrar del mes: ${formatCurrency(monthSummary.totalPendingDues)}`
    );
    lines.push('');

    if (pendingPlayers.length === 0) {
      lines.push(
        '¡Excelente trabajo equipo! Todos los jugadores activos están al día (100% de cumplimiento en este mes).'
      );
    } else {
      lines.push('Jugadores con saldo pendiente este mes:');
      for (const item of pendingPlayers) {
        lines.push(`- ${item.player.fullName}: debe ${formatCurrency(item.pending)}`);
      }
    }
  }

  lines.push('');
  lines.push(
    `Consulta el resumen y los movimientos en tiempo real aquí: ${treasuryUrl}`
  );
  lines.push(
    '_(Requiere iniciar sesión con tu cuenta de Google autorizada — modo solo lectura)_'
  );

  return lines.join('\n');
}

export function buildWhatsAppShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
