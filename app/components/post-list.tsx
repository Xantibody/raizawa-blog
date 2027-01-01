import type { FC } from "react";
import { splitDate } from "../lib/date";
import type { PostMeta } from "../lib/posts";
import { IndexRow } from "./index-row";
import { CategoryMark } from "./marks";

interface PostListProps {
  // カテゴリ/タグ経由の記事URLもあるので、呼ぶ側が前置きを決める
  linkPrefix: string;
  posts: PostMeta[];
  // 1 つのカテゴリだけを並べる一覧では、どの行も同じマークになるので出さない
  showCategory: boolean;
}

// 年は変わり目に 1 回だけ、日付の列の上に置く
const startsYear = (posts: PostMeta[], index: number): boolean => {
  const [previous, current] = [posts[index - 1], posts[index]];
  return (
    current !== undefined &&
    (previous === undefined ||
      splitDate(previous.createdAt).year !== splitDate(current.createdAt).year)
  );
};

const LabelledCategory: FC<{ category: string }> = ({ category }) => (
  <>
    <CategoryMark category={category} />
    <span className="sr-only">{category}</span>
  </>
);

const PostList: FC<PostListProps> = ({ linkPrefix, posts, showCategory }) => (
  <ul>
    {posts.flatMap((post, index) => [
      startsYear(posts, index) && (
        <li key={`year-${post.slug}`} className="text-right text-phi-xs opacity-70">
          {splitDate(post.createdAt).year}
        </li>
      ),
      <IndexRow
        key={post.slug}
        href={`${linkPrefix}${post.slug}`}
        mark={showCategory && <LabelledCategory category={post.category} />}
        note={<time dateTime={post.createdAt}>{splitDate(post.createdAt).monthDay}</time>}
        title={post.title}
      />,
    ])}
  </ul>
);

export { PostList };
