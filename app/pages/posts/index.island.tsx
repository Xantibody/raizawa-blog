import type { FC } from "react";
import { Container } from "../../components/container";
import { PageHeader } from "../../components/page-header";
import { Pagination } from "../../components/pagination";
import { PostList } from "../../components/post-list";
import type { Props } from "./index.server";

const PostsIndex: FC<Props> = ({ posts, totalPages }) => (
  <Container>
    <PageHeader title="ブログ記事一覧" />
    <main>
      <PostList posts={posts} />
      <Pagination currentPage={1} totalPages={totalPages} />
    </main>
  </Container>
);

export default PostsIndex;
