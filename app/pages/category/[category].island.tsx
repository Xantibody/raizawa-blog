import type { FC } from "react";
import { Container } from "../../components/container";
import { PageHeader } from "../../components/page-header";
import { PostList } from "../../components/post-list";
import type { Props } from "./[category].server";

const CategoryPosts: FC<Props> = ({ category, posts }) => (
  <Container>
    <PageHeader title={category} />

    <main>
      <PostList posts={posts} linkPrefix={`/category/${category}/posts/`} />
    </main>
  </Container>
);

export default CategoryPosts;
