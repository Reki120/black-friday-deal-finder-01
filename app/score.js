// The "is it really a deal" signal. A deal scores on two things a shopper can check: how deep the cut is
// against the usual price the source showed, and how much money it actually saves. The verdict label turns
// that score into plain words, and each deal's own note (in data.js) says the part numbers cannot: a record
// low, a second store agreeing, or a padded "usual" price.

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const savings = (d) => d.was - d.price;

// 0–100: discount depth carries most of it, absolute savings the rest (capped, so a $1,700 TV cut cannot
// drown out a genuinely rare 40% cut on a small item).
export function score(d) {
  const depth = percentOff(d);
  const money = Math.min(savings(d), 500) / 500;
  return Math.round(depth * 0.75 + money * 25);
}

export function verdict(d) {
  const s = score(d);
  if (s >= 55) return { label: 'Real deal', tone: 'real' };
  if (s >= 38) return { label: 'Good deal', tone: 'good' };
  if (s >= 22) return { label: 'Fair price', tone: 'fair' };
  return { label: 'Small cut', tone: 'small' };
}
