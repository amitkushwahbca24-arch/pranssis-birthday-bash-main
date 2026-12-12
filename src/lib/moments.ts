export const MOMENTS_PASSCODE = "3695";

export function sanitizePasscode(value: string): string {
  return value.replace(/\D/g, "").slice(0, 4);
}

export function isMomentsPasscode(value: string): boolean {
  return value === MOMENTS_PASSCODE;
}
