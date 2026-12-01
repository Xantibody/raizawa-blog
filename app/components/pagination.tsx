import type { FC } from "react";
import { getPageHref, getPageNumbers, getPrevHref } from "../lib/pagination";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
}

const Pagination: FC<PaginationProps> = ({ currentPage, totalPages }) => {
  const prevHref = getPrevHref(currentPage);
  const pageNumbers = getPageNumbers(currentPage, totalPages);

  return (
    <div className="flex justify-center mt-phi-6 pt-phi-5 border-t border-base-300">
      <div className="join">
        {currentPage > 1 && (
          <a href={prevHref} className="join-item btn btn-sm">
            «
          </a>
        )}
        {pageNumbers.map((pageNum, index) => {
          if (pageNum === "...") {
            return (
              <span key={`ellipsis-${index}`} className="join-item btn btn-sm btn-disabled">
                ...
              </span>
            );
          }
          const pageNumber = Number(pageNum);
          if (pageNumber === currentPage) {
            return (
              <span key={pageNumber} className="join-item btn btn-sm btn-primary">
                {pageNumber}
              </span>
            );
          }
          return (
            <a key={pageNumber} href={getPageHref(pageNumber)} className="join-item btn btn-sm">
              {pageNumber}
            </a>
          );
        })}
        {currentPage < totalPages && (
          <a href={getPageHref(currentPage + 1)} className="join-item btn btn-sm">
            »
          </a>
        )}
      </div>
    </div>
  );
};

export { Pagination };
