import type { FC, ReactNode } from "react";

// 見出しはマークと名前を並べる。マークだけだと、初めて来た人には何のページか伝わらない。
// 見出しは押せないので箱に入れない。地の上に直接置く。
const PageHeader: FC<{ mark: ReactNode; title: string }> = ({ mark, title }) => (
  <header className="mb-phi-5">
    <h1 className="flex items-center gap-phi-4 text-phi-2xl font-heading">
      {mark}
      {title}
    </h1>
  </header>
);

export { PageHeader };
