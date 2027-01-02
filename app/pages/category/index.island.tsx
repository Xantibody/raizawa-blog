import type { FC } from "react";
import { Shapes } from "lucide-react";
import { Container } from "../../components/container";
import { CategoryMark } from "../../components/marks";
import { PageHeader } from "../../components/page-header";
import { TermList } from "../../components/term-list";
import { FIRST_VIEW_ID } from "../../lib/config";
import type { Props } from "./index.server";

const CategoryIndex: FC<Props> = ({ categoryCounts }) => (
  <Container>
    <PageHeader mark={<Shapes className="mark" />} title="カテゴリ" />
    <main id={FIRST_VIEW_ID}>
      <TermList
        terms={categoryCounts.map(({ category, count }) => ({
          count,
          href: `/category/${category}`,
          mark: <CategoryMark category={category} />,
          name: category,
        }))}
      />
    </main>
  </Container>
);

export default CategoryIndex;
