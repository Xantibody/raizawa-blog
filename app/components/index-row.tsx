import type { FC, ReactNode } from "react";

interface IndexRowProps {
  href: string;
  mark?: ReactNode;
  note: ReactNode;
  title: string;
}

const hasMark = (mark: ReactNode): boolean => mark !== undefined && mark !== false;

// 記事・カテゴリ・タグの一覧の 1 行。どれも同じ形で出す（反復）。
// 枠も区切り線も使わず、マーク・名前・補足の 3 つの左右の端をそろえて列に見せる（整列）。
const IndexRow: FC<IndexRowProps> = ({ href, mark, note, title }) => (
  <li className="flex items-baseline gap-phi-4 py-phi-3">
    {hasMark(mark) && (
      // 題が 2 行に折れても、マークは 1 行目の高さに置く
      <span className="flex h-[1lh] items-center self-start text-phi-lg opacity-70">{mark}</span>
    )}
    <h2 className="flex-1 text-phi-lg font-heading">
      <a href={href} className="hover:text-primary transition-colors">
        {title}
      </a>
    </h2>
    <span className="text-phi-xs opacity-70">{note}</span>
  </li>
);

export { IndexRow };
