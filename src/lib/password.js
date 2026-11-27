export const PASSWORD_HINT =
  "At least 8 characters, with an uppercase letter, a lowercase letter, a number, and a symbol (such as _ ! @ #).";

export function validatePassword(pw) {
  const p = String(pw ?? "");
  if (p.length < 8) return "Password must be at least 8 characters.";
  if (p.length > 64) return "Password must be 64 characters or fewer.";
  if (!/[a-z]/.test(p)) return "Password needs a lowercase letter.";
  if (!/[A-Z]/.test(p)) return "Password needs an uppercase letter.";
  if (!/[0-9]/.test(p)) return "Password needs a number.";
  if (!/[^A-Za-z0-9]/.test(p)) return "Password needs a symbol (for example _ ! @ #).";
  if (/\s/.test(p)) return "Password cannot contain spaces.";
  return null; // valid
}