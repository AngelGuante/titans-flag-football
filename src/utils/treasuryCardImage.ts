import type { MonthSummary } from '../types';
import { formatCurrency, formatMonthLabel } from './format';
import { getMonthCutoffDay } from './treasury';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function generateTreasuryCardPng(params: {
  globalBalance: number;
  monthSummary: MonthSummary;
}): Promise<string> {
  const { globalBalance, monthSummary } = params;
  const width = 1200;
  const height = 675;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Fondo principal #0A0A0A
  ctx.fillStyle = '#0A0A0A';
  ctx.fillRect(0, 0, width, height);

  // Halo sutil carmesí arriba a la derecha
  const glow = ctx.createRadialGradient(980, 110, 20, 980, 110, 420);
  glow.addColorStop(0, 'rgba(200, 30, 43, 0.22)');
  glow.addColorStop(1, 'rgba(200, 30, 43, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Tarjeta interior #141414 con borde #262626
  const pad = 44;
  drawRoundedRect(ctx, pad, pad, width - pad * 2, height - pad * 2, 24);
  ctx.fillStyle = '#141414';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#262626';
  ctx.stroke();

  // Línea superior carmesí
  drawRoundedRect(ctx, pad, pad, width - pad * 2, 6, 3);
  ctx.fillStyle = '#C81E2B';
  ctx.fill();

  // Logotipo
  const logo = await loadImage('/logo-titans.jpeg');
  if (logo) {
    ctx.save();
    drawRoundedRect(ctx, 88, 86, 84, 84, 14);
    ctx.clip();
    ctx.drawImage(logo, 88, 86, 84, 84);
    ctx.restore();
  }

  // Encabezado
  const textX = logo ? 192 : 88;
  ctx.fillStyle = '#C81E2B';
  ctx.font = '700 18px Inter, system-ui, sans-serif';
  ctx.fillText('RESUMEN DE TESORERÍA', textX, 114);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 32px Inter, system-ui, sans-serif';
  ctx.fillText('TITANS FLAG FOOTBALL', textX, 154);

  // Etiqueta del mes a la derecha
  const monthLabel = formatMonthLabel(monthSummary.monthKey).toUpperCase();
  ctx.textAlign = 'right';
  ctx.fillStyle = '#A3A3A3';
  ctx.font = '600 18px Inter, system-ui, sans-serif';
  ctx.fillText(monthLabel, width - 88, 128);
  ctx.fillStyle = '#737373';
  ctx.font = '500 16px Inter, system-ui, sans-serif';
  ctx.fillText(
    `Corte día ${getMonthCutoffDay(monthSummary.monthKey)}`,
    width - 88,
    156
  );
  ctx.textAlign = 'left';

  // Bloque principal: Balance actual en caja
  drawRoundedRect(ctx, 88, 206, width - 176, 178, 18);
  ctx.fillStyle = '#1B1B1B';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#2E2E2E';
  ctx.stroke();

  ctx.fillStyle = '#A3A3A3';
  ctx.font = '700 18px Inter, system-ui, sans-serif';
  ctx.fillText('TOTAL ACTUAL EN CAJA', 124, 256);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 72px Inter, system-ui, sans-serif';
  ctx.fillText(formatCurrency(globalBalance), 124, 344);

  // 3 columnas inferiores: Pagado / Pendiente / Meta
  const boxY = 414;
  const boxH = 148;
  const gap = 22;
  const totalW = width - 176;
  const boxW = (totalW - gap * 2) / 3;

  const cards = [
    {
      label: 'PAGADO DEL MES',
      value: formatCurrency(monthSummary.duesCollected),
      sub: `${monthSummary.completionPct.toFixed(0)}% completado`,
      color: '#34D399',
    },
    {
      label: 'PENDIENTE POR COBRAR',
      value: formatCurrency(monthSummary.totalPendingDues),
      sub: `${
        monthSummary.playerStatuses.filter((p) => p.pending > 0).length
      } jugadores con saldo`,
      color: '#FCA5A5',
    },
    {
      label: 'META DEL MES',
      value: formatCurrency(monthSummary.expectedGoal),
      sub: `${monthSummary.eligiblePlayersCount} jugadores activos`,
      color: '#FFFFFF',
    },
  ];

  cards.forEach((c, idx) => {
    const x = 88 + idx * (boxW + gap);
    drawRoundedRect(ctx, x, boxY, boxW, boxH, 16);
    ctx.fillStyle = '#181818';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#262626';
    ctx.stroke();

    ctx.fillStyle = '#A3A3A3';
    ctx.font = '700 15px Inter, system-ui, sans-serif';
    ctx.fillText(c.label, x + 26, boxY + 42);

    ctx.fillStyle = c.color;
    ctx.font = '800 36px Inter, system-ui, sans-serif';
    ctx.fillText(c.value, x + 26, boxY + 94);

    ctx.fillStyle = '#737373';
    ctx.font = '500 15px Inter, system-ui, sans-serif';
    ctx.fillText(c.sub, x + 26, boxY + 126);
  });

  // Pie de imagen
  ctx.fillStyle = '#737373';
  ctx.font = '500 15px Inter, system-ui, sans-serif';
  ctx.fillText(
    'Santo Domingo · República Dominicana · Fuerza · Disciplina · Liderazgo',
    88,
    602
  );

  return canvas.toDataURL('image/png');
}
