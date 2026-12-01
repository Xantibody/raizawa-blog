import type { FC } from "react";
import { Container } from "../../../components/container";
import { PageHeader } from "../../../components/page-header";
import { Pagination } from "../../../components/pagination";
import { PostList } from "../../../components/post-list";
import type { Props } from "./[page].server";

const PostsPage: FC<Props> = ({ currentPage, posts, totalPages }) => (
  <Container>
    <PageHeader title={`ブログ記事一覧 - ページ ${currentPage}`} />
    <main>
      <PostList posts={posts} />
      <Pagination currentPage={currentPage} totalPages={totalPages} />
    </main>
  </Container>
);

export default PostsPage;
