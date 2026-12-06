import type { FC } from "react";
import { Container } from "../components/container";
import { PageHeader } from "../components/page-header";
import { SITE_DESCRIPTION, SITE_TITLE } from "../lib/config";

// 他のページと同じ左端・同じ見出しで始める（整列・反復）。
// 以前は中央寄せのカードに入れていたが、押せないものを箱に入れていた。
const Home: FC = () => (
  <Container>
    <PageHeader title={SITE_TITLE} />
    <main>
      <p className="opacity-70">{SITE_DESCRIPTION}</p>
      <div className="flex flex-wrap gap-phi-3 mt-phi-5">
        <a href="/posts" className="btn btn-primary">
          ブログ記事一覧
        </a>
        <a
          href="https://github.com/Xantibody"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline gap-phi-2"
        >
          <span className="nf nf-fa-github text-phi-lg" />
          GitHub
        </a>
        <a
          href="https://zenn.dev/master_peace_36"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline gap-phi-2"
        >
          Zenn
        </a>
      </div>
    </main>
  </Container>
);

export default Home;
