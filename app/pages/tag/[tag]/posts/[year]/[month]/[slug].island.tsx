import type { FC } from "react";
import { PostDetail } from "../../../../../../components/post-detail";
import type { Props } from "./[slug].server";

const TagPostPage: FC<Props> = ({ tag, next, post, prev }) => (
  <PostDetail
    post={post}
    prev={prev}
    next={next}
    linkPrefix={`/tag/${tag}/posts/`}
    breadcrumbs={[
      { href: "/tag", label: "タグ一覧" },
      { href: `/tag/${tag}`, label: tag },
    ]}
  />
);

export default TagPostPage;
