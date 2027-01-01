import type { FC, ReactNode } from "react";
import { BookOpen, Coffee } from "lucide-react";
import { Container } from "../components/container";
import { Logo } from "../components/marks";
import { PROFILE_FACTS, PROFILE_NAME, PROFILE_URLS } from "../lib/profile";

// 左の列に項目の名前かマーク、右の列に中身。線は引かず、2 本の左端をそろえて見せる（整列）。
const ProfileRow: FC<{ children: ReactNode; mark: ReactNode }> = ({ children, mark }) => (
  <li className="flex items-center py-phi-2 text-phi-lg font-heading">
    <span className="flex w-phi-7 items-center">{mark}</span>
    {children}
  </li>
);

const LINK_CLASS = "hover:text-primary transition-colors";

const UrlRow: FC<{ href: string; mark: ReactNode }> = ({ href, mark }) => (
  <ProfileRow mark={mark}>
    <a href={href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
      {href.replaceAll(/^https:\/\/|\/$/gu, "")}
    </a>
  </ProfileRow>
);

// トップはプロフィール。記事は並べず、入口を 1 つだけ置く。
// 本人のこと・URL・記事への入口の 3 つは、間をあけて分ける（近接）。
const Home: FC = () => (
  <Container>
    <main data-home className="flex flex-col gap-phi-5">
      <h1 className="text-phi-3xl font-heading">{PROFILE_NAME}</h1>
      <ul>
        {PROFILE_FACTS.map(({ label, value }) => (
          <ProfileRow
            key={label}
            mark={<span className="text-phi-base font-sans opacity-70">{label}</span>}
          >
            {value}
          </ProfileRow>
        ))}
      </ul>
      <ul>
        <UrlRow href={PROFILE_URLS.github} mark={<Logo name="github" />} />
        <UrlRow href={PROFILE_URLS.zenn} mark={<Logo name="zenn" />} />
        <UrlRow href={PROFILE_URLS.coffee} mark={<Coffee className="mark" />} />
      </ul>
      <ul>
        <ProfileRow mark={<BookOpen className="mark" />}>
          <a href="/posts" className={LINK_CLASS}>
            記事
          </a>
        </ProfileRow>
      </ul>
    </main>
  </Container>
);

export default Home;
