import type { FC } from "react";
import { Tag } from "lucide-react";
import { PageHeader } from "../../components/page-header";
import { PostIndex } from "../../components/post-index";
import type { Props } from "./[tag].server";

const TagPosts: FC<Props> = ({ tag, page }) => (
  <PostIndex
    basePath={`/tag/${tag}`}
    linkPrefix={`/tag/${tag}/posts/`}
    page={page}
    header={<PageHeader mark={<Tag className="mark" />} title={tag} showTitle />}
  />
);

export default TagPosts;
