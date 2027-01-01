import type { FC } from "react";
import { groupByYear, splitDate } from "../lib/date";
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

const LabelledCategory: FC<{ category: string }> = ({ category }) => (
  <>
    <CategoryMark category={category} />
    <span className="sr-only">{category}</span>
  </>
);

// 年はまとまりの見出し、日付は 1 件の補足。役割が違うので、大きさと書体も変える（コントラスト）。
// 年と日付の左端はそろえて、上下で 1 つの日付に読めるようにする（整列）。
const PostList: FC<PostListProps> = ({ linkPrefix, posts, showCategory }) => (
  <div className="flex flex-col gap-phi-5">
    {groupByYear(posts).map(([year, postsOfYear]) => (
      <section key={year}>
        <h2 className="text-phi-xl font-heading">{year}</h2>
        <ul>
          {postsOfYear.map((post) => (
            <IndexRow
              key={post.slug}
              date={<time dateTime={post.createdAt}>{splitDate(post.createdAt).monthDay}</time>}
              href={`${linkPrefix}${post.slug}`}
              mark={showCategory && <LabelledCategory category={post.category} />}
              title={post.title}
            />
          ))}
        </ul>
      </section>
    ))}
  </div>
);

export { PostList };
