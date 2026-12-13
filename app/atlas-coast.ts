/** Integrate a short release in radians. A new gesture discards the old
 * velocity, including when a second finger turns a drag into a pinch. */
export class AtlasCoast {
  private last = 0;
  private yaw = 0;
  private pitch = 0;
  private remaining = 0;

  reset(now = 0) {
    this.last = now;
    this.yaw = this.pitch = this.remaining = 0;
  }

  track(dx: number, dy: number, now: number) {
    const dt = Math.max(0.004, (now - this.last) / 1000);
    this.last = now;
    const rate = Math.min(0.004 / dt, 1.5 / Math.max(1, Math.hypot(dx, dy)));
    const mix = 1 - Math.exp(-dt * 30);
    this.yaw += (-dx * rate - this.yaw) * mix;
    this.pitch += (dy * rate - this.pitch) * mix;
  }

  release(now: number) {
    if (now - this.last > 75 || Math.hypot(this.yaw, this.pitch) < 0.05)
      this.reset();
    else this.remaining = 0.36;
  }

  advance(delta: number) {
    if (this.remaining <= 0) return;
    const step = Math.min(this.remaining, Math.max(0, delta));
    const decay = Math.exp(-step * 12);
    const integral = (1 - decay) / 12;
    const turn = { yaw: this.yaw * integral, pitch: this.pitch * integral };
    this.yaw *= decay;
    this.pitch *= decay;
    this.remaining -= step;
    return turn;
  }
}
