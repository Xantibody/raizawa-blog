import type { FC } from "react";
import { Search as SearchMark } from "lucide-react";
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
    <PageHeader mark={<SearchMark className="mark" />} title="検索" />
    {/* 検索欄も地の上に直接置く。箱は並びを見せるだけで、読む助けにならない */}
    <main dangerouslySetInnerHTML={{ __html: searchBox }}></main>
  </Container>
);

export default Search;
