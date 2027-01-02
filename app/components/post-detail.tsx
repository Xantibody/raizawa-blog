import type { FC } from "react";
import { FIRST_VIEW_ID } from "../lib/config";
import { splitDate } from "../lib/date";
import type { Post, PostMeta } from "../lib/posts";
import { Breadcrumbs } from "./breadcrumbs";
import type { Crumb } from "./breadcrumbs";
import { Container } from "./container";
import { MetaLine, TagList } from "./post-meta";
import { TocLayout, shouldShowToc } from "./toc";

const copyScript = `document.querySelectorAll('.copy-button').forEach(button => {
  button.addEventListener('click', async () => {
    const wrapper = button.closest('.code-block-wrapper');
    const code = wrapper.querySelector('code');
    const text = code.innerText.replace(/^\\d+\\s*/gm, '');
    await navigator.clipboard.writeText(text);
    button.textContent = 'Copied!';
    button.classList.add('copied');
    setTimeout(() => { button.textContent = 'Copy'; button.classList.remove('copied'); }, 2000);
  });
});`;

const PrevPostLink: FC<{ linkPrefix: string; prev: PostMeta | undefined }> = ({
  linkPrefix,
  prev,
}) => {
  if (prev === undefined) {
    return <div />;
  }
  return (
    <a href={`${linkPrefix}${prev.slug}`} className="group">
      <div className="flex flex-col gap-phi-1">
        <span className="text-phi-xs opacity-60">← 前の記事</span>
        <span className="text-phi-base font-medium group-hover:text-primary transition-colors">
          {prev.title}
        </span>
      </div>
    </a>
  );
};

const NextPostLink: FC<{ linkPrefix: string; next: PostMeta | undefined }> = ({
  linkPrefix,
  next,
}) => {
  if (next === undefined) {
    return <></>;
  }
  return (
    <a href={`${linkPrefix}${next.slug}`} className="group sm:text-right">
      <div className="flex flex-col gap-phi-1">
        <span className="text-phi-xs opacity-60">次の記事 →</span>
        <span className="text-phi-base font-medium group-hover:text-primary transition-colors">
          {next.title}
        </span>
      </div>
    </a>
  );
};

const PostNav: FC<{
  linkPrefix: string;
  next: PostMeta | undefined;
  prev: PostMeta | undefined;
}> = ({ linkPrefix, next, prev }) => {
  if (prev === undefined && next === undefined) {
    return <></>;
  }
  return (
    <nav className="grid grid-cols-1 sm:grid-cols-2 gap-phi-4 mt-phi-6 pt-phi-5 border-t border-base-300">
      <PrevPostLink prev={prev} linkPrefix={linkPrefix} />
      <NextPostLink next={next} linkPrefix={linkPrefix} />
    </nav>
  );
};

// The title and the body are one article, so a rule separates them instead of two boxes.
// タイトルは本文の h2 (phi-2xl) より一段大きくする（コントラスト）
const PostHeader: FC<{ meta: PostMeta }> = ({ meta }) => (
  <header id={FIRST_VIEW_ID} className="mb-phi-5 pb-phi-5 border-b border-base-300">
    <h1 className="text-phi-3xl font-heading mb-phi-1">{meta.title}</h1>
    <MetaLine meta={meta} showUpdated />
    <TagList tags={meta.tags} />
  </header>
);

// 検索結果にも、記事一覧と同じマークと日付を出すために持たせる
const searchAttributes = (meta: PostMeta): Record<`data-${string}`, string> => {
  const { monthDay, year } = splitDate(meta.createdAt);
  return {
    "data-category": meta.category,
    "data-date": `${year}/${monthDay}`,
    "data-pagefind-body": "true",
    "data-pagefind-meta": "category[data-category], date[data-date]",
  };
};

interface PostDetailProps {
  breadcrumbs?: Crumb[];
  linkPrefix: string;
  next: PostMeta | undefined;
  pagefindBody?: boolean;
  post: Post;
  prev: PostMeta | undefined;
}

const PostDetail: FC<PostDetailProps> = ({
  breadcrumbs = [],
  linkPrefix,
  next,
  pagefindBody = false,
  post,
  prev,
}) => (
  <Container wide={shouldShowToc(post.toc)}>
    <TocLayout items={post.toc}>
      {breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}
      {/* Placed straight on the page background: there is only one surface */}
      <article {...(pagefindBody && searchAttributes(post.meta))}>
        <PostHeader meta={post.meta} />
        <div className="prose-article" dangerouslySetInnerHTML={{ __html: post.html }}></div>
      </article>
      <PostNav linkPrefix={linkPrefix} next={next} prev={prev} />
    </TocLayout>
    <script dangerouslySetInnerHTML={{ __html: copyScript }} />
  </Container>
);

export { PostDetail };
