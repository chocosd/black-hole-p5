import p5 from "p5";
import { Photon } from "./photon";

type Position = ReturnType<p5["createVector"]>;
type Circle = p5["circle"];
type Fill = p5["fill"];

export class Blackhole {
  public position: Position;
  public radius: number;
  public g: number;
  public c: number;
  public mass: number;
  public fill: Fill;
  public circle: Circle;
  public sketch: p5;

  constructor(
    sketch: p5,
    x: number,
    y: number,
    mass: number,
    g: number,
    c: number
  ) {
    this.sketch = sketch;
    this.position = sketch.createVector(x, y);
    this.fill = sketch.fill.bind(this);
    this.circle = sketch.circle.bind(this);
    this.mass = mass;
    this.g = g;
    this.c = c;

    this.radius = (2 * this.g * this.mass) / c ** 2;
  }

  public show(): void {
    this.sketch.ellipseMode(this.sketch.RADIUS);
    this.sketch.fill(0);
    this.sketch.noStroke();
    this.sketch.ellipse(this.position.x, this.position.y, this.radius);

    this.drawEventHorizon();
    this.drawAccrecionDisk();
    this.drawUnstablePhotonOrbit();
    this.drawCriticalImpactParameterLines();
  }
  public pull(photon: Photon, dt: number) {
    const radialVector = photon.position.copy().sub(this.position);
    const distanceFromCenter = radialVector.mag();

    if (distanceFromCenter < this.radius) {
      photon.stop();
      return;
    }

    if (photon.escaped) {
      return;
    }

    const outwardDirection = radialVector.copy().normalize();
    const velocityDirection = photon.velocity.copy().normalize();
    const outwardVelocityCosine = velocityDirection.dot(outwardDirection);
    // Impact parameter approximation for current state
    const crossProductZ =
      velocityDirection.x * outwardDirection.y -
      velocityDirection.y * outwardDirection.x;
    const impactParameter = Math.abs(distanceFromCenter * crossProductZ);
    const criticalImpactParameter = ((3 * Math.sqrt(3)) / 2) * this.radius;
    // If moving outward and impact parameter exceeds critical, escape
    if (
      outwardVelocityCosine > 0 &&
      impactParameter > criticalImpactParameter
    ) {
      photon.escape();
      return;
    }

    const pullForce = this.position.copy().sub(photon.position);

    const forceOfGravity = (this.g * this.mass) / distanceFromCenter ** 2;
    pullForce.setMag(forceOfGravity);

    // Update photon heading angle using curved spacetime-inspired adjustment
    const theta = pullForce.heading();
    let deltaTheta =
      -forceOfGravity * (dt / this.c) * this.sketch.sin(photon.theta - theta);
    const curvatureDenominator = this.sketch.abs(
      1.0 - this.radius / distanceFromCenter
    );
    if (curvatureDenominator > 1e-6) {
      deltaTheta /= curvatureDenominator;
    }
    photon.theta += deltaTheta;
    photon.velocity = p5.Vector.fromAngle(photon.theta);
    photon.velocity.setMag(this.c);
  }

  private drawAccrecionDisk(): void {
    const baseRadius = this.radius * 2.5;
    const maxThickness = 40;
    const layers = 40;
    this.sketch.push();
    this.sketch.blendMode(this.sketch.ADD);
    for (let i = 0; i < layers; i++) {
      const t = i / (layers - 1);
      const thickness = 4 + t * maxThickness;
      const alpha = Math.floor(15 + 50 * (1 - t));
      this.sketch.noFill();
      this.sketch.stroke(255, 150, 0, alpha);
      this.sketch.strokeWeight(thickness);
      this.sketch.circle(this.position.x, this.position.y, baseRadius + t * 20);
    }
    this.sketch.pop();
  }

  private drawUnstablePhotonOrbit(): void {
    const strokeWeight = 12;
    this.sketch.noFill();
    this.sketch.stroke(255, 125, 0);
    this.sketch.strokeWeight(12);
    this.sketch.circle(
      this.position.x,
      this.position.y,
      this.radius * 1.5 + strokeWeight / 2
    );
  }

  private drawEventHorizon(): void {
    const strokeWeight = 2;
    this.sketch.noFill();
    this.sketch.stroke(255, 30);
    this.sketch.strokeWeight(strokeWeight);
    this.sketch.circle(
      this.position.x,
      this.position.y,
      this.radius + strokeWeight / 2
    );
  }

  private drawCriticalImpactParameterLines(): void {
    // For parallel rays, critical impact parameter b_crit = 3*sqrt(3)/2 * r_s
    const bCrit = ((3 * Math.sqrt(3)) / 2) * this.radius;
    const yTop = this.position.y - bCrit;
    const yBottom = this.position.y + bCrit;
    this.sketch.noFill();
    this.sketch.stroke(0, 200, 0, 140);
    this.sketch.strokeWeight(1);
    this.sketch.line(0, yTop, this.sketch.width, yTop);
    this.sketch.line(0, yBottom, this.sketch.width, yBottom);
  }
}
