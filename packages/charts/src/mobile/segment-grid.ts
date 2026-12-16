/** Fill cells in reading order. Rounding cumulative boundaries keeps the total exact. */
export function segmentGrid(parts: number[], columns: number, rows: number) {
  const count = columns * rows;
  const total = parts.reduce((sum, part) => sum + part, 0);
  const cells: number[] = [];
  if (!total) return cells;
  let cumulative = 0;
  parts.forEach((part, index) => {
    cumulative += part;
    const end = Math.round((cumulative / total) * count);
    while (cells.length < end) cells.push(index);
  });
  return cells;
}
