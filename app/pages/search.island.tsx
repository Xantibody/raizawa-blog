import type { FC } from "react";
import { Search as SearchMark } from "lucide-react";
import { Container } from "../components/container";
import { INDEX_ROW } from "../components/index-row";
import { MARKED } from "../components/marked";
import { CategoryMark } from "../components/marks";
import { PageHeader } from "../components/page-header";
import { FIRST_VIEW_ID } from "../lib/config";
import { getCategories } from "../lib/posts";

// Pagefind Component UI assets are generated into /pagefind/ by the post-build
// `pagefind --site dist/client` step, so they exist in production but not in `vp dev`.
//
// 検索欄は pagefind-input を使う。pagefind-searchbox は候補の一覧も出すので、
// 下の結果と同じ記事が二重に並ぶ。結果の 1 行は記事一覧と同じマークと題で始める。
// 日付は年まで要るので列にせず、題の下の抜粋と並べる（スマホで題の幅を取らないように）。
const searchBox = `
<link href="/pagefind/pagefind-component-ui.css" rel="stylesheet">
<script src="/pagefind/pagefind-component-ui.js" type="module"></script>
<pagefind-input placeholder="記事をさがす"></pagefind-input>
<pagefind-summary></pagefind-summary>
<pagefind-results>
  <script type="text/pagefind-template">
    <li class="flex ${INDEX_ROW.row}">
      <div class="${MARKED.row}">
        <span class="${MARKED.mark}"><svg class="mark"><use href="#mark-{{ meta.category }}"></use></svg></span>
        <div class="min-w-0">
          <a class="${INDEX_ROW.link}" href="{{ meta.url | default(url) | safeUrl }}">{{ meta.title }}</a>
          <p class="flex items-baseline gap-phi-3">
            <time class="${INDEX_ROW.date}">{{ meta.date }}</time>
            <span class="search-excerpt">{{+ excerpt +}}</span>
          </p>
        </div>
      </div>
    </li>
  </script>
</pagefind-results>
`;

const Search: FC = () => (
  <Container>
    <PageHeader mark={<SearchMark className="mark" />} title="検索" />
    {/* 結果はブラウザで組まれるので、マークの形だけ先に置いて <use> で呼び出す */}
    <svg className="sr-only" aria-hidden="true">
      {getCategories().map((category) => (
        <symbol key={category} id={`mark-${category}`} viewBox="0 0 24 24">
          <CategoryMark category={category} />
        </symbol>
      ))}
    </svg>
    {/* 検索欄も地の上に直接置く。箱は並びを見せるだけで、読む助けにならない */}
    <main
      id={FIRST_VIEW_ID}
      className="search"
      dangerouslySetInnerHTML={{ __html: searchBox }}
    ></main>
  </Container>
);

export default Search;
