import type { FC } from "react";
import type { PostMeta } from "../lib/posts";
import { UpdatedAt } from "./updated-at";

// 一覧と記事ヘッダーで同じ部品を使う（反復）。
// 以前は区切りが縦線と「•」、タグの色も画面ごとに違っていた。
const MetaLine: FC<{ meta: PostMeta; showUpdated?: boolean }> = ({ meta, showUpdated = false }) => (
  <div className="text-phi-xs opacity-70 flex flex-wrap items-center gap-phi-2">
    <time>{new Date(meta.createdAt).toLocaleDateString("ja-JP")}</time>
    {showUpdated && <UpdatedAt createdAt={meta.createdAt} updatedAt={meta.updatedAt} />}
    {meta.category !== "" && (
      <>
        <span className="divider divider-horizontal mx-0"></span>
        <a href={`/category/${meta.category}`} className="link link-hover">
          {meta.category}
        </a>
      </>
    )}
  </div>
);

const TagList: FC<{ tags: string[] }> = ({ tags }) => {
  if (tags.length === 0) {
    return <></>;
  }
  return (
    <div className="flex flex-wrap gap-phi-2 mt-phi-2">
      {tags.map((tag) => (
        <a
          className="badge badge-outline badge-sm hover:badge-primary"
          key={tag}
          href={`/tag/${tag}`}
        >
          {tag}
        </a>
      ))}
    </div>
  );
};

export { MetaLine, TagList };
