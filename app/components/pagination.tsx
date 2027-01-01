import type { FC } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getPageHref } from "../lib/pagination";

interface PaginationProps {
  basePath: string;
  currentPage: number;
  totalPages: number;
}

const ARROW_CLASS = "inline-flex p-phi-2 text-phi-xl hover:text-primary transition-colors";

const ariaCurrent = (current: boolean): "page" | undefined => {
  if (current) {
    return "page";
  }
  return undefined;
};

const PageDot: FC<{ current: boolean; href: string; page: number }> = ({ current, href, page }) => (
  <a
    href={href}
    aria-label={`${page}ページ目`}
    aria-current={ariaCurrent(current)}
    className="group flex h-phi-6 w-phi-4 items-center justify-center sm:w-phi-5"
  >
    <span className="size-phi-3 scale-75 rounded-full border border-base-content/60 transition-colors group-hover:border-primary group-aria-[current]:scale-100 group-aria-[current]:border-primary group-aria-[current]:bg-primary" />
  </a>
);

// 「2 ページ目」を文字で書かず、点の並びのどこにいるかで見せる。
// 前後は記事の末尾と同じ、左右の端の矢印（反復）。
const Pagination: FC<PaginationProps> = ({ basePath, currentPage, totalPages }) => {
  if (totalPages <= 1) {
    return <></>;
  }
  return (
    <nav aria-label="ページ送り" className="mt-phi-5 grid grid-cols-[1fr_auto_1fr] items-center">
      <div>
        {currentPage > 1 && (
          <a
            href={getPageHref(basePath, currentPage - 1)}
            rel="prev"
            aria-label="新しい記事"
            className={`${ARROW_CLASS} -ml-phi-2`}
          >
            <ArrowLeft className="mark" />
          </a>
        )}
      </div>
      <div className="flex flex-wrap justify-center">
        {Array.from({ length: totalPages }, (_unused, index) => index + 1).map((page) => (
          <PageDot
            key={page}
            current={page === currentPage}
            href={getPageHref(basePath, page)}
            page={page}
          />
        ))}
      </div>
      <div className="text-right">
        {currentPage < totalPages && (
          <a
            href={getPageHref(basePath, currentPage + 1)}
            rel="next"
            aria-label="古い記事"
            className={`${ARROW_CLASS} -mr-phi-2`}
          >
            <ArrowRight className="mark" />
          </a>
        )}
      </div>
    </nav>
  );
};

export { Pagination };
