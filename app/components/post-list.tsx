import type { FC } from "react";
import type { PostMeta } from "../lib/posts";

interface PostListProps {
  posts: PostMeta[];
  // カテゴリ/タグ経由の記事URLもあるので、呼ぶ側が前置きを決める
  linkPrefix?: string;
}

const PostList: FC<PostListProps> = ({ posts, linkPrefix = "/posts/" }) => (
  <ul className="space-y-phi-4">
    {posts.map((post) => (
      <li className="card bg-base-100 shadow-md hover:shadow-lg transition-shadow" key={post.slug}>
        <div className="card-body p-phi-4">
          <h2 className="card-title text-lg">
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
            <div className="card-actions justify-start mt-phi-3">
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
