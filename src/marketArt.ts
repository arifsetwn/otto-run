// Small reusable textures. Gameplay positions are supplied by the simulation.
export function marketBackdrop(c: CanvasRenderingContext2D, z: number) {
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const dot = (x: number, y: number, r: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  };
  const primary = ["#d34d3c", "#2488ae", "#dd7939"][z];
  const offset = z === 2 ? 310 : 0;
  c.translate(0, offset);
  for (let j = 0; j < 2; j++) {
    c.save();
    c.translate(j * 600, 0);
    const band = j === 0 ? primary : ["#388868", "#4172a1", "#a64c3f"][z];
    const wood = z === 1 ? "#407995" : "#a86348";
    box(24, 275, 552, 445, "#824232");
    box(42, 305, 516, 415, "#be6943");
    const shade = c.createLinearGradient(0, 340, 0, 568);
    shade.addColorStop(0, z === 1 ? "#1e3f64" : "#552b3a");
    shade.addColorStop(1, z === 1 ? "#81b6bb" : "#e39d63");
    c.fillStyle = shade;
    c.fillRect(56, 345, 488, 246);
    for (let x = 56; x < 544; x += 42) box(x, 349, 2, 230, "#411b2622");
    for (let i = 0; i < 12; i++) {
      const color = i % 2 ? "#fff2c9" : band;
      box(i * 50, 253, 51, 96, color);
      dot(i * 50 + 25, 349, 25, color);
      box(i * 50, 255, 51, 9, "#ffffff6b");
      box(i * 50, 322, 51, 16, "#62284823");
      box(i * 50, 337, 51, 5, "#ffefbccc");
    }
    box(8, 234, 584, 22, "#813b31");
    box(172, 192, 256, 74, "#693b32");
    box(178, 198, 244, 62, "#ffecab");
    c.font = "bold 34px sans-serif";
    c.textAlign = "center";
    c.fillStyle = "#713932";
    c.fillText(
      (j === 0
        ? ["SAYUR SEGAR", "IKAN SEGAR", "PASAR PAGI"]
        : ["BUAH LOKAL", "HASIL LAUT", "TOKO SARI"])[z],
      300,
      241,
    );
    for (const x of [185, 415]) dot(x, 228, 4, "#975442");
    for (let i = 0; i < 6; i++) {
      box(74 + i * 90, 367, 3, 40, "#f4c677");
      const light = c.createRadialGradient(
        76 + i * 90,
        410,
        6,
        76 + i * 90,
        410,
        43,
      );
      light.addColorStop(0, "#ffef86aa");
      light.addColorStop(1, "#ffef8600");
      c.fillStyle = light;
      c.fillRect(32 + i * 90, 366, 88, 88);
      dot(76 + i * 90, 410, 15, "#ffb44c");
      dot(75 + i * 90, 405, 9, "#ffedb6");
    }
    for (let i = 0; i < 3; i++) {
      const x = 53 + 166 * i;
      for (let r = 0; r < 3; r++)
        for (let k = 0; k < 4 - r; k++) {
          const cx = x + 22 + k * 38 + r * 19,
            cy = 558 - r * 29;
          if (z === 1) {
            c.fillStyle = "#5792ae";
            c.beginPath();
            c.moveTo(cx, cy);
            c.lineTo(cx - 26, cy - 14);
            c.lineTo(cx - 26, cy + 14);
            c.fill();
            c.fillStyle = i % 2 ? "#aae4de" : "#8bc2e9";
            c.beginPath();
            c.ellipse(cx, cy, 18, 12, 0, 0, 7);
            c.fill();
          } else {
            dot(cx, cy, 20, ["#8dc44f", "#ffb535", "#ff7054"][(i + j) % 3]);
            c.fillStyle = "#39734f";
            c.beginPath();
            c.ellipse(cx + 5, cy - 18, 9, 4, -0.5, 0, 7);
            c.fill();
          }
          dot(cx - 6, cy - 8, 6, "#fff7bc");
          if (z === 1) dot(cx + 9, cy - 2, 3, "#1d4159");
        }
      box(x, 564, 160, 72, "#ec9d56");
      box(x + 5, 580, 150, 8, "#954328");
    }
    box(0, 637, 600, 83, wood);
    for (let x = 0; x < 600; x += 60) box(x, 637, 3, 83, "#33274130");
    box(0, 625, 600, 18, "#f6b46c");
    box(0, 643, 600, 9, "#4f223943");
    c.restore();
  }
  if (z === 2) {
    c.translate(0, -offset);
    for (let i = 0; i < 13; i++) {
      c.fillStyle = i % 2 ? "#eb7353" : "#ffd76c";
      c.beginPath();
      c.moveTo(i * 100, 222);
      c.lineTo(i * 100 + 80, 222);
      c.lineTo(i * 100 + 40, 303);
      c.fill();
    }
  }
}
export function icon(c: CanvasRenderingContext2D, kind: string) {
  c.lineWidth = 5;
  c.strokeStyle = "#2d2844";
  const dot = (x: number, y: number, r: number, fill: string) => {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
    c.stroke();
  };
  const box = (x: number, y: number, w: number, h: number, fill: string) => {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
    c.strokeRect(x, y, w, h);
  };
  const line = (x: number, y: number, a: number, b: number) => {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(a, b);
    c.stroke();
  };
  if (kind === "warning") {
    dot(64, 64, 57, "#f03733");
    c.fillStyle = "#fff";
    c.font = "bold 99px sans-serif";
    c.textAlign = "center";
    c.fillText("!", 64, 100);
  } else if (kind === "flyingFish") {
    c.fillStyle = "#2b739c";
    c.beginPath();
    c.moveTo(85, 64);
    c.lineTo(123, 15);
    c.lineTo(123, 113);
    c.closePath();
    c.fill();
    c.stroke();
    dot(54, 64, 47, "#63dafb");
    dot(35, 55, 12, "white");
    dot(31, 55, 5, "#162842");
    c.fillStyle = "#dffbff";
    c.beginPath();
    c.ellipse(53, 85, 31, 15, 0, 0, Math.PI);
    c.fill();
    line(19, 32, 49, 45);
    line(71, 76, 94, 59);
  } else if (kind === "cart") {
    for (const x of [30, 98]) {
      c.save();
      c.translate(x, 97);
      c.scale(0.39, 1);
      dot(0, 0, 28, "#272942");
      dot(0, 0, 15, "#ffdf9b");
      c.restore();
    }

    box(6, 9, 116, 78, "#ed8541");
    box(3, 4, 122, 17, "#ffe59c");
    for (let i = 0; i < 7; i++) {
      c.save();
      c.translate(17 + i * 16, 53);
      c.scale(0.4, 1);
      dot(0, 0, 18, i % 2 ? "#79be4a" : "#ffcf51");
      c.restore();
    }
  } else if (kind === "melon") {
    dot(64, 64, 60, "#aae44c");
    c.strokeStyle = "#19784a";
    c.lineWidth = 9;
    for (const x of [4, 64, 124]) {
      c.beginPath();
      c.moveTo(64, 10);
      c.quadraticCurveTo(x, 62, 64, 118);
      c.stroke();
    }
  } else if (kind === "sardine") {
    box(12, 16, 104, 99, "#269caa");
    box(6, 9, 116, 17, "#d4f4f2");
    box(6, 103, 116, 17, "#d4f4f2");
    c.fillStyle = "#fff988";
    c.beginPath();
    c.moveTo(60, 32);
    c.lineTo(30, 70);
    c.lineTo(63, 70);
    c.lineTo(50, 99);
    c.lineTo(98, 52);
    c.lineTo(70, 52);
    c.lineTo(86, 32);
    c.fill();
  } else if (kind === "tarp") {
    box(2, 68, 124, 58, "#008584");
    for (let x = 14; x <= 90; x += 38) {
      c.strokeStyle = "#fffdd0";
      c.lineWidth = 8;
      line(x, 106, x + 12, 83);
      line(x + 12, 83, x + 24, 106);
    }
    c.strokeStyle = "#168488";
    line(45, 39, 64, 9);
    line(64, 9, 83, 39);
  } else if (kind === "hen") {
    dot(54, 83, 39, "#fff6db");
    dot(86, 27, 14, "#ff4827");
    dot(87, 51, 23, "#fff6db");
    dot(93, 45, 3, "#23243e");
    line(107, 53, 123, 58);
    line(15, 82, 4, 52);
    line(8, 54, 33, 60);
  } else if (kind === "merchant") {
    box(25, 83, 77, 47, "#44829a");
    dot(63, 55, 41, "#ffcf9d");
    dot(46, 52, 4, "#34263b");
    dot(80, 52, 4, "#34263b");
    dot(63, 73, 8, "#8b4040");
    box(9, 19, 111, 15, "#ffba47");
    box(29, 5, 69, 17, "#ffd479");
  } else if (kind === "peel") {
    c.strokeStyle = "#fcaf1d";
    c.lineWidth = 15;
    line(58, 45, 73, 87);
    line(73, 87, 17, 110);
    line(73, 87, 114, 104);
  } else if (kind === "glow") {
    const g = c.createRadialGradient(64, 64, 10, 64, 64, 64);
    g.addColorStop(0, "#fff3a6");
    g.addColorStop(0.74, "#ffdb42aa");
    g.addColorStop(1, "#fff37900");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  }
}
