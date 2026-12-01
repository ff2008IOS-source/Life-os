/**
 * Whose birthday is it today? Month and day only; someone born on Feb 29 is
 * celebrated on Feb 28 in other years. Pure, so it's tested directly.
 */
export function isBirthday(birthday: string | null | undefined, today: string) {
  if (!birthday) return false;
  const [, bm, bd] = birthday.split("-").map(Number);
  const [y, m, d] = today.split("-").map(Number);
  const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  if (bm === 2 && bd === 29 && !leap) return m === 2 && d === 28;
  return bm === m && bd === d;
}
/** Age turned today, when the year is known (years before 1900 mean unknown). */
export function ageOn(birthday: string, today: string) {
  const by = Number(birthday.slice(0, 4));
  const y = Number(today.slice(0, 4));
  return by >= 1900 && by < y ? y - by : null;
}

/**
 * The person a calendar entry celebrates: "Kaden Moore's birthday",
 * "Birthday: Kaden", "Happy birthday Kaden". Events about a birthday
 * ("Dad's Birthday Dinner") aren't birthdays.
 */
export function birthdayFromTitle(title: string): string | null {
  const t = title.trim().replace(/\s+/g, " ");
  const m =
    t.match(/^(.+?)['’]s? (?:birthday|bday|b-day)!?$/i) ??
    t.match(/^(?:happy )?(?:birthday|bday|b-day)[:,\- ]+(.+?)!?$/i);
  const name = m?.[1]?.trim();
  return name && name.length <= 80 ? name : null;
}
