import type { FC } from "react";
import { BookOpen } from "lucide-react";
import { PageHeader } from "../../components/page-header";
import { PostIndex } from "../../components/post-index";
import type { Props } from "./index.server";

const PostsIndex: FC<Props> = ({ page }) => (
  <PostIndex
    basePath="/posts"
    linkPrefix="/posts/"
    page={page}
    showCategory
    header={<PageHeader mark={<BookOpen className="mark" />} title="記事" />}
  />
);

export default PostsIndex;
