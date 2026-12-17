let state = 20261216;

export const random = () => {
  state = (state * 1664525 + 1013904223) % 4294967296;
  return state / 4294967296;
};

export const pick = (arr) => arr[Math.floor(random() * arr.length)];

export const pickMany = (arr, n) => [...arr].sort(() => random() - 0.5).slice(0, n);

export const randomInt = (min, max) => min + Math.floor(random() * (max - min + 1));