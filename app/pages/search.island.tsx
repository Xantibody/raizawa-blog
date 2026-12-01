import type { FC } from "react";
import { Container } from "../components/container";
import { PageHeader } from "../components/page-header";

// Pagefind Component UI assets are generated into /pagefind/ by the post-build
// `pagefind --site dist/client` step, so they exist in production but not in `vp dev`.
const searchBox = `
<link href="/pagefind/pagefind-component-ui.css" rel="stylesheet">
<script src="/pagefind/pagefind-component-ui.js" type="module"></script>
<pagefind-searchbox></pagefind-searchbox>
<pagefind-summary></pagefind-summary>
<pagefind-results></pagefind-results>
`;

const Search: FC = () => (
  <Container>
    <PageHeader title="検索" />
    <main className="card bg-base-100 shadow-sm">
      <div className="card-body p-phi-5" dangerouslySetInnerHTML={{ __html: searchBox }}></div>
    </main>
  </Container>
);

export default Search;
