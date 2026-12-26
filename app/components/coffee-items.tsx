import type { FC } from "react";
import { SCORE_MAX } from "../lib/coffee";
import type { Cup, Item } from "../lib/coffee";

const Score: FC<{ value: number }> = ({ value }) => (
  <>
    <span className="sr-only">{`${SCORE_MAX}段階の${value}`}</span>
    <span className="tracking-widest" aria-hidden="true">
      {"●".repeat(value)}
      <span className="opacity-20">{"●".repeat(SCORE_MAX - value)}</span>
    </span>
  </>
);

const ItemValue: FC<{ value: Item["value"] }> = ({ value }) => {
  if (typeof value === "number") {
    return <Score value={value} />;
  }
  return <>{value}</>;
};

const changeColor = ({ before }: Item): string | undefined => {
  if (before === undefined) {
    return undefined;
  }
  return "text-change";
};

// 項目の名前は薄い補足、値は本文の大きさ。日付やタグと同じ見せ方にそろえる（反復）
const CoffeeItems: FC<{ items: Item[] }> = ({ items }) => (
  <dl className="flex flex-wrap gap-x-phi-5 gap-y-phi-1">
    {items.map((item) => (
      <div key={item.label} className="flex items-baseline gap-phi-2">
        <dt className="shrink-0 text-phi-xs opacity-70">{item.label}</dt>
        <dd className={changeColor(item)}>
          <ItemValue value={item.value} />
          {item.before !== undefined && (
            <span className="ml-phi-2 text-phi-xs text-base-content/70">前回 {item.before}</span>
          )}
        </dd>
      </div>
    ))}
  </dl>
);

const isScore = ({ value }: Item): boolean => typeof value === "number";

// 淹れ方と味は別のことなので、行を分ける（近接）
const CoffeeCup: FC<{ cup: Cup }> = ({ cup }) => (
  <div className="flex flex-col gap-phi-2">
    <CoffeeItems items={cup.items.filter((item) => !isScore(item))} />
    <CoffeeItems items={cup.items.filter((item) => isScore(item))} />
    {cup.note !== undefined && <p className="font-body whitespace-pre-line">{cup.note}</p>}
  </div>
);

export { CoffeeCup, CoffeeItems, changeColor };
