import type { FC } from "react";
import { Container } from "../../components/container";
import { PageHeader } from "../../components/page-header";
import type { Props } from "./index.server";

const CategoryIndex: FC<Props> = ({ categoryCounts }) => (
  <Container>
    <PageHeader title="カテゴリ一覧" />

    <main>
      <ul className="space-y-phi-4">
        {categoryCounts.map(({ category, count }) => (
          <li className="card bg-base-100 shadow-sm" key={category}>
            <div className="card-body p-phi-4">
              <h2 className="card-title">
                <a href={`/category/${category}`} className="link link-hover">
                  {category}
                </a>
              </h2>
              <div className="text-sm text-base-content/70">{count}件の記事</div>
            </div>
          </li>
        ))}
      </ul>
    </main>
  </Container>
);

export default CategoryIndex;
