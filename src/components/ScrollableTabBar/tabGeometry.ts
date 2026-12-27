export type Frame = { x: number; width: number };
type Descriptor = {
  id?: string;
  title?: string;
  badge?: string | number;
  accessibilityLabel?: string;
  badgeLabel?: string;
  indicatorInset?: number;
};

export function keyOf(tab: Descriptor, page: number) {
  const id = tab.id?.trim();
  return id ? 'key:' + id : 'page:' + page + ':' + (tab.title || '');
}

export function labelOf(tab: Descriptor, page: number) {
  const title = tab.accessibilityLabel?.trim() || tab.title?.trim() || 'Tab ' + (page + 1);
  const badge = tab.badgeLabel?.trim() || String(tab.badge ?? '').trim();
  return badge ? title + ', ' + badge : title;
}

export function frameFor(x: number, width: number): Frame | null {
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(x)) return null;
  return { x, width };
}

export function offsetFor(frame: Frame, viewport: number, content: number) {
  if (viewport <= 0 || content <= 0) return 0;
  const center = frame.x + (frame.width - viewport) / 2;
  return Math.min(Math.max(0, content - viewport), Math.max(0, center));
}

export function indicator(tabs: Descriptor[], frames: Record<string, Frame>, viewport: number) {
  if (!tabs.length || viewport <= 0) return null;
  const inputRange: number[] = [],
    left: number[] = [],
    width: number[] = [];
  for (let page = 0; page < tabs.length; page++) {
    const tab = tabs[page];
    const frame = frames[keyOf(tab, page)];
    if (!frame) return null;
    const desired = tab.indicatorInset ?? 0;
    const safeInset = Number.isFinite(desired) ? Math.max(0, desired) : 0;
    const inset = Math.min(safeInset, Math.max(0, (frame.width - 1) / 2));
    inputRange.push(page * viewport);
    left.push(frame.x + inset);
    width.push(frame.width - 2 * inset);
  }
  return { inputRange, left, width };
}
