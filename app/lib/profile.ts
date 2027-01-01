import { ageOn } from "./date";

// トップに出すプロフィール。本人が書いたことだけを載せる
const PROFILE_NAME = "Ryu Aizawa";

// 年齢はビルドした日で数える。誕生日のあと、次に配備したときに 1 つ増える
const BIRTHDAY = "1993-12-18";

const PROFILE_FACTS = [{ label: "age", value: ageOn(BIRTHDAY, new Date()) }];

// サイトはマークで分かるので、画面に出すのは ID だけ
const PROFILE_IDS = {
  github: "Xantibody",
  xTwitter: "aichan02989",
  zenn: "master_peace_36",
} as const;

export { PROFILE_FACTS, PROFILE_IDS, PROFILE_NAME };
