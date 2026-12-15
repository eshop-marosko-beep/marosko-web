/** Rental and new registrations are paused over the holidays. Through this
 * date (inclusive, Bratislava time) customers can't register or book; admins
 * still can, so the system can be tested. Set to null to switch it off. */
export const RENTAL_PAUSED_THROUGH: string | null = "2027-01-08";

function todayInBratislava(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bratislava" }).format(new Date());
}

export function isRentalPaused(isAdmin = false): boolean {
  if (isAdmin || !RENTAL_PAUSED_THROUGH) return false;
  return todayInBratislava() <= RENTAL_PAUSED_THROUGH;
}
