import type { FC } from "react";

interface Term {
  count: number;
  href: string;
  name: string;
}

// カテゴリ一覧とタグ一覧。記事一覧と同じ「見出し + 薄い補足」の形にそろえる（反復）。
// 以前はカードに入れていたが、並びを見せるだけの箱だったので外した。
const TermList: FC<{ terms: Term[] }> = ({ terms }) => (
  <ul className="space-y-phi-5">
    {terms.map((term) => (
      <li key={term.href} className="flex flex-col gap-phi-1">
        <h2 className="text-phi-lg font-heading">
          <a href={term.href} className="hover:text-primary transition-colors">
            {term.name}
          </a>
        </h2>
        <div className="text-phi-xs opacity-70">{term.count}件の記事</div>
      </li>
    ))}
  </ul>
);

export { TermList };
