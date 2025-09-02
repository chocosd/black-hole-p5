import p5 from "p5";

export class Starfield {
  private Sketch: p5;
  private width: number;
  private height: number;

  private stars: {
    x: number;
    y: number;
    size: number;
    baseAlpha: number;
    phase: number;
    twinkleSpeed: number;
    r: number;
    g: number;
    b: number;
  }[] = [];

  constructor(sketch: p5, width: number, height: number) {
    this.Sketch = sketch;
    this.width = width;
    this.height = height;
    this.generateAllLayers();
  }

  // Optional utility if caller wants to regenerate stars for a new size
  resize(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.generateAllLayers();
  }

  draw(frameCount: number) {
    // Deep space backdrop (solid)
    this.Sketch.background(5, 6, 18);

    // Stars (twinkling points)
    this.Sketch.push();
    this.Sketch.blendMode(this.Sketch.SCREEN);
    this.Sketch.noFill();
    for (const star of this.stars) {
      const alpha =
        star.baseAlpha *
        (0.55 + 0.45 * Math.sin(frameCount * star.twinkleSpeed + star.phase));
      this.Sketch.stroke(star.r, star.g, star.b, alpha);
      this.Sketch.strokeWeight(star.size);
      this.Sketch.point(star.x, star.y);
    }
    this.Sketch.pop();

    // Subtle vignette to pull eyes to center
    this.drawVignette();
  }

  private generateAllLayers() {
    this.generateStarLayer();
  }

  private generateStarLayer() {
    const starCount = Math.floor((this.width * this.height) / 6000); // density
    this.stars = [];
    for (let index = 0; index < starCount; index++) {
      const x = Math.random() * this.width;
      const y = Math.random() * this.height;
      const size = 1 + Math.random() * 2.2;
      const baseAlpha = 120 + Math.random() * 135; // 0..255
      const phase = Math.random() * Math.PI * 2;
      const twinkleSpeed = 0.02 + Math.random() * 0.05;
      // Mostly cool white with a hint of blue/yellow variation
      const tint = Math.random();
      const r = 200 + Math.floor(40 * (1 - tint));
      const g = 210 + Math.floor(30 * (1 - Math.abs(0.5 - tint)));
      const b = 220 + Math.floor(40 * tint);
      this.stars.push({ x, y, size, baseAlpha, phase, twinkleSpeed, r, g, b });
    }
  }

  // Nebula layer removed per request

  private drawVignette() {
    const Sketch = this.Sketch;
    Sketch.push();
    Sketch.noFill();
    Sketch.blendMode(Sketch.MULTIPLY);

    const maximumRadius = Math.hypot(this.width, this.height) * 0.55;
    const centerX = this.width * 0.5;
    const centerY = this.height * 0.5;

    const vignetteRings = 24;
    for (let ringIndex = 0; ringIndex < vignetteRings; ringIndex++) {
      const normalizedRing = ringIndex / (vignetteRings - 1);
      const radius = maximumRadius * (0.65 + 0.35 * normalizedRing);
      const alpha = 8 + 22 * normalizedRing;
      Sketch.stroke(0, 0, 0, alpha);
      Sketch.strokeWeight(60);
      Sketch.ellipse(centerX, centerY, radius);
    }

    Sketch.pop();
  }
}
