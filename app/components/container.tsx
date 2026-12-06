import type { FC, ReactNode } from "react";

// Pages with a table of contents need room for it beside the article.
// The header reads data-wide to match this width (.header-inner in style.css)
const containerWidth = (wide: boolean): string => {
  if (wide) {
    return "max-w-6xl";
  }
  return "max-w-3xl";
};

const Container: FC<{ wide?: boolean; children: ReactNode }> = ({ wide = false, children }) => (
  <div
    className={`container mx-auto ${containerWidth(wide)} px-phi-4 py-phi-5`}
    data-wide={wide || undefined}
  >
    {children}
  </div>
);

export { Container };
