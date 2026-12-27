import { frameFor, indicator, keyOf, labelOf, offsetFor } from '../tabGeometry';
const tabs = [
  { title: 'Chat' },
  { title: 'Chat' },
  { id: 'inbox', title: 'Inbox', indicatorInset: 4 },
];
const frames = {
  [keyOf(tabs[0], 0)]: { x: 12, width: 60 },
  [keyOf(tabs[1], 1)]: { x: 80, width: 125 },
  [keyOf(tabs[2], 2)]: { x: 219, width: 90 },
};
test('uses actual positions and widths, including horizontal gaps and insets', () => {
  expect(indicator(tabs, frames, 320)).toEqual({
    inputRange: [0, 320, 640],
    left: [12, 80, 223],
    width: [60, 125, 82],
  });
  expect(indicator(tabs, frames, 540)?.inputRange).toEqual([0, 540, 1080]);
});
test('waits for real layouts and handles a single tab without interpolation', () => {
  expect(indicator([], frames, 320)).toBeNull();
  expect(indicator(tabs, {}, 320)).toBeNull();
  expect(indicator(tabs, frames, 0)).toBeNull();
  expect(indicator([tabs[0]], frames, 320)?.left).toEqual([12]);
  expect(frameFor(NaN, 100)).toBeNull();
  expect(frameFor(0, 0)).toBeNull();
  expect(frameFor(11, 33)).toEqual({ x: 11, width: 33 });
});
test('centers middle tabs and clamps both ends and non-overflowing layouts', () => {
  expect(offsetFor({ x: 4, width: 65 }, 200, 800)).toBe(0);
  expect(offsetFor({ x: 300, width: 160 }, 200, 800)).toBe(280);
  expect(offsetFor({ x: 720, width: 80 }, 200, 800)).toBe(600);
  expect(offsetFor({ x: 240, width: 33 }, 400, 300)).toBe(0);
});
test('bounds large insets and ignores invalid ones', () => {
  expect(indicator([{ ...tabs[2], indicatorInset: 200 }], frames, 300)?.width).toEqual([1]);
  expect(indicator([{ ...tabs[2], indicatorInset: NaN }], frames, 300)?.width).toEqual([90]);
});
test('retains identity on renames, distinguishes repeated labels and announces zero badges', () => {
  expect(keyOf(tabs[0], 0)).not.toEqual(keyOf(tabs[1], 1));
  expect(keyOf({ ...tabs[2], title: 'New' }, 0)).toBe(keyOf(tabs[2], 2));
  expect(labelOf({ badge: 0 }, 2)).toBe('Tab 3, 0');
  expect(
    labelOf({ title: 'New', badge: 3, badgeLabel: '3 unread', accessibilityLabel: 'Inbox' }, 1),
  ).toBe('Inbox, 3 unread');
});
