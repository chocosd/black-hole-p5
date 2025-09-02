import p5 from "p5";
import { Photon } from "./photon";

type PositionVector = ReturnType<p5["createVector"]>;

export class Blackhole {
  public position: PositionVector;
  public schwarzschildRadius: number; // r_s = 2GM/c^2 (simulation units)
  public gravitationalConstant: number;
  public speedOfLight: number;
  public mass: number;
  public sketch: p5;

  // Visual knobs
  private diskTiltFactor = 0.55; // 0..1 (1 is flat line)
  private diskRotationAngle = -0.35; // radians (rotate the disk)
  private showDebugGuides = false; // toggles b_crit lines
  // Brightness controls (increase to brighten, decrease to dim)
  private haloAlphaScale = 1.25; // affects gravitational halo
  private photonSphereAlphaScale = 4; // affects orange photon sphere
  private diskAlphaScale = 2.15; // affects accretion disk glow

  constructor(
    sketch: p5,
    x: number,
    y: number,
    mass: number,
    gravitationalConstant: number,
    speedOfLight: number
  ) {
    this.sketch = sketch;
    this.position = sketch.createVector(x, y);
    this.mass = mass;
    this.gravitationalConstant = gravitationalConstant;
    this.speedOfLight = speedOfLight;

    this.schwarzschildRadius =
      (2 * this.gravitationalConstant * this.mass) / this.speedOfLight ** 2;
  }

  public setPosition(x: number, y: number) {
    this.position.set(x, y);
  }

  public show(): void {
    const Sketch = this.sketch;
    Sketch.push();
    Sketch.translate(this.position.x, this.position.y);

    // Event horizon (absolute black disc)
    Sketch.noStroke();
    Sketch.fill(0);
    Sketch.ellipseMode(Sketch.RADIUS);
    Sketch.ellipse(0, 0, this.schwarzschildRadius);

    // Gravitational glow (soft halo, reduced intensity)
    Sketch.push();
    Sketch.blendMode(Sketch.ADD);
    Sketch.noFill();
    const numberOfGlowLayers = 26;

    for (let layerIndex = 0; layerIndex < numberOfGlowLayers; layerIndex++) {
      const normalizedLayer = layerIndex / (numberOfGlowLayers - 1);
      const radius =
        this.schwarzschildRadius * (1 + 0.2 + normalizedLayer * 0.9);
      const alpha = Math.floor(
        50 * (1 - normalizedLayer) * this.haloAlphaScale
      );

      Sketch.stroke(
        200 + 55 * (1 - normalizedLayer),
        220 - 80 * normalizedLayer,
        255 - 140 * normalizedLayer,
        alpha
      );
      Sketch.strokeWeight(1 + 3 * (1 - normalizedLayer));
      Sketch.ellipse(0, 0, radius);
    }
    Sketch.pop();

    // Photon sphere (r = 1.5 * r_s)
    this.drawPhotonSphere();

    // Accretion disk (inclined ellipse with Doppler beaming)
    this.drawAccretionDisk();

    // Optional debug: critical impact parameter lines in world space
    if (this.showDebugGuides) {
      Sketch.pop(); // exit translated space for guides
      this.drawCriticalImpactParameterLines();
      return;
    }

    Sketch.pop();
  }

  public pull(photon: Photon, deltaTimeStep: number) {
    const radialVector = photon.position.copy().sub(this.position);
    const distanceFromCenter = radialVector.mag();

    if (distanceFromCenter < this.schwarzschildRadius) {
      photon.stop();
      return;
    }

    if (photon.escaped) return;

    const outwardDirectionUnit = radialVector.copy().normalize();
    const velocityDirectionUnit = photon.velocity.copy().normalize();
    const outwardVelocityCosine =
      velocityDirectionUnit.dot(outwardDirectionUnit);

    const crossProductZ =
      velocityDirectionUnit.x * outwardDirectionUnit.y -
      velocityDirectionUnit.y * outwardDirectionUnit.x;
    const impactParameter = Math.abs(distanceFromCenter * crossProductZ);
    const criticalImpactParameter =
      ((3 * Math.sqrt(3)) / 2) * this.schwarzschildRadius;
    if (
      outwardVelocityCosine > 0 &&
      impactParameter > criticalImpactParameter
    ) {
      photon.escape();
      return;
    }

    const pullForceVector = this.position.copy().sub(photon.position);
    const gravitationalForceMagnitude =
      (this.gravitationalConstant * this.mass) / distanceFromCenter ** 2;
    pullForceVector.setMag(gravitationalForceMagnitude);

    const forceHeading = pullForceVector.heading();
    let deltaHeading =
      -gravitationalForceMagnitude *
      (deltaTimeStep / this.speedOfLight) *
      this.sketch.sin(photon.theta - forceHeading);
    const curvatureDenominator = this.sketch.abs(
      1.0 - this.schwarzschildRadius / distanceFromCenter
    );
    if (curvatureDenominator > 1e-6) deltaHeading /= curvatureDenominator;

    photon.theta += deltaHeading;
    photon.velocity = p5.Vector.fromAngle(photon.theta);
    photon.velocity.setMag(this.speedOfLight);
  }

  private drawPhotonSphere() {
    const Sketch = this.sketch;
    const photonSphereRadius = this.schwarzschildRadius * 1.5;

    Sketch.push();
    Sketch.blendMode(Sketch.ADD);
    Sketch.noFill();

    // Bright core ring (dimmed)
    Sketch.stroke(255, 200, 120, Math.floor(120 * this.photonSphereAlphaScale));
    Sketch.strokeWeight(2);
    Sketch.ellipse(0, 0, photonSphereRadius);

    // Soft outer glow
    for (let ringIndex = 0; ringIndex < 12; ringIndex++) {
      const normalizedRing = ringIndex / 11;
      Sketch.stroke(
        255,
        180 - 80 * normalizedRing,
        60,
        Math.floor(50 * (1 - normalizedRing) * this.photonSphereAlphaScale)
      );
      Sketch.strokeWeight(4 - 3 * normalizedRing);
      Sketch.ellipse(0, 0, photonSphereRadius + normalizedRing * 14);
    }
    Sketch.pop();
  }

  private drawAccretionDisk() {
    const Sketch = this.sketch;
    Sketch.push();
    Sketch.rotate(this.diskRotationAngle);
    // Use SCREEN for subtler glow than ADD
    Sketch.blendMode(Sketch.SCREEN);
    Sketch.noFill();

    const innerRadius = this.schwarzschildRadius * 1.6;
    const outerRadius = this.schwarzschildRadius * 4.8;
    const numberOfDiskLayers = 24;
    const azimuthSamplesPerLayer = 360;

    for (let layerIndex = 0; layerIndex < numberOfDiskLayers; layerIndex++) {
      const normalizedLayer = layerIndex / (numberOfDiskLayers - 1);
      const radius =
        innerRadius + normalizedLayer * (outerRadius - innerRadius);

      const strokeThickness = 1 + 6 * (1 - normalizedLayer);
      const baseAlpha = (20 + 40 * (1 - normalizedLayer)) * this.diskAlphaScale;

      let previousX = 0,
        previousY = 0;
      for (
        let stepIndex = 0;
        stepIndex <= azimuthSamplesPerLayer;
        stepIndex++
      ) {
        const azimuth = (stepIndex / azimuthSamplesPerLayer) * Sketch.TWO_PI;
        const ellipseX = radius * Math.cos(azimuth);
        const ellipseY = radius * Math.sin(azimuth) * this.diskTiltFactor;

        // Doppler beaming approximation: brighter on the approaching side
        const beamingFactor = 0.55 + 0.65 * Math.cos(azimuth);
        const beamingFactorClamped = Math.min(
          0.8,
          Math.max(0.2, beamingFactor)
        );
        const alpha = baseAlpha * beamingFactorClamped;

        Sketch.stroke(255, 180, 60, alpha);
        Sketch.strokeWeight(strokeThickness);
        if (stepIndex > 0)
          Sketch.line(previousX, previousY, ellipseX, ellipseY);

        previousX = ellipseX;
        previousY = ellipseY;
      }
    }

    Sketch.pop();
  }

  private drawCriticalImpactParameterLines(): void {
    const Sketch = this.sketch;
    const criticalImpactParameter =
      ((3 * Math.sqrt(3)) / 2) * this.schwarzschildRadius;
    const yTop = this.position.y - criticalImpactParameter;
    const yBottom = this.position.y + criticalImpactParameter;
    Sketch.push();
    Sketch.noFill();
    Sketch.stroke(0, 200, 0, 120);
    Sketch.strokeWeight(1);
    (Sketch.drawingContext as CanvasRenderingContext2D).setLineDash([8, 6]);
    Sketch.line(0, yTop, Sketch.width, yTop);
    Sketch.line(0, yBottom, Sketch.width, yBottom);
    (Sketch.drawingContext as CanvasRenderingContext2D).setLineDash([]);
    Sketch.pop();
  }
}
