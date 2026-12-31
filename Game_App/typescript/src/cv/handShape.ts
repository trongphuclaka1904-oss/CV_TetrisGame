import model from './handShapeModel.json';
import type { Point3D } from './types';

/** Dáng bàn tay, chưa gắn với lệnh nào của game. OTHER là không thuộc bộ cử chỉ. */
export type HandShape = 'ONE' | 'TWO' | 'THREE' | 'FIST' | 'OPEN' | 'OTHER';

/** Chỉ số các điểm mốc của MediaPipe. */
const WRIST = 0;
const THUMB_IP = 3;
const THUMB_TIP = 4;
const INDEX_MCP = 5;
const MIDDLE_MCP = 9;
const PINKY_MCP = 17;
/** Cặp [khớp giữa, đầu ngón] của trỏ, giữa, áp út, út. */
const FINGERS = [
  [6, 8],
  [10, 12],
  [14, 16],
  [18, 20],
] as const;

/** Đầu ngón phải xa cổ tay hơn khớp giữa ít nhất 10% mới tính là duỗi. */
const EXTENDED_RATIO = 1.1;
/** Giữ kết quả của luật, trừ khi mô hình cho nó ít hơn mức này. Phải khớp với ml/train_landmarks.py. */
const RULE_SUPPORT = 0.1;

const MODEL_SHAPES = model.shapes as readonly HandShape[];
const SHAPE_BY_FINGERS: Record<string, HandShape> = { '1000': 'ONE', '1100': 'TWO', '1110': 'THREE', '0000': 'FIST' };

/**
 * Cách dùng luật: đếm ngón đang duỗi.
 * Với 1, 2, 3 ngón thì bỏ qua ngón cái, vì nhiều người không gập hẳn ngón này.
 * `aspect` là rộng/cao của khung hình, vì x và y được chuẩn hóa theo hai cạnh khác nhau.
 */
export function shapeByRules(points: readonly Point3D[], aspect = 1): HandShape {
  const distance = (a: number, b: number) =>
    Math.hypot((points[a]!.x - points[b]!.x) * aspect, points[a]!.y - points[b]!.y);
  const fingers = FINGERS.map(([pip, tip]) =>
    distance(tip, WRIST) > distance(pip, WRIST) * EXTENDED_RATIO ? '1' : '0',
  ).join('');
  // Ngón cái mở khi đầu ngón ở xa gốc ngón út hơn khớp của nó.
  if (fingers === '1111') return distance(THUMB_TIP, PINKY_MCP) > distance(THUMB_IP, PINKY_MCP) ? 'OPEN' : 'OTHER';
  return SHAPE_BY_FINGERS[fingers] ?? 'OTHER';
}

/**
 * Đưa mọi bàn tay về cùng vị trí, cỡ, hướng và cùng một bên, chỉ còn lại dáng tay:
 * gốc tọa độ ở cổ tay, lòng bàn tay hướng thẳng lên, ngón út luôn nằm bên phải.
 */
function normalize(points: readonly Point3D[], aspect: number): number[] {
  const wrist = points[WRIST]!;
  const moved = points.map(({ x, y }) => [(x - wrist.x) * aspect, y - wrist.y] as const);
  const [palmX, palmY] = moved[MIDDLE_MCP]!;
  const length = Math.max(Math.hypot(palmX, palmY), 1e-6);
  const [indexX, indexY] = moved[INDEX_MCP]!;
  const [pinkyX, pinkyY] = moved[PINKY_MCP]!;
  const size = Math.max(length, Math.hypot(indexX - pinkyX, indexY - pinkyY));
  const upX = palmX / length;
  const upY = palmY / length;
  const across = moved.map(([x, y]) => y * upX - x * upY);
  const along = moved.map(([x, y]) => x * upX + y * upY);
  const side = across[PINKY_MCP]! >= across[INDEX_MCP]! ? 1 : -1;
  return [...across.slice(1).map((value) => (value * side) / size), ...along.slice(1).map((value) => value / size)];
}

/** Mô hình hồi quy logistic học từ 13.500 bàn tay thật (ml/train_landmarks.py). Trả về xác suất của từng dáng tay. */
export function shapeProbabilities(points: readonly Point3D[], aspect = 1): Record<HandShape, number> {
  const features = normalize(points, aspect);
  const scores = model.weights.map((weights, shape) =>
    weights.reduce((sum, weight, i) => sum + weight * features[i]!, model.bias[shape]!),
  );
  const highest = Math.max(...scores);
  const raised = scores.map((score) => Math.exp(score - highest));
  const total = raised.reduce((sum, value) => sum + value, 0);
  return Object.fromEntries(MODEL_SHAPES.map((shape, i) => [shape, raised[i]! / total])) as Record<HandShape, number>;
}

/**
 * Kết hợp hai cách: luật chịu được tay xoay nghiêng, mô hình biết loại bàn tay không ra hiệu gì.
 * Luật được giữ, trừ khi mô hình gần như chắc chắn là luật sai.
 */
export function recognizeShape(points: readonly Point3D[], aspect = 1): HandShape {
  const byRules = shapeByRules(points, aspect);
  const chance = shapeProbabilities(points, aspect);
  if (byRules !== 'OTHER' && chance[byRules] >= RULE_SUPPORT) return byRules;
  return MODEL_SHAPES.reduce((best, shape) => (chance[shape] > chance[best] ? shape : best));
}
