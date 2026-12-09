import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
export function getInitials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}
export function formatPercent(value, digits = 1) {
  if (value == null || !Number.isFinite(Number(value))) return '—';
  return `${(Number(value) * 100).toFixed(digits)}%`;
}
export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
/** Deterministic PRNG (mulberry32) so mock data is stable between reloads. */
export function seededRandom(seed) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
export function getUncertaintyLevel(value) {
  if (value < 0.08) return 'Low';
  if (value < 0.15) return 'Moderate';
  return 'High';
}
export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
export function fullName(p) {
  return `${p.firstName} ${p.lastName}`;
}
export function paginate(items, page, pageSize) {
  return items.slice((page - 1) * pageSize, page * pageSize);
}
export async function shareLink(title, path) {
  const url = `${window.location.origin}${path}`;
  if (navigator.share) {
    await navigator.share({ title, url });
    return 'shared';
  }
  await navigator.clipboard.writeText(url);
  return 'copied';
}
