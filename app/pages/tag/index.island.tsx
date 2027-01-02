import type { FC } from "react";
import { Tag } from "lucide-react";
import { Container } from "../../components/container";
import { PageHeader } from "../../components/page-header";
import { TermList } from "../../components/term-list";
import { FIRST_VIEW_ID } from "../../lib/config";
import type { Props } from "./index.server";

const TagIndex: FC<Props> = ({ tagCounts }) => (
  <Container>
    <PageHeader mark={<Tag className="mark" />} title="タグ" />
    <main id={FIRST_VIEW_ID}>
      <TermList
        terms={tagCounts.map(({ tag, count }) => ({ count, href: `/tag/${tag}`, name: tag }))}
      />
    </main>
  </Container>
);

export default TagIndex;
