import type { FC } from "react";
import type { Bean, Cup } from "../lib/coffee";
import { toLocalDate } from "../lib/date";
import { changeColor } from "./coffee-items";

const Cell: FC<{ column: string; cup: Cup }> = ({ column, cup }) => {
  const item = cup.items.find(({ label }) => label === column);
  if (item === undefined) {
    return <td />;
  }
  return (
    <td className={`pt-phi-3 pr-phi-5 ${changeColor(item) ?? ""}`}>
      {item.value}
      {item.before !== undefined && <span className="sr-only">（変えた）</span>}
    </td>
  );
};

const CupRows: FC<{ columns: string[]; cup: Cup }> = ({ columns, cup }) => (
  <tbody className="border-t border-base-300">
    <tr>
      <th scope="row" className="pt-phi-3 pr-phi-5 font-normal">
        <time dateTime={cup.day}>{toLocalDate(cup.day)}</time>
      </th>
      {columns.map((column) => (
        <Cell key={column} column={column} cup={cup} />
      ))}
    </tr>
    <tr>
      <td colSpan={columns.length + 1} className="pt-phi-1 pb-phi-3">
        {/* 表を横に動かしても、ひとことは画面の幅に収めて動かさない。
            幅は Container（max-w-3xl と左右の phi-4）の内側 */}
        <p className="sticky left-0 w-[min(100vw-2rem,46rem)] font-body whitespace-pre-line">
          {cup.note}
        </p>
      </td>
    </tr>
  </tbody>
);

// 1 杯 1 行。列にするのは変えた項目と味だけで、毎回同じ項目は「いつもの淹れ方」に出す
const CoffeeLog: FC<{ bean: Bean }> = ({ bean: { columns, cups } }) => (
  <>
    {cups.some(({ items }) => items.some(({ before }) => before !== undefined)) && (
      <p className="mb-phi-3 text-phi-xs opacity-70">
        前の1杯から<span className="text-change">変えたところ</span>に色を付けています。
      </p>
    )}
    {/* 位置を持つ sr-only の文字は、relative が無いと箱の外へはみ出す */}
    <div className="relative overflow-x-auto">
      <table className="w-full text-left whitespace-nowrap tabular-nums">
        <thead>
          <tr>
            {["日付", ...columns].map((label) => (
              <th
                key={label}
                scope="col"
                className="pb-phi-2 pr-phi-5 text-phi-xs font-normal opacity-70"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        {cups.map((cup) => (
          <CupRows key={cup.id} columns={columns} cup={cup} />
        ))}
      </table>
    </div>
  </>
);

export { CoffeeLog };
