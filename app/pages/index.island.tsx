import type { FC, ReactNode } from "react";
import { BookOpen, Coffee } from "lucide-react";
import { Container } from "../components/container";
import { MARKED, Marked } from "../components/marked";
import { Logo } from "../components/marks";
import { COFFEE_URL, FIRST_VIEW_ID } from "../lib/config";
import { PROFILE_AGE, PROFILE_HANDLE, PROFILE_IDS, PROFILE_NAME } from "../lib/profile";

// 左の列に項目の名前かマーク、右の列に中身。左は右端、右は左端をそろえて、写真の横の
// 名前から下まで 1 本の見えない縦線を通す（整列）。左の列の幅は写真と同じ。
// 太い見出しの書体は写真の横の名前だけにして、中身は本文の書体にする（コントラスト）。
const ROW_CLASS = "py-phi-2 text-phi-lg font-body";

const FactRow: FC<{ children: ReactNode; label: string }> = ({ children, label }) => (
  <li className={`${MARKED.row} ${ROW_CLASS}`}>
    <span className="w-phi-7 flex-none text-right text-phi-base font-sans opacity-70">{label}</span>
    {children}
  </li>
);

const ProfileRow: FC<{ children: ReactNode; mark: ReactNode }> = ({ children, mark }) => (
  <li className={ROW_CLASS}>
    <Marked mark={mark} markClass="w-phi-7 justify-end">
      {children}
    </Marked>
  </li>
);

const LINK_CLASS = "hover:text-primary transition-colors";

// サイトの名前はマークで見せる。読み上げではマークが伝わらないので、名前も足す
const LinkRow: FC<{ href: string; mark: ReactNode; name: string; site: string }> = ({
  href,
  mark,
  name,
  site,
}) => (
  <ProfileRow mark={mark}>
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${site} ${name}`}
      className={LINK_CLASS}
    >
      {name}
    </a>
  </ProfileRow>
);

// トップはプロフィール。記事は並べず、入口を 1 つだけ置く。
// 本人のこと・自分のサイト・外のアカウントの 3 つに、間をあけて分ける（近接）。
const Home: FC = () => (
  <Container>
    <main id={FIRST_VIEW_ID} data-home className="flex flex-col gap-phi-5">
      <header className="flex items-center gap-phi-3">
        {/* GitHub のアイコンと同じ写真。import した画像は配布物に入らないので public/ に置く。
            すぐ横に名前があるので、読み上げでは飛ばす */}
        <img
          src="/avatar.jpg"
          alt=""
          width={460}
          height={460}
          className="size-phi-7 rounded-full"
        />
        <h1 className="text-phi-3xl font-heading">{PROFILE_HANDLE}</h1>
      </header>
      <ul>
        <FactRow label="name">{PROFILE_NAME}</FactRow>
        <FactRow label="age">{PROFILE_AGE}</FactRow>
      </ul>
      <ul>
        <ProfileRow mark={<BookOpen className="mark" />}>
          <a href="/posts" className={LINK_CLASS}>
            記事
          </a>
        </ProfileRow>
        <ProfileRow mark={<Coffee className="mark" />}>
          <a href={COFFEE_URL} className={LINK_CLASS}>
            珈琲の記録
          </a>
        </ProfileRow>
      </ul>
      <ul>
        <LinkRow
          href={`https://x.com/${PROFILE_IDS.xTwitter}`}
          mark={<Logo name="xTwitter" />}
          name={PROFILE_IDS.xTwitter}
          site="X"
        />
        <LinkRow
          href={`https://github.com/${PROFILE_IDS.github}`}
          mark={<Logo name="github" />}
          name={PROFILE_IDS.github}
          site="GitHub"
        />
        <LinkRow
          href={`https://zenn.dev/${PROFILE_IDS.zenn}`}
          mark={<Logo name="zenn" />}
          name={PROFILE_IDS.zenn}
          site="Zenn"
        />
      </ul>
    </main>
  </Container>
);

export default Home;
