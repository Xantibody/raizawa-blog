import type { FC } from "react";
import { Container } from "../components/container";
import { SITE_DESCRIPTION, SITE_TITLE } from "../lib/config";

const Home: FC = () => (
  <Container>
    <main className="flex flex-col items-center justify-center min-h-[60vh]">
      <div className="card bg-base-100 shadow-sm w-full max-w-md">
        <div className="card-body items-center text-center">
          <h1 className="card-title text-3xl font-bold">{SITE_TITLE}</h1>
          <p className="text-base-content/70 mt-phi-3">{SITE_DESCRIPTION}</p>
          <div className="divider" />
          <div className="flex flex-col gap-phi-3 w-full">
            <a href="/posts" className="btn btn-primary">
              ブログ記事一覧
            </a>
            <a
              href="https://github.com/Xantibody"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline gap-phi-2"
            >
              <span className="nf nf-fa-github text-lg" />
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
        </div>
      </div>
    </main>
  </Container>
);

export default Home;
