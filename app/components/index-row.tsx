import type { FC, ReactNode } from "react";
import { Marked } from "./marked";

interface IndexRowProps {
  // 名前のすぐ右に付ける補足（件数）
  count?: ReactNode;
  // いちばん左の列に置く日付
  date?: ReactNode;
  href: string;
  mark?: ReactNode;
  title: string;
}

// 検索結果は Pagefind のテンプレートで組むので、クラスだけ共有して同じ見た目にする（反復）
const INDEX_ROW = {
  count: "text-phi-xs font-sans opacity-70",
  date: "flex-none text-phi-xs font-sans tabular-nums opacity-70",
  link: "hover:text-primary transition-colors",
  mark: "opacity-70",
  row: "flex items-baseline gap-phi-4 py-phi-3 text-phi-lg font-body",
} as const;

// 記事・カテゴリ・タグの一覧の 1 行。どれも同じ形で出す（反復）。
// 日付と件数は題の補足なので、題のすぐ横に置く（近接）。画面の反対側まで離すと、
// どの題のものか目で追えなくなる。
const IndexRow: FC<IndexRowProps> = ({ count, date, href, mark, title }) => (
  <li className={INDEX_ROW.row}>
    {date !== undefined && <span className={`w-phi-6 ${INDEX_ROW.date}`}>{date}</span>}
    <Marked mark={mark} markClass={INDEX_ROW.mark}>
      <a href={href} className={INDEX_ROW.link}>
        {title}
      </a>
      {count !== undefined && <span className={INDEX_ROW.count}>{count}</span>}
    </Marked>
  </li>
);

export { INDEX_ROW, IndexRow };
