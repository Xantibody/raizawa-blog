import type { FC, ReactNode } from "react";
import { IndexRow } from "./index-row";

interface Term {
  count: number;
  href: string;
  mark?: ReactNode;
  name: string;
}

// カテゴリ一覧とタグ一覧。多い順に並べて、よく書いているものを位置で見せる。
const TermList: FC<{ terms: Term[] }> = ({ terms }) => (
  <ul>
    {terms
      .toSorted((termA, termB) => termB.count - termA.count)
      .map((term) => (
        <IndexRow
          key={term.href}
          count={
            <>
              {term.count}
              <span className="sr-only">件の記事</span>
            </>
          }
          href={term.href}
          mark={term.mark}
          title={term.name}
        />
      ))}
  </ul>
);

export { TermList };
