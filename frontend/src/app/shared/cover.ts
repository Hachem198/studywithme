const PALETTES = ['#481a54', '#730394', '#5c2d6e', '#3d2454'];

export function coverGradient(id: string): string {
  const index = Math.abs(Number(id) || 0) % PALETTES.length;
  return `linear-gradient(145deg, ${PALETTES[index]}, #1a1d21)`;
}

export function initials(value: string): string {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  const letters = (parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '');
  return letters.toUpperCase() || '?';
}
