import type { FC, ReactNode } from "react";
import { BookOpen, Coffee } from "lucide-react";
import { Container } from "../components/container";
import { Logo } from "../components/marks";
import { COFFEE_URL } from "../lib/config";
import { PROFILE_FACTS, PROFILE_IDS, PROFILE_NAME } from "../lib/profile";

// 左の列に項目の名前かマーク、右の列に中身。線は引かず、2 本の左端をそろえて見せる（整列）。
const ProfileRow: FC<{ children: ReactNode; mark: ReactNode }> = ({ children, mark }) => (
  <li className="flex items-center py-phi-2 text-phi-lg font-heading">
    <span className="flex w-phi-7 items-center">{mark}</span>
    {children}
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
// 本人のこと・外のサイト・記事への入口の 3 つは、間をあけて分ける（近接）。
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
        <ProfileRow mark={<Coffee className="mark" />}>
          <a href={COFFEE_URL} className={LINK_CLASS}>
            珈琲の記録
          </a>
        </ProfileRow>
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
