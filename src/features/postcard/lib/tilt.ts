// Each frame closes this share of the gap to the pointer: slow enough to feel weighted, quick enough to follow.
const TILT_FOLLOW = 0.14
const TILT_SETTLED = 0.001

export type TiltState = { x: number; y: number; targetX: number; targetY: number; frame: number }

export const clamp = (value: number) => Math.max(-1, Math.min(1, value))

type Box = { left: number; top: number; width: number; height: number }

export function pointerToTilt(clientX: number, clientY: number, rect: Box) {
  return {
    x: clamp(((clientX - rect.left) / rect.width) * 2 - 1),
    y: clamp(((clientY - rect.top) / rect.height) * 2 - 1),
  }
}

export function stepTilt(state: TiltState) {
  state.x += (state.targetX - state.x) * TILT_FOLLOW
  state.y += (state.targetY - state.y) * TILT_FOLLOW
  const settled = Math.abs(state.targetX - state.x) < TILT_SETTLED && Math.abs(state.targetY - state.y) < TILT_SETTLED
  if (settled) {
    state.x = state.targetX
    state.y = state.targetY
  }
  return settled
}
