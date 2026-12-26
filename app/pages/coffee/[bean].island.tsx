import type { FC, ReactNode } from "react";
import { Breadcrumbs } from "../../components/breadcrumbs";
import { CoffeeItems } from "../../components/coffee-items";
import { CoffeeLog } from "../../components/coffee-log";
import { Container } from "../../components/container";
import { PageHeader } from "../../components/page-header";
import type { Bean } from "../../lib/coffee";
import type { Props } from "./[bean].server";

const Section: FC<{ children: ReactNode; title: string }> = ({ children, title }) => (
  <section className="mt-phi-6">
    <h2 className="mb-phi-3 text-phi-xl font-heading">{title}</h2>
    {children}
  </section>
);

const BeanDetails: FC<{ bean: Bean }> = ({ bean }) => (
  <div className="flex flex-col gap-phi-2">
    {bean.roaster !== undefined && <p className="text-phi-xs opacity-70">{bean.roaster}</p>}
    <CoffeeItems items={bean.details} />
    {bean.label !== undefined && <p className="font-body whitespace-pre-line">{bean.label}</p>}
  </div>
);

const CoffeeBean: FC<Props> = ({ bean }) => (
  <Container>
    <Breadcrumbs items={[{ href: "/coffee", label: "珈琲の記録" }]} />
    <PageHeader title={bean.name} />
    <main>
      <BeanDetails bean={bean} />
      {bean.usual.length > 0 && (
        <Section title="いつもの淹れ方">
          <CoffeeItems items={bean.usual} />
        </Section>
      )}
      <Section title={`${bean.cups.length}杯の記録`}>
        <CoffeeLog bean={bean} />
      </Section>
    </main>
  </Container>
);

export default CoffeeBean;
