export function calculateAge(birthDateISO: string, now = new Date()): number {
  const birth = new Date(`${birthDateISO}T00:00:00.000Z`);
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth();
  const d = now.getUTCDate();

  const by = birth.getUTCFullYear();
  const bm = birth.getUTCMonth();
  const bd = birth.getUTCDate();

  let age = y - by;
  const beforeBirthday = m < bm || (m === bm && d < bd);
  if (beforeBirthday) age -= 1;
  return age;
}
