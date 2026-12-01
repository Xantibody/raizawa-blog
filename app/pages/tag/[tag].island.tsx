import type { FC } from "react";
import { Container } from "../../components/container";
import { PageHeader } from "../../components/page-header";
import { PostList } from "../../components/post-list";
import type { Props } from "./[tag].server";

const TagPosts: FC<Props> = ({ tag, posts }) => (
  <Container>
    <PageHeader title={tag} />

    <main>
      <PostList posts={posts} linkPrefix={`/tag/${tag}/posts/`} />
    </main>
  </Container>
);

export default TagPosts;
