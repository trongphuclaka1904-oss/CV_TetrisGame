export type CameraErrorCode = 'DENIED' | 'NOT_FOUND' | 'IN_USE' | 'UNSUPPORTED' | 'DISCONNECTED' | 'UNKNOWN';

export class CameraError extends Error {
  constructor(readonly code: CameraErrorCode, options?: ErrorOptions) {
    super(`Camera error: ${code}`, options);
  }
}

const CODE_BY_NAME: Record<string, CameraErrorCode> = {
  NotAllowedError: 'DENIED',
  SecurityError: 'DENIED',
  NotFoundError: 'NOT_FOUND',
  OverconstrainedError: 'NOT_FOUND',
  NotReadableError: 'IN_USE',
  AbortError: 'IN_USE',
};

/** Xin quyền và mở webcam. Mọi lỗi được quy về `CameraError`. */
export async function openCamera(): Promise<MediaStream> {
  // Trình duyệt ẩn mediaDevices khi trang không chạy trên HTTPS hoặc localhost.
  if (!navigator.mediaDevices?.getUserMedia) throw new CameraError('UNSUPPORTED');
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 }, facingMode: 'user' },
    });
  } catch (cause) {
    const name = cause instanceof Error ? cause.name : '';
    throw new CameraError(CODE_BY_NAME[name] ?? 'UNKNOWN', { cause });
  }
}

export function closeCamera(stream: MediaStream): void {
  stream.getTracks().forEach((track) => track.stop());
}
