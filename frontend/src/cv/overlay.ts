import type { HandDetectionSnapshot, Point3D } from './types';

/** Các đoạn nối 21 điểm mốc thành khung bàn tay. */
const CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
] as const;

const LEFT_COLOR = '#F2B84B';
const RIGHT_COLOR = '#62D0C3';

function drawHand(ctx: CanvasRenderingContext2D, points: readonly Point3D[], color: string): void {
  if (points.length === 0) return;
  const { width, height } = ctx.canvas;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width / 200;
  ctx.beginPath();
  for (const [from, to] of CONNECTIONS) {
    ctx.moveTo(points[from]!.x * width, points[from]!.y * height);
    ctx.lineTo(points[to]!.x * width, points[to]!.y * height);
  }
  ctx.stroke();
  for (const { x, y } of points) {
    ctx.beginPath();
    ctx.arc(x * width, y * height, width / 120, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Vẽ điểm mốc của hai tay. Tọa độ snapshot đã lật gương sẵn. `null` là xóa sạch. */
export function drawHands(canvas: HTMLCanvasElement, snapshot: HandDetectionSnapshot | null): void {
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!snapshot) return;
  drawHand(ctx, snapshot.leftHand.landmarks, LEFT_COLOR);
  drawHand(ctx, snapshot.rightHand.landmarks, RIGHT_COLOR);
}
