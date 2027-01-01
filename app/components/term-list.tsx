import type { FC, ReactNode } from "react";
import { INDEX_ROW } from "./index-row";
import { Marked } from "./marked";

interface Term {
  count: number;
  href: string;
  mark?: ReactNode;
  name: string;
}

// カテゴリ一覧とタグ一覧。多い順に並べて、よく書いているものを位置で見せる。
// 件数は、いちばん長い名前のすぐ右に 1 列でそろえる。名前の直後に置くと数字の位置が行ごとに
// ずれ（整列）、画面の右端に置くと名前から離れすぎる（近接）。
// 名前の列は 12rem（日本語で 9 文字ほど）まで。長い名前が 1 つあるだけで数字の列が右へ動き、
// 短い名前から離れてしまうので、それより長い名前は折り返す。
const TermList: FC<{ terms: Term[] }> = ({ terms }) => (
  <ul className="grid w-fit grid-cols-[fit-content(12rem)_auto]">
    {terms
      .toSorted((termA, termB) => termB.count - termA.count)
      .map(({ count, href, mark, name }) => (
        <li key={href} className={`col-span-full grid grid-cols-subgrid ${INDEX_ROW.row}`}>
          <Marked mark={mark} markClass={INDEX_ROW.mark}>
            <a href={href} className={`wrap-anywhere ${INDEX_ROW.link}`}>
              {name}
            </a>
          </Marked>
          <span className={INDEX_ROW.count}>
            {count}
            <span className="sr-only">件の記事</span>
          </span>
        </li>
      ))}
  </ul>
);

export { TermList };
