import type { FC, ReactNode } from "react";

interface PageHeaderProps {
  mark: ReactNode;
  // マークだけで伝わらないページは、名前を文字でも出す
  showTitle?: boolean;
  title: string;
}

// 見出しはマークで出す。記事なら本、検索なら虫めがね。文字は読み上げ用に残す。
// 見出しは押せないので箱に入れない。地の上に直接置く。
const PageHeader: FC<PageHeaderProps> = ({ mark, showTitle = false, title }) => (
  <header className="mb-phi-5">
    <h1 className="flex items-center gap-phi-4 text-phi-2xl font-heading">
      {mark}
      {showTitle && title}
      {!showTitle && <span className="sr-only">{title}</span>}
    </h1>
  </header>
);

export { PageHeader };
