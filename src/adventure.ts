export const titles = ["Operasi Ikan Goreng", "Kekacauan di Pasar"];
const key = "otto-run:stars:v1";
export function readStars() {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "[]");
    return titles.map((_, i) =>
      Number.isInteger(saved[i]) && saved[i] >= 0 && saved[i] <= 3
        ? (saved[i] as number)
        : 0,
    );
  } catch {
    return [0, 0];
  }
}
export function saveStars(stars: number[], level: number, count: number) {
  stars[level - 1] = Math.max(count, stars[level - 1]);
  try {
    localStorage.setItem(key, JSON.stringify(stars));
    return true;
  } catch {
    return false;
  }
}
export function rating(n: number) {
  return "★".repeat(n) + "☆".repeat(3 - n);
}
export function levelChoices() {
  return titles
    .map(
      (title, i) =>
        `<button class="stop" data-level="${i + 1}"><span>${i + 1}</span>${title}<b></b></button>`,
    )
    .join("");
}
export function showLevels(root: HTMLElement, level: number, stars: number[]) {
  root.querySelectorAll<HTMLButtonElement>(".stop").forEach((button, i) => {
    button.disabled = i > 0 && stars[0] === 0;
    button.setAttribute("aria-pressed", String(level === i + 1));
    button.querySelector("b")!.textContent = button.disabled
      ? "Terkunci"
      : rating(stars[i]);
  });
}
