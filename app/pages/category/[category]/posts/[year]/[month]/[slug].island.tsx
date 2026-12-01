import type { FC } from "react";
import { PostDetail } from "../../../../../../components/post-detail";
import type { Props } from "./[slug].server";

const CategoryPostPage: FC<Props> = ({ category, next, post, prev }) => (
  <PostDetail
    post={post}
    prev={prev}
    next={next}
    linkPrefix={`/category/${category}/posts/`}
    breadcrumbs={[
      { href: "/category", label: "カテゴリ一覧" },
      { href: `/category/${category}`, label: category },
    ]}
  />
);

export default CategoryPostPage;
