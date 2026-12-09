export const staffRoles = [
  "super_admin",
  "administrator",
  "immigration_consultant",
  "travel_consultant",
  "vehicle_consultant",
  "logistics_officer",
  "trade_consultant",
  "finance_officer",
] as const;
export type StaffRole = (typeof staffRoles)[number];
export function management(role: string) {
  return role === "super_admin" || role === "administrator";
}
export function finance(role: string) {
  return management(role) || role === "finance_officer";
}
const scopes: Record<string, string> = {
  immigration_consultant: "immigration",
  travel_consultant: "travel",
  vehicle_consultant: "vehicles",
  logistics_officer: "logistics",
  trade_consultant: "trade",
};
export function operates(role: string, division: string) {
  return management(role) || scopes[role] === division;
}
