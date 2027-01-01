import type { FC } from "react";
import { Tag } from "lucide-react";
import { Container } from "../../components/container";
import { PageHeader } from "../../components/page-header";
import { TermList } from "../../components/term-list";
import type { Props } from "./index.server";

const TagIndex: FC<Props> = ({ tagCounts }) => (
  <Container>
    <PageHeader mark={<Tag className="mark" />} title="タグ" />
    <main>
      <TermList
        terms={tagCounts.map(({ tag, count }) => ({ count, href: `/tag/${tag}`, name: tag }))}
      />
    </main>
  </Container>
);

export default TagIndex;
