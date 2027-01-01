const LOCALE = "ja-JP";
const TIMEZONE = "Asia/Tokyo";

const toLocalDate = (dateStr: string): string =>
  new Date(dateStr).toLocaleDateString(LOCALE, { timeZone: TIMEZONE });

// 記事の createdAt は "2026-03-20T21:25" の形で、タイムゾーンの無い日本時間。
// Date を通すとビルドした機械のタイムゾーンで日付がずれるので、書いてある通りに読む
const splitDate = (createdAt: string): { monthDay: string; year: string } => {
  const [date = ""] = createdAt.split("T");
  const [year = "", month, day] = date.split("-");
  return { monthDay: `${Number(month)}/${Number(day)}`, year };
};

// 並び順は変えずに、年ごとに分ける
const groupByYear = <Item extends { createdAt: string }>(items: Item[]): [string, Item[]][] => [
  ...Map.groupBy(items, ({ createdAt }) => splitDate(createdAt).year),
];

const isSameDay = (dateA: string, dateB: string): boolean =>
  toLocalDate(dateA) === toLocalDate(dateB);

// "sv" は日付を YYYY-MM-DD の形で出す
const toIsoDate = (date: Date): string => date.toLocaleDateString("sv", { timeZone: TIMEZONE });

/**
 * Age in full years on a given day, counted in JST.
 *
 * @param {string} birthday - The birthday as "YYYY-MM-DD"
 * @param {Date} today - The day to count the age on
 * @returns {number} The age in full years
 */
const ageOn = (birthday: string, today: Date): number => {
  const [birthYear = "", ...birthMonthDay] = birthday.split("-");
  const [year = "", ...monthDay] = toIsoDate(today).split("-");
  const beforeBirthday = monthDay.join("-") < birthMonthDay.join("-");
  return Number(year) - Number(birthYear) - Number(beforeBirthday);
};

export { ageOn, groupByYear, isSameDay, splitDate, toLocalDate };
