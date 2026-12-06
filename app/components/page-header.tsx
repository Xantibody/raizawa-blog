import type { FC } from "react";

// 見出しは押せないので箱に入れない。地の上に直接置く。
// 記事タイトルと同じ大きさにして、ページの見出しはどこでも同じに見せる（反復）。
const PageHeader: FC<{ title: string }> = ({ title }) => (
  <header className="mb-phi-5">
    <h1 className="text-phi-3xl font-heading">{title}</h1>
  </header>
);

export { PageHeader };
