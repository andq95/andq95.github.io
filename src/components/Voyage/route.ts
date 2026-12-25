// Finds the way over the sea, so that the turtle can swim alone.

export interface Point { x: number; y: number }

const STEPS = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => [dx, dy])).filter(([dx, dy]) => dx || dy);
/** Close to land is possible, but the open sea is better. */
const SHORE = 8;

export class Sea {
  private readonly width: number;
  private readonly height: number;
  private readonly open: boolean[];

  constructor(rows: string[], private readonly tile: number, isLand: (letter: string) => boolean, rocks: Point[]) {
    this.width = rows[0].length;
    this.height = rows.length;
    this.open = rows.flatMap((row) => [...row].map((letter) => !isLand(letter)));
    for (const { x, y } of rocks) for (const dx of [-10, 10]) for (const dy of [-6, 6]) this.open[this.cellAt({ x: x + dx, y: y + dy })] = false;
  }

  isOpen(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.width && y < this.height && this.open[y * this.width + x];
  }

  /** The points to swim to, one after the other. The last one is as near to `to` as the sea allows. */
  route(from: Point, to: Point): Point[] {
    const start = this.nearestOpen(from), goal = this.nearestOpen(to), cost = new Map([[start, 0]]), before = new Map<number, number>();
    const queue = new Map([[start, 0]]);
    while (queue.size) {
      let cell = -1, best = Infinity;
      for (const [c, value] of queue) if (value < best) [cell, best] = [c, value];
      queue.delete(cell);
      if (cell === goal) break;
      const x = cell % this.width, y = Math.floor(cell / this.width);
      for (const [dx, dy] of STEPS) {
        if (!this.isOpen(x + dx, y + dy) || !this.isOpen(x + dx, y) || !this.isOpen(x, y + dy)) continue;
        const next = (y + dy) * this.width + x + dx, total = cost.get(cell)! + Math.hypot(dx, dy) + (this.isWide(x + dx, y + dy) ? 0 : SHORE);
        if (total >= (cost.get(next) ?? Infinity)) continue;
        cost.set(next, total);
        before.set(next, cell);
        queue.set(next, total + Math.hypot((goal % this.width) - x - dx, Math.floor(goal / this.width) - y - dy));
      }
    }
    if (!cost.has(goal)) return [];
    const cells = [goal];
    while (before.has(cells[0])) cells.unshift(before.get(cells[0])!);
    return this.straighten([from, ...cells.map((c) => this.middleOf(c))]).slice(1);
  }

  /** Leaves out the points that a straight line can skip, so that the turtle does not swim in stairs. */
  private straighten(points: Point[]): Point[] {
    const kept = [points[0]];
    for (let i = 0; i < points.length - 1; ) {
      let next = points.length - 1;
      while (next > i + 1 && !this.isClear(points[i], points[next])) next--;
      kept.push(points[next]);
      i = next;
    }
    return kept;
  }

  private isClear(a: Point, b: Point): boolean {
    const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 4);
    for (let i = 0; i <= steps; i++) {
      const cell = this.cellAt({ x: a.x + ((b.x - a.x) * i) / steps, y: a.y + ((b.y - a.y) * i) / steps });
      if (!this.isWide(cell % this.width, Math.floor(cell / this.width))) return false;
    }
    return true;
  }

  private isWide(x: number, y: number): boolean {
    return this.isOpen(x, y) && STEPS.every(([dx, dy]) => this.isOpen(x + dx, y + dy));
  }

  private cellAt({ x, y }: Point): number {
    const limit = (n: number, count: number) => Math.max(0, Math.min(count - 1, Math.floor(n / this.tile)));
    return limit(y, this.height) * this.width + limit(x, this.width);
  }

  private middleOf(cell: number): Point {
    return { x: ((cell % this.width) + 0.5) * this.tile, y: (Math.floor(cell / this.width) + 0.5) * this.tile };
  }

  private nearestOpen(point: Point): number {
    const own = this.cellAt(point);
    if (this.open[own]) return own;
    let best = own, distance = Infinity;
    this.open.forEach((open, cell) => {
      const middle = this.middleOf(cell), d = Math.hypot(middle.x - point.x, middle.y - point.y);
      if (open && d < distance) [best, distance] = [cell, d];
    });
    return best;
  }
}
