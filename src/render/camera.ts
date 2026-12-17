import { PerspectiveCamera, MathUtils } from 'three';

/**
 * Yaw/pitch look controller for a camera fixed at the origin (Notion Phase 0 · 01 alternative
 * to OrbitControls). Zoom changes FOV; the camera never leaves the centre.
 */
export class LookControls {
  yaw = 0; // radians, 0 = looking North (−Z)
  pitch = 0.35;
  private targetYaw = this.yaw;
  private targetPitch = this.pitch;
  private targetFov: number;
  private dragging = false;
  private lastX = 0;
  private lastY = 0;

  constructor(
    private camera: PerspectiveCamera,
    private el: HTMLElement,
    private onChange: () => void,
  ) {
    this.targetFov = camera.fov;
    el.addEventListener('pointerdown', this.down);
    window.addEventListener('pointermove', this.move);
    window.addEventListener('pointerup', this.up);
    el.addEventListener('wheel', this.wheel, { passive: false });
  }

  private down = (e: PointerEvent) => {
    this.dragging = true;
    this.lastX = e.clientX;
    this.lastY = e.clientY;
  };
  private up = () => (this.dragging = false);
  private move = (e: PointerEvent) => {
    if (!this.dragging) return;
    const k = (this.camera.fov * MathUtils.DEG2RAD) / this.el.clientHeight;
    this.targetYaw += (e.clientX - this.lastX) * k;
    this.targetPitch = MathUtils.clamp(this.targetPitch + (e.clientY - this.lastY) * k, -1.5, 1.5);
    this.lastX = e.clientX;
    this.lastY = e.clientY;
    this.onChange();
  };
  private wheel = (e: WheelEvent) => {
    e.preventDefault();
    this.targetFov = MathUtils.clamp(this.targetFov * Math.exp(e.deltaY * 0.001), 5, 100);
    this.onChange();
  };

  /** Point the view at an azimuth (0 = N, 90 = E) and altitude, degrees. Immediate, no damping. */
  lookAt(azDeg: number, altDeg: number, fovDeg?: number) {
    this.yaw = this.targetYaw = -azDeg * MathUtils.DEG2RAD;
    this.pitch = this.targetPitch = MathUtils.clamp(altDeg * MathUtils.DEG2RAD, -1.5, 1.5);
    if (fovDeg) {
      this.camera.fov = this.targetFov = fovDeg;
      this.camera.updateProjectionMatrix();
    }
    this.onChange();
  }

  /** Exponential damping. Returns true while still moving. */
  update(dt: number): boolean {
    const a = 1 - Math.exp(-dt * 12);
    this.yaw += (this.targetYaw - this.yaw) * a;
    this.pitch += (this.targetPitch - this.pitch) * a;
    const fov = this.camera.fov + (this.targetFov - this.camera.fov) * a;
    if (fov !== this.camera.fov) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    return (
      Math.abs(this.targetYaw - this.yaw) > 1e-5 ||
      Math.abs(this.targetPitch - this.pitch) > 1e-5 ||
      Math.abs(this.targetFov - this.camera.fov) > 1e-3
    );
  }

  dispose() {
    this.el.removeEventListener('pointerdown', this.down);
    window.removeEventListener('pointermove', this.move);
    window.removeEventListener('pointerup', this.up);
    this.el.removeEventListener('wheel', this.wheel);
  }
}
