import type { FC } from "react";
import type { PostMeta } from "../lib/posts";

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
          <h2 className="text-lg font-bold">
            <a href={`${linkPrefix}${post.slug}`} className="hover:text-primary transition-colors">
              {post.title}
            </a>
          </h2>
          <div className="text-sm opacity-70 flex items-center gap-phi-2">
            <time>{new Date(post.createdAt).toLocaleDateString("ja-JP")}</time>
            {post.category !== "" && (
              <>
                <span className="divider divider-horizontal mx-0"></span>
                <a href={`/category/${post.category}`} className="link link-hover">
                  {post.category}
                </a>
              </>
            )}
          </div>
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-phi-2 mt-phi-2">
              {post.tags.map((tag) => (
                <a
                  className="badge badge-outline badge-sm hover:badge-primary"
                  key={tag}
                  href={`/tag/${tag}`}
                >
                  {tag}
                </a>
              ))}
            </div>
          )}
        </div>
      </li>
    ))}
  </ul>
);

export { PostList };
