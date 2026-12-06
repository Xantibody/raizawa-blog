import type { FC } from "react";
import type { PostMeta } from "../lib/posts";
import { MetaLine, TagList } from "./post-meta";

interface PostListProps {
  posts: PostMeta[];
  // カテゴリ/タグ経由の記事URLもあるので、呼ぶ側が前置きを決める
  linkPrefix?: string;
}

const PostList: FC<PostListProps> = ({ posts, linkPrefix = "/posts/" }) => (
  <ul className="space-y-phi-5">
    {posts.map((post) => (
      <li key={post.slug}>
        <div className="flex flex-col gap-phi-1">
          <h2 className="text-phi-lg font-heading">
            <a href={`${linkPrefix}${post.slug}`} className="hover:text-primary transition-colors">
              {post.title}
            </a>
          </h2>
          <MetaLine meta={post} />
          <TagList tags={post.tags} />
        </div>
      </li>
    ))}
  </ul>
);

export { PostList };
