/**
 * Reduce whatever was typed/pasted to a 10-digit Indian mobile. Pasting
 * "+91 98765 43210" or "09876543210" used to keep the FIRST 10 digits
 * ("9198765432") — a wrong number, silently. Strip a leading country code (91)
 * or trunk zero (0) when the input is too long to be a bare 10-digit number.
 */
export function normalizePhone(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (d.length >= 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d.slice(0, 10);
}
