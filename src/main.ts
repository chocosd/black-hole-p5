import p5 from "p5";
import { Blackhole } from "./blackhole";
import { Photon } from "./photon";

const C = 20;
const gravitationalConstant = 4;
const massOfStar = 3000;
const deltaTimeStep = 0.1;

let blackhole: Blackhole;
let start: number;

const particles: Photon[] = [];

new p5((sketch: p5) => {
  (sketch.setup = () => {
    blackhole = new Blackhole(
      sketch,
      400,
      400,
      massOfStar,
      gravitationalConstant,
      C
    );
    sketch.createCanvas(1280, 920);
    sketch.ellipseMode(sketch.RADIUS);
    sketch.noStroke();

    renderParticles(sketch);
  }),
    (sketch.draw = () => {
      sketch.background(0, 0, 25);

      blackhole?.show?.();

      particles.forEach((particle) => {
        blackhole?.pull(particle, deltaTimeStep);
        particle.update(deltaTimeStep);
        particle.show();
      });
    });
});

function renderParticles(sketch: p5) {
  start = sketch.height / 2;

  for (let y = 0; y < start; y += 20) {
    particles.push(new Photon(sketch, sketch.width - 20, y, C));
  }

  console.log(particles.length);
}
