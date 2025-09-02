import p5 from "p5";

export class Photon {
  public sketch: p5;
  public position: ReturnType<p5["createVector"]>;
  public velocity: ReturnType<p5["createVector"]>;
  public history: ReturnType<p5["createVector"]>[] = [];
  public stopped: boolean = false;
  public escaped: boolean = false;
  public c: number;
  public theta: number;
  public color: { r: number; g: number; b: number };

  constructor(sketch: p5, x: number, y: number, c: number) {
    this.sketch = sketch;
    this.position = sketch.createVector(x, y);
    this.velocity = sketch.createVector(-c, 0);
    this.c = c;
    this.theta = this.velocity.heading();
    this.color = { r: 255, g: 255, b: 255 };
  }

  public show(): void {
    this.sketch.strokeWeight(4);
    this.sketch.stroke(this.color.r, this.color.g, this.color.b);
    this.sketch.point(this.position.x, this.position.y);

    this.drawPhotonHistoryTrail();
  }

  public update(deltaTimeStep: number): void {
    if (this.stopped) {
      return;
    }

    // Maintain constant speed c regardless of forces already applied
    this.velocity.setMag(this.c);

    if (this.sketch.frameCount % 4 === 0) {
      this.history.push(this.position.copy());
    }

    const deltaVelocity = this.calculateDeltaVelocity(deltaTimeStep);

    this.position.add(deltaVelocity);

    if (this.history.length > 200) {
      this.history.splice(0, 1);
    }
  }

  public stop() {
    this.stopped = true;
  }

  public escape() {
    this.escaped = true;
  }

  private calculateDeltaVelocity(
    deltaTimeStep: number
  ): ReturnType<p5["createVector"]> {
    return this.velocity.copy().mult(deltaTimeStep);
  }

  private drawPhotonHistoryTrail(): void {
    if (this.history.length < 2) {
      return;
    }

    this.sketch.noFill();

    this.history.forEach((position, index) => {
      const prev = this.history[index - 1] ?? position;
      const curr = position;
      const t = index / (this.history.length - 1);
      const alpha = Math.max(10, Math.floor(t * 255));
      const minWidth = 1;
      const maxWidth = 3;
      const width = minWidth + t * (maxWidth - minWidth);
      this.sketch.strokeWeight(width);
      this.sketch.stroke(this.color.r, this.color.g, this.color.b, alpha);
      this.sketch.line(prev.x, prev.y, curr.x, curr.y);
    });
  }
}
