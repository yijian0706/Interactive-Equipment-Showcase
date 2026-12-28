// A concept range: names, numbers and prices are made up. The names are Malay words.
// weight g · balance mm from the butt (higher = heavier head) · flex 1 soft to 5 stiff · max tension lb
export const RACKETS = [
  { id: 'kilat', name: 'Kilat', means: 'lightning', mat: '#0c5a30', best: 'Smashes from the back', line: 'A heavy head and a stiff shaft. It wants you to jump.', price: 689, weight: 84, balance: 305, flex: 5, max: 30 },
  { id: 'angin', name: 'Angin', means: 'wind', mat: '#0a2f86', best: 'Flat, fast drives', line: 'Light and quick through the air, for rallies that never go up.', price: 629, weight: 78, balance: 292, flex: 4, max: 28 },
  { id: 'jaring', name: 'Jaring', means: 'net', mat: '#a92d0a', best: 'Touch at the net', line: 'Even weight and a steady face, so a tight spin stays tight.', price: 599, weight: 82, balance: 296, flex: 3, max: 29 },
  { id: 'tembok', name: 'Tembok', means: 'wall', mat: '#38393c', best: 'Defence on the sides', line: 'The head is so light that you are back in position before the smash lands.', price: 579, weight: 77, balance: 284, flex: 3, max: 28 },
  { id: 'mula', name: 'Mula', means: 'start', mat: '#dfa50f', dark: true, best: 'Your first year', line: 'A soft shaft does part of the work while your swing is still growing.', price: 289, weight: 81, balance: 288, flex: 1, max: 26 },
];
export const MIN_TENSION = 18;
export const byId = id => RACKETS.find(r => r.id === id);

// Your half of the court, x and y from 0 to 1; y = 0 is the net, y = 1 the back line.
export function zoneAt(x, y) {
  if (y < .32) return 'jaring';
  if (y > .7) return 'kilat';
  return Math.abs(x - .5) < .27 ? 'angin' : 'tembok';
}

// What a string tension does, compared with the most this racket can take.
export function feel(lb, max) {
  const u = (lb - MIN_TENSION) / (max - MIN_TENSION);
  if (u < .34) return 'Lively. The strings throw the shuttle for you and forgive hits off centre.';
  if (u < .7) return 'Balanced. Enough help from the strings, and you can still place the shuttle.';
  return 'Tight. The shuttle goes exactly where you aim, but the power has to come from you.';
}

export function verdict(a, b) {
  if (a.id === b.id) return 'Pick two different rackets to compare them.';
  const [h, l] = a.balance >= b.balance ? [a, b] : [b, a], mm = h.balance - l.balance, g = h.weight - l.weight;
  const weight = g > 0 ? `${g} g heavier` : g < 0 ? `${-g} g lighter` : 'the same weight';
  const flex = h.flex === l.flex ? 'The shafts bend the same.' : `${h.flex > l.flex ? h.name : l.name} has the stiffer shaft and asks for a faster swing.`;
  return `${h.name} is ${weight} and balances ${mm} mm closer to the head, so it hits harder. ${l.name} is quicker to turn. ${flex}`;
}

const clean = i => { const r = i && byId(i.id); return r && Number.isInteger(i.qty) && i.qty > 0 && i.qty < 100 && Number.isInteger(i.lb) && i.lb >= MIN_TENSION && i.lb <= r.max; };
export function readBag(text) { // the bag comes back from the browser's storage, where anything can be in it
  try { const list = JSON.parse(text); return Array.isArray(list) ? list.filter(clean).map(({ id, lb, qty }) => ({ id, lb, qty })) : []; } catch { return []; }
}
export function addTo(bag, id, lb) {
  return bag.some(i => i.id === id && i.lb === lb) ? bag.map(i => i.id === id && i.lb === lb ? { ...i, qty: Math.min(99, i.qty + 1) } : i) : [...bag, { id, lb, qty: 1 }];
}
export const total = bag => bag.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
