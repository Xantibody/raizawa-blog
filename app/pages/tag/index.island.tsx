import type { FC } from "react";
import { Container } from "../../components/container";
import { PageHeader } from "../../components/page-header";
import type { Props } from "./index.server";

const TagIndex: FC<Props> = ({ tagCounts }) => (
  <Container>
    <PageHeader title="タグ一覧" />

    <main>
      <ul className="space-y-phi-4">
        {tagCounts.map(({ tag, count }) => (
          <li className="card bg-base-100 shadow-sm" key={tag}>
            <div className="card-body p-phi-4">
              <h2 className="card-title">
                <a href={`/tag/${tag}`} className="link link-hover">
                  {tag}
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

export default TagIndex;
