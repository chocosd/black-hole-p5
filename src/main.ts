import p5 from "p5";
import { Starfield } from "./background";
import { Blackhole } from "./blackhole";
import { Photon } from "./photon";

// === Simulation constants (PascalCase) ===
const SpeedOfLight = 20;
const GravitationalConstant = 4;
const BlackHoleMass = 3000;
const DeltaTimeStep = 0.1;
const PhotonRowSpacing = 14;
const CanvasRightMargin = 24;

let blackHole: Blackhole;
let starfieldBackground: Starfield;
let photons: Photon[] = [];

let parentElement: HTMLElement;

new p5((sketch: p5) => {
  sketch.setup = () => {
    parentElement =
      (document.getElementById("app") as HTMLElement) || document.body;

    sketch.createCanvas(1280, 800).parent(parentElement);
    sketch.pixelDensity(Math.min(2, window.devicePixelRatio || 1));

    // Background layers (pre-rendered twinkling stars)
    starfieldBackground = new Starfield(sketch, sketch.width, sketch.height);

    blackHole = new Blackhole(
      sketch,
      sketch.width / 2,
      sketch.height / 2,
      BlackHoleMass,
      GravitationalConstant,
      SpeedOfLight
    );

    seedPhotons(sketch);
  };

  sketch.draw = () => {
    // Space backdrop
    starfieldBackground.draw(sketch.frameCount);

    // Singularity + rings + disk
    blackHole.show();

    // Photons update + draw
    for (const photon of photons) {
      blackHole.pull(photon, DeltaTimeStep);
      photon.update(DeltaTimeStep);
      photon.show();
    }
  };
});

function seedPhotons(sketch: p5) {
  photons = [];
  const numberOfRows = Math.max(
    1,
    Math.floor(sketch.height / PhotonRowSpacing)
  );
  for (let rowIndex = 0; rowIndex < numberOfRows; rowIndex++) {
    const yPosition = (rowIndex + 0.5) * PhotonRowSpacing;
    photons.push(
      new Photon(
        sketch,
        sketch.width - CanvasRightMargin,
        yPosition,
        SpeedOfLight
      )
    );
  }
}
