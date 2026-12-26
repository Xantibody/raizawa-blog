import type { FC } from "react";
import { CoffeeCup } from "../../components/coffee-items";
import { Container } from "../../components/container";
import { PageHeader } from "../../components/page-header";
import type { Bean, Cup } from "../../lib/coffee";
import { toLocalDate } from "../../lib/date";
import type { Props } from "./index.server";

const BeanMeta: FC<{ bean: Bean; latest: Cup }> = ({ bean, latest }) => (
  <div className="text-phi-xs opacity-70 flex flex-wrap items-center gap-x-phi-3">
    {bean.roaster !== undefined && <span>{bean.roaster}</span>}
    <span>{bean.cups.length}杯の記録</span>
    <span>
      最後は <time dateTime={latest.day}>{toLocalDate(latest.day)}</time>
    </span>
  </div>
);

const BeanSummary: FC<{ bean: Bean }> = ({ bean }) => {
  const [latest] = bean.cups;
  return (
    <li className="flex flex-col gap-phi-1">
      <h2 className="text-phi-lg font-heading">
        <a href={`/coffee/${bean.id}`} className="hover:text-primary transition-colors">
          {bean.name}
        </a>
      </h2>
      {latest !== undefined && (
        <>
          <BeanMeta bean={bean} latest={latest} />
          <div className="mt-phi-2">
            <CoffeeCup cup={latest} />
          </div>
        </>
      )}
    </li>
  );
};

const CoffeeIndex: FC<Props> = ({ beans }) => (
  <Container>
    <PageHeader title="珈琲の記録" />
    <main>
      {beans.length === 0 && <p>まだ記録がありません。</p>}
      <ul className="space-y-phi-6">
        {beans.map((bean) => (
          <BeanSummary key={bean.id} bean={bean} />
        ))}
      </ul>
    </main>
  </Container>
);

export default CoffeeIndex;
