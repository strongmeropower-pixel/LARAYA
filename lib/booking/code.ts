const CODE_PREFIX = "LRX";

export function reservationDateKey(isoDate: string): string {
  return isoDate.replace(/-/g, "");
}

export function generateReservationCode(existingCodes: string[], isoDate: string): string {
  const dateKey = reservationDateKey(isoDate);
  const prefix = `${CODE_PREFIX}-${dateKey}-`;
  let highest = 0;

  existingCodes.forEach((code) => {
    if (!code.startsWith(prefix)) return;
    const sequence = Number.parseInt(code.slice(prefix.length), 10);
    if (Number.isFinite(sequence) && sequence > highest) highest = sequence;
  });

  let sequence = highest + 1;
  let candidate = `${prefix}${String(sequence).padStart(3, "0")}`;
  while (existingCodes.includes(candidate)) {
    sequence += 1;
    candidate = `${prefix}${String(sequence).padStart(3, "0")}`;
  }
  return candidate;
}

export function isValidReservationCode(code: string): boolean {
  return /^LRX-\d{8}-\d{3,}$/.test(code);
}
