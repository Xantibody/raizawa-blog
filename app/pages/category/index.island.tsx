import type { FC } from "react";
import { Container } from "../../components/container";
import { PageHeader } from "../../components/page-header";
import { TermList } from "../../components/term-list";
import type { Props } from "./index.server";

const CategoryIndex: FC<Props> = ({ categoryCounts }) => (
  <Container>
    <PageHeader title="カテゴリ一覧" />
    <main>
      <TermList
        terms={categoryCounts.map(({ category, count }) => ({
          count,
          href: `/category/${category}`,
          name: category,
        }))}
      />
    </main>
  </Container>
);

export default CategoryIndex;
