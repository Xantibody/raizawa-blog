import type { FC } from "react";
import { CategoryMark } from "../../components/marks";
import { PageHeader } from "../../components/page-header";
import { PostIndex } from "../../components/post-index";
import type { Props } from "./[category].server";

const CategoryPosts: FC<Props> = ({ category, page }) => (
  <PostIndex
    basePath={`/category/${category}`}
    linkPrefix={`/category/${category}/posts/`}
    page={page}
    header={<PageHeader mark={<CategoryMark category={category} />} title={category} showTitle />}
  />
);

export default CategoryPosts;
