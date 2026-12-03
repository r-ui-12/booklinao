// Only accounts with the "Admin" role can manage other staff accounts.
export const isStaffManager = (role) => String(role ?? "").toLowerCase() === "admin";