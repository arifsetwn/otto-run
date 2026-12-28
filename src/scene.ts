import {
  Scene,
  OrthographicCamera,
  WebGLRenderer,
  MeshBasicMaterial,
  Mesh,
  PlaneGeometry,
  CanvasTexture,
  SRGBColorSpace,
  TextureLoader,
} from "three";
import { zone, tracks } from "./physics";
import { Mission } from "./mission";
export function scene(root: HTMLElement) {
  const world = new Scene(),
    cam = new OrthographicCamera(-10, 10, 6, -6, 0.1, 50);
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  root.prepend(renderer.domElement);
  let h = 12,
    w = 21;
  function resize() {
    w = Math.max(20, (12 * innerWidth) / innerHeight);
    h = (w * innerHeight) / innerWidth;
    Object.assign(cam, {
      left: -w / 2,
      right: w / 2,
      top: h / 2,
      bottom: -h / 2,
    });
    cam.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(innerWidth, innerHeight);
  }
  resize();
  window.addEventListener("resize", resize);
  const plane = new PlaneGeometry();
  function rect(
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    mat: MeshBasicMaterial,
  ) {
    const m = new Mesh(plane, mat);
    m.position.set(x, y, z);
    m.scale.set(width, height, 1);
    world.add(m);
    return m;
  }
  const cache = new Map<string, MeshBasicMaterial>();
  function paint(
    key: string,
    width: number,
    height: number,
    draw: (c: CanvasRenderingContext2D) => void,
  ) {
    if (cache.has(key)) return cache.get(key)!;
    const pic = document.createElement("canvas");
    pic.width = width;
    pic.height = height;
    draw(pic.getContext("2d")!);
    const map = new CanvasTexture(pic);
    map.colorSpace = SRGBColorSpace;
    const mat = new MeshBasicMaterial({ map, transparent: true });
    cache.set(key, mat);
    return mat;
  }
  function decor(z: number) {
    return paint("bg" + z, 1200, 720, (c) => {
      function box(x: number, y: number, w: number, h: number, color: string) {
        c.fillStyle = color;
        c.fillRect(x, y, w, h);
      }
      if (z === 0) {
        box(0, 0, 1200, 720, "#ffdfa6");
        c.clearRect(160, 95, 880, 450);
        for (let x = 0; x < 1200; x += 60)
          if (x < 160 || x > 1040) box(x, 0, 3, 720, "#facc91");
        for (const x of [130, 435, 735, 1040]) box(x, 80, 24, 480, "#ae5c43");
        box(122, 77, 950, 21, "#a55840");
        box(96, 543, 1000, 32, "#be6440");
        box(0, 603, 1200, 117, "#d88451");
        for (let x = 0; x < 1200; x += 240) {
          box(x, 618, 232, 95, "#efa365");
          box(x + 91, 636, 50, 9, "#954539");
        }
      } else if (z === 1) {
        box(0, 415, 1200, 305, "#ffe6b2");
        for (let x = 0; x < 1200; x += 60) box(x, 390, 58, 42, "#c46543");
        box(90, 200, 19, 520, "#67444b");
        box(0, 248, 1200, 4, "#554456");
        for (let i = 0; i < 6; i++)
          box(
            200 + i * 165,
            248,
            98,
            90 + (i % 3) * 20,
            ["#ffe774", "#7dbcc9", "#ff9492"][i % 3],
          );
      } else {
        box(170, 470, 75, 250, "#7e7780");
        box(142, 460, 130, 32, "#5c5768");
      }
    });
  }
  const layers = Array.from({ length: 6 }, (_, i) =>
    rect(0, 0, -2, 16, 9.6, decor(0)),
  );
  const loader = new TextureLoader();
  function sprite(file: string) {
    const map = loader.load("/" + file + ".svg");
    map.colorSpace = SRGBColorSpace;
    return new MeshBasicMaterial({ map, transparent: true });
  }
  const mouse = rect(0, 0, 0.7, 1.52, 0.94, sprite("cicit"));
  const fish = rect(0, 0, 0.8, 1.14, 0.54, sprite("fish"));
  const crumb = paint("crumb", 96, 96, (c) => {
    c.lineWidth = 6;
    c.strokeStyle = "#a64d12";
    c.fillStyle = "#ffc01e";
    c.beginPath();
    c.moveTo(48, 4);
    for (let i = 1; i <= 8; i++) {
      const a = (i * Math.PI) / 4,
        r = i % 2 ? 20 : 44;
      c.lineTo(48 + Math.sin(a) * r, 48 - Math.cos(a) * r);
    }
    c.fill();
    c.stroke();
    c.fillStyle = "#fff8ac";
    c.beginPath();
    c.arc(43, 40, 9, 0, 7);
    c.fill();
  });
  const danger = paint("danger", 96, 128, (c) => {
    c.fillStyle = "#ad2331";
    c.beginPath();
    c.moveTo(48, 4);
    c.lineTo(94, 80);
    c.lineTo(2, 80);
    c.closePath();
    c.fill();
    c.lineWidth = 5;
    c.strokeStyle = "white";
    c.stroke();
    c.fillStyle = "white";
    c.font = "bold 54px sans-serif";
    c.fillText("!", 39, 70);
    c.fillStyle = "#c12621";
    c.fillRect(18, 94, 60, 34);
    c.fillStyle = "#ffc33c";
    c.fillRect(14, 92, 68, 10);
  });
  rect(
    301,
    1.25,
    -0.4,
    2.6,
    2.5,
    paint("door", 160, 160, (c) => {
      c.fillStyle = "#723d40";
      c.beginPath();
      c.roundRect(0, 0, 160, 170, 72);
      c.fill();
      c.fillStyle = "#2e1c30";
      c.beginPath();
      c.roundRect(18, 20, 124, 180, 60);
      c.fill();
      c.fillStyle = "#fff0b4";
      c.font = "bold 23px sans-serif";
      c.fillText("CICIT", 47, 65);
    }),
  );
  const stars = tracks[0].crumbs.map(() => rect(0, 0, 0.4, 0.6, 0.6, crumb));
  const warnings = tracks[0].hazards.map(() =>
    rect(0, 0.55, 0.3, 0.84, 1.12, danger),
  );
  let seed = -1;
  const tiles: Mesh[] = [];
  function loadTrack(track: (typeof tracks)[number]) {
    for (const m of tiles) world.remove(m);
    tiles.length = 0;
    seed = track.seed;
    warnings.forEach((m, i) => (m.position.x = track.hazards[i]));
    for (const s of track.surfaces) {
      const z = zone(s.a),
        left = s.a === 0 ? -2 : s.a,
        width = s.b - left,
        height = s.kind === "floor" ? 4 : s.kind === "shelf" ? 0.24 : s.y;
      const mat = paint(
        [z, width, height].join(","),
        Math.round(width * 64),
        Math.round(height * 64),
        (c) => {
          const W = c.canvas.width,
            H = c.canvas.height;
          c.fillStyle = ["#914933", "#55516a", "#943f3d"][z];
          c.fillRect(0, 0, W, H);
          c.fillStyle = ["#e39754", "#9699a3", "#ec7244"][z];
          for (let y = 8; y < H; y += z === 2 ? 24 : 43)
            for (let x = 4; x < W; x += z === 2 ? 37 : 94)
              c.fillRect(x, y, z === 2 ? 34 : 90, z === 2 ? 20 : 39);
          if (s.kind === "step" && z !== 2) {
            c.fillStyle = "#c77536";
            c.fillRect(4, 4, W - 8, H - 8);
            c.strokeStyle = "#f2b965";
            c.lineWidth = 7;
            c.strokeRect(7, 7, W - 14, H - 14);
            c.beginPath();
            c.moveTo(7, 7);
            c.lineTo(W - 7, H - 7);
            c.moveTo(W - 7, 7);
            c.lineTo(7, H - 7);
            c.stroke();
          }
          c.fillStyle = "#fff2b6";
          c.fillRect(0, 0, W, 6);
        },
      );
      tiles.push(
        rect((left + s.b) / 2, s.y - height / 2, 0, width, height, mat),
      );
    }
  }

  const map = new TextureLoader().load("/otto.svg");
  map.colorSpace = SRGBColorSpace;
  // Dark outline under the paws separates Otto from bright surfaces.
  const shadow = rect(
    0,
    0,
    0.2,
    1,
    0.12,
    paint("shadow", 120, 16, (c) => {
      c.fillStyle = "#301a3266";
      c.beginPath();
      c.ellipse(60, 8, 60, 8, 0, 0, Math.PI * 2);
      c.fill();
    }),
  );
  const cat = rect(
    0,
    0,
    1,
    1.6,
    1.14,
    new MeshBasicMaterial({ map, transparent: true }),
  );
  cam.position.set(5, 3, 10);
  return {
    render(run: Mission, delta: number) {
      if (seed !== run.track.seed) loadTrack(run.track);
      const t = run.ticks / 60;
      stars.forEach((m, i) => {
        const p = run.track.crumbs[i];
        m.visible = !run.taken.has(i);
        m.position.set(p.x, p.y + 0.07 * Math.sin(5 * t + i), 0.4);
        m.rotation.z = 0.2 * Math.sin(t * 4);
      });
      const x = Math.min(300.6, run.x + Math.max(1.55, run.gap * 0.88));
      let y = 0;
      for (const s of run.track.surfaces) {
        if (s.kind === "step" && x > s.a - 1.3 && x < s.b + 1.3)
          y = s.y * Math.min(1, (x - s.a + 1.3) / 1.3, (s.b + 1.3 - x) / 1.3);
      }
      for (const [a, b] of run.track.gaps)
        if (x > a - 1 && x < b + 1)
          y = 1.3 * Math.sin((Math.PI * (x - a + 1)) / (b - a + 2));
      mouse.position.set(x, y + 0.49 + 0.1 * Math.abs(Math.sin(t * 13)), 0.7);
      mouse.rotation.z = 0.075 * Math.sin(t * 13);
      fish.position.set(x + 0.61, mouse.position.y - 0.24, 0.8);
      fish.rotation.z = -mouse.rotation.z;
      cat.visible = !run.immune || Math.floor(run.immune / 5) % 2 === 0;
      if (!run.ticks || run.recovery) cam.position.x = run.x + w * 0.18;

      const bob = run.ground
        ? Math.sin(run.x * 5) * Math.abs(run.vx) * 0.009
        : 0;
      shadow.visible = run.ground;
      shadow.position.set(run.x, run.y + 0.02, 0.2);
      cat.position.set(
        run.x - 0.13 * run.face,
        run.y + 0.54 + Math.abs(bob),
        1,
      );
      cat.scale.x = 1.6 * run.face;
      cat.rotation.z = run.face * (run.ground ? bob : run.vy * 0.035);
      const follow = 1 - Math.exp(-delta * 10);
      cam.position.x += (run.x + w * 0.18 - cam.position.x) * follow;
      cam.position.x = Math.max(
        w / 2 - 1.2,
        Math.min(305 - w / 2, cam.position.x),
      );
      cam.position.y +=
        (h * 0.25 + Math.max(0, run.y) * 0.32 - cam.position.y) * follow;
      const start = Math.floor((cam.position.x * 0.75 - w / 2) / 16);
      layers.forEach((m, i) => {
        const x = (start + i) * 16 + 8;
        m.position.set(x + cam.position.x * 0.25, 4.8, -2);
        m.material = decor(zone(x / 0.75));
      });
      renderer.render(world, cam);
    },
  };
}
