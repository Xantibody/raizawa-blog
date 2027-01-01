import type { FC, ReactNode } from "react";
import { BookOpen, Coffee } from "lucide-react";
import { Container } from "../components/container";
import { CategoryMark, Logo } from "../components/marks";
import { COFFEE_URL } from "../lib/config";
import { AGE, PROFILE_NAME } from "../lib/profile";

// 左の列にマーク、右の列に中身。線は引かず、2 本の左端をそろえて見せる（整列）。
const ProfileRow: FC<{ children: ReactNode; href?: string; mark: ReactNode }> = ({
  children,
  href,
  mark,
}) => {
  const row = (
    <>
      <span className="flex w-phi-6 items-center text-phi-xl">{mark}</span>
      <span className="text-phi-lg font-heading">{children}</span>
    </>
  );
  const className = "flex items-center py-phi-3";
  if (href === undefined) {
    return <div className={className}>{row}</div>;
  }
  return (
    <a href={href} className={`${className} hover:text-primary transition-colors`}>
      {row}
    </a>
  );
};

const ELSEWHERE = [
  { href: "https://github.com/Xantibody", mark: <Logo name="github" />, name: "GitHub" },
  { href: "https://zenn.dev/master_peace_36", mark: <Logo name="zenn" />, name: "Zenn" },
  { href: COFFEE_URL, mark: <Coffee className="mark" />, name: "珈琲の記録" },
];

// トップはプロフィール。記事は並べず、入口を 1 つだけ置く。
// 外のサイトは小さくして一番下に離し、別の場所だと位置で見せる（近接）。
const Home: FC = () => (
  <Container>
    {/* 画面の高さから、固定ヘッダー(4rem)と Container の上下の余白を引いた残り */}
    <main
      data-home
      className="flex min-h-[calc(100svh-4rem-2*var(--spacing-phi-5))] flex-col justify-between gap-phi-6"
    >
      <div>
        <h1 className="mb-phi-5 text-phi-3xl font-heading">{PROFILE_NAME}</h1>
        {/* 年齢はマークにすると誕生日に見えるので、文字で書く */}
        <ProfileRow mark={<span className="text-phi-base opacity-70">age</span>}>{AGE}</ProfileRow>
        <ProfileRow mark={<CategoryMark category="ぎじゅつ" />} href="/tag/Rust">
          Rust
        </ProfileRow>
        <ProfileRow mark={<CategoryMark category="しゅみ" />} href="/tag/SF6">
          SF6
        </ProfileRow>
        <div className="mt-phi-5">
          <ProfileRow mark={<BookOpen className="mark" />} href="/posts">
            記事
          </ProfileRow>
        </div>
      </div>
      <ul className="flex gap-phi-4 -ml-phi-2">
        {ELSEWHERE.map(({ href, mark, name }) => (
          <li key={href}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={name}
              title={name}
              className="inline-flex p-phi-2 text-phi-lg opacity-70 hover:text-primary hover:opacity-100 transition-colors"
            >
              {mark}
            </a>
          </li>
        ))}
      </ul>
    </main>
  </Container>
);

export default Home;
