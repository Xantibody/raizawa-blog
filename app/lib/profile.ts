import { COFFEE_URL } from "./config";

// トップに出すプロフィール。本人が書いたことだけを載せる
const PROFILE_NAME = "r-aizawa";

// 年齢は記事から（2026-04-04 に 32 歳、2026-06-27 に「今年で 33 歳」）。
// 誕生日は分からないので計算せず、変わったらここを直す
const PROFILE_FACTS = [{ label: "age", value: "33" }] as const;

const PROFILE_URLS = {
  coffee: COFFEE_URL,
  github: "https://github.com/Xantibody",
  zenn: "https://zenn.dev/master_peace_36",
} as const;

export { PROFILE_FACTS, PROFILE_NAME, PROFILE_URLS };
