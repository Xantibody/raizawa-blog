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

const isSameDay = (dateA: string, dateB: string): boolean =>
  toLocalDate(dateA) === toLocalDate(dateB);

export { isSameDay, splitDate, toLocalDate };
