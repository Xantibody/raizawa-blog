import type { FC, ReactNode } from "react";

// Pagefind のテンプレートは文字列で組むので、部品が使えない所ではこのクラスを使う
const MARKED = {
  // 文字が 2 行に折れても、マークは 1 行目の真ん中に置く
  mark: "flex h-[1lh] flex-none items-center self-start",
  row: "flex min-w-0 items-baseline gap-phi-3",
} as const;

interface MarkedProps {
  children: ReactNode;
  // 無いときは文字だけを出す
  mark?: ReactNode;
  // マークの側だけを変えるとき（薄くする、列の幅を決める）に足す
  markClass?: string;
}

// マークと文字のひと組。高さの合わせ方と間の幅をここだけで決めて、どこに置いても
// 同じにそろえる（反復）。間は狭くして、ひと組に見せる（近接）。
// 書体ごとの高さの補正は style.css の .mark にある。
const Marked: FC<MarkedProps> = ({ children, mark, markClass = "" }) => (
  <span className={MARKED.row}>
    {mark !== undefined && mark !== false && (
      <span className={`${MARKED.mark} ${markClass}`}>{mark}</span>
    )}
    {children}
  </span>
);

export { MARKED, Marked };
