import type { FC } from "react";
import type { Post, PostMeta } from "../lib/posts";
import { Breadcrumbs } from "./breadcrumbs";
import type { Crumb } from "./breadcrumbs";
import { Container } from "./container";
import { TocLayout, shouldShowToc } from "./toc";
import { UpdatedAt } from "./updated-at";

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
    <a
      href={`${linkPrefix}${prev.slug}`}
      className="card bg-base-100 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="card-body p-phi-4">
        <span className="text-xs opacity-60">← 前の記事</span>
        <span className="text-sm font-medium">{prev.title}</span>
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
    <a
      href={`${linkPrefix}${next.slug}`}
      className="card bg-base-100 shadow-sm hover:shadow-md transition-shadow sm:text-right"
    >
      <div className="card-body p-phi-4">
        <span className="text-xs opacity-60">次の記事 →</span>
        <span className="text-sm font-medium">{next.title}</span>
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

// タイトルと本文はひと続きの記事なので、別々の箱に分けず
// 1枚の紙の中で罫線だけで区切る。
const PostHeader: FC<{ meta: PostMeta }> = ({ meta }) => (
  <header className="mb-phi-5 pb-phi-5 border-b border-base-300">
    <h1 className="text-2xl sm:text-3xl font-bold">{meta.title}</h1>
    <div className="text-sm opacity-70 mt-phi-1">
      <time>{new Date(meta.createdAt).toLocaleDateString("ja-JP")}</time>
      <UpdatedAt createdAt={meta.createdAt} updatedAt={meta.updatedAt} />
      {meta.category !== "" && (
        <span>
          {" "}
          •{" "}
          <a href={`/category/${meta.category}`} className="link link-hover">
            {meta.category}
          </a>
        </span>
      )}
    </div>
    {meta.tags.length > 0 && (
      <div className="flex flex-wrap gap-phi-2 mt-phi-3">
        {meta.tags.map((tag) => (
          <a className="badge badge-primary badge-outline" key={tag} href={`/tag/${tag}`}>
            {tag}
          </a>
        ))}
      </div>
    )}
  </header>
);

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
      {/* 読むための面。押せないので影は付けない */}
      <article
        className="bg-base-100 rounded-lg p-phi-5"
        data-pagefind-body={pagefindBody || undefined}
      >
        <PostHeader meta={post.meta} />
        <div className="prose-article" dangerouslySetInnerHTML={{ __html: post.html }}></div>
      </article>
      <PostNav linkPrefix={linkPrefix} next={next} prev={prev} />
    </TocLayout>
    <script dangerouslySetInnerHTML={{ __html: copyScript }} />
  </Container>
);

export { PostDetail };
