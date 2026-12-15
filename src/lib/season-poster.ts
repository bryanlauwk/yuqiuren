import { awardLeaders, type SeasonSummary } from './season-wrap';

/** Render from season data locally; no uploads or remote image dependencies. */
export async function createSeasonPoster(summary: SeasonSummary, zh: boolean): Promise<Blob> {
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = 1080; canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  const styles = getComputedStyle(document.documentElement);
  const ink = `hsl(${styles.getPropertyValue('--wrap-ink')})`;
  const lime = `hsl(${styles.getPropertyValue('--wrap-lime')})`;
  const paper = `hsl(${styles.getPropertyValue('--wrap-paper')})`;
  ctx.fillStyle = ink; ctx.fillRect(0, 0, 1080, 1350);
  ctx.strokeStyle = lime; ctx.lineWidth = 50;
  ctx.beginPath(); ctx.arc(1020, 170, 230, 0, Math.PI * 2); ctx.stroke();
  const text = (value: string, x: number, y: number, size: number, color = paper, display = false, maxWidth = 940) => {
    ctx.fillStyle = color;
    ctx.font = `${display ? '400' : '800'} ${size}px ${display ? 'Anton' : '"Plus Jakarta Sans"'}, system-ui, sans-serif`;
    ctx.fillText(value, x, y, maxWidth);
  };
  text('羽球人 / YUQIUREN', 70, 90, 26, lime);
  text(String(summary.year), 65, 280, 172, paper, true);
  text('WRAPPED', 65, 425, 145, lime, true);
  text(`${summary.matches} ${zh ? '场比赛' : 'MATCHES'}  /  ${summary.players.length} ${zh ? '位球员' : 'PLAYERS'}`, 70, 495, 30);
  summary.players.slice(0, 5).forEach((player, i) => {
    const y = 600 + i * 106;
    text(String(i + 1).padStart(2, '0'), 70, y, 44, lime, true, 80);
    text(player.name, 165, y, 36, paper, false, 620);
    ctx.textAlign = 'right'; text(String(player.points), 1005, y, 48, lime, true, 160); ctx.textAlign = 'left';
    ctx.strokeStyle = paper; ctx.globalAlpha = 0.2; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(70, y + 30); ctx.lineTo(1010, y + 30); ctx.stroke(); ctx.globalAlpha = 1;
  });
  const streak = awardLeaders(summary.players, 'longest_streak')[0]?.longest_streak ?? 0;
  const played = awardLeaders(summary.players, 'played')[0]?.played ?? 0;
  text(`${zh ? '最长连冠' : 'LONGEST STREAK'}  ${streak}   /   ${zh ? '最高出赛' : 'MOST MATCHES'}  ${played}`, 70, 1170, 30, lime);
  text(`${zh ? '收官' : 'THROUGH'} ${summary.final_date}`, 70, 1235, 23);
  text('www.yuqiuren.fun', 70, 1290, 25, lime);
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Poster unavailable')), 'image/png'));
}

export async function deliverSeasonPoster(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: blob.type });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: filename }); return; }
    catch (error) { if ((error as DOMException).name === 'AbortError') return; }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = filename;
  document.body.appendChild(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}