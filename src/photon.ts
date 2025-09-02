import p5 from "p5";

export class Photon {
  public sketch: p5;
  public position: ReturnType<p5["createVector"]>;
  public velocity: ReturnType<p5["createVector"]>;
  public historyPositions: ReturnType<p5["createVector"]>[] = [];
  public stopped = false;
  public escaped = false;
  public speedOfLight: number;
  public theta: number;
  public rgbColor: { r: number; g: number; b: number };

  constructor(sketch: p5, x: number, y: number, speedOfLight: number) {
    this.sketch = sketch;
    this.position = sketch.createVector(x, y);
    this.velocity = sketch.createVector(-speedOfLight, 0);
    this.speedOfLight = speedOfLight;
    this.theta = this.velocity.heading();
    this.rgbColor = { r: 255, g: 255, b: 255 };
  }

  public show(): void {
    const Sketch = this.sketch;
    Sketch.push();
    Sketch.blendMode(Sketch.ADD);
    Sketch.strokeWeight(4);
    Sketch.stroke(this.rgbColor.r, this.rgbColor.g, this.rgbColor.b, 220);
    Sketch.point(this.position.x, this.position.y);
    Sketch.pop();

    this.drawPhotonHistoryTrail();
  }

  public update(deltaTimeStep: number): void {
    if (this.stopped) return;

    // Maintain constant speed c regardless of forces already applied
    this.velocity.setMag(this.speedOfLight);

    if (this.sketch.frameCount % 3 === 0) {
      this.historyPositions.push(this.position.copy());
    }

    this.position.add(this.velocity.copy().mult(deltaTimeStep));

    const maxTrailLength = 240;
    if (this.historyPositions.length > maxTrailLength) {
      this.historyPositions.splice(
        0,
        this.historyPositions.length - maxTrailLength
      );
    }
  }

  public stop() {
    this.stopped = true;
  }

  public escape() {
    this.escaped = true;
  }

  private drawPhotonHistoryTrail(): void {
    const Sketch = this.sketch;
    if (this.historyPositions.length < 2) return;

    Sketch.push();
    Sketch.noFill();
    Sketch.blendMode(Sketch.ADD);

    for (
      let segmentIndex = 1;
      segmentIndex < this.historyPositions.length;
      segmentIndex++
    ) {
      const previous = this.historyPositions[segmentIndex - 1];
      const current = this.historyPositions[segmentIndex];
      const normalizedIndex = segmentIndex / (this.historyPositions.length - 1);
      const alpha = Math.max(30, Math.floor(normalizedIndex * 220));
      const strokeWidth = 1 + normalizedIndex * 3;
      Sketch.strokeWeight(strokeWidth);
      Sketch.stroke(this.rgbColor.r, this.rgbColor.g, this.rgbColor.b, alpha);
      Sketch.line(previous.x, previous.y, current.x, current.y);
    }

    Sketch.pop();
  }
}
