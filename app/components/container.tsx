import type { FC, ReactNode } from "react";

// Pages with a table of contents need room for it beside the article
const containerWidth = (wide: boolean): string => {
  if (wide) {
    return "max-w-6xl";
  }
  return "max-w-3xl";
};

const Container: FC<{ wide?: boolean; children: ReactNode }> = ({ wide = false, children }) => (
  <div className={`container mx-auto ${containerWidth(wide)} px-phi-4 py-phi-5`}>{children}</div>
);

export { Container };
