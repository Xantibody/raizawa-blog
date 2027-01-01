import type { FC } from "react";
import { isSameDay, toLocalDate } from "../lib/date";

const UpdatedAt: FC<{
  createdAt: string;
  updatedAt: string;
}> = ({ createdAt, updatedAt }) => {
  if (isSameDay(createdAt, updatedAt)) {
    return <></>;
  }
  return (
    <span data-pagefind-ignore>
      {" "}
      (更新: <time>{toLocalDate(updatedAt)}</time>)
    </span>
  );
};

export { UpdatedAt };
