import type { FC, ReactNode } from "react";
import { FIRST_VIEW_ID } from "../lib/config";
import type { Page } from "../lib/pagination";
import type { PostMeta } from "../lib/posts";
import { Container } from "./container";
import { Pagination } from "./pagination";
import { PostList } from "./post-list";

interface PostIndexProps {
  basePath: string;
  header: ReactNode;
  linkPrefix: string;
  page: Page<PostMeta>;
  showCategory?: boolean;
}

// 全記事・カテゴリ・タグの一覧は、2 ページ目以降も含めて全部この 1 枚で出す（反復）
const PostIndex: FC<PostIndexProps> = ({
  basePath,
  header,
  linkPrefix,
  page: { currentPage, posts, totalPages },
  showCategory = false,
}) => (
  <Container>
    {header}
    <main id={FIRST_VIEW_ID}>
      <PostList posts={posts} linkPrefix={linkPrefix} showCategory={showCategory} />
      <Pagination basePath={basePath} currentPage={currentPage} totalPages={totalPages} />
    </main>
  </Container>
);

export { PostIndex };
