import type { FC } from "react";
import { PostDetail } from "../../../../components/post-detail";
import type { Props } from "./[slug].server";

const PostPage: FC<Props> = ({ next, post, prev }) => (
  <PostDetail post={post} prev={prev} next={next} linkPrefix="/posts/" pagefindBody />
);

export default PostPage;
