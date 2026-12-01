import { defineHandler } from "void";
import { SITE_DESCRIPTION, SITE_TITLE } from "../lib/config";
import { getAllPosts, getPostBySlug } from "../lib/posts";
import type { Post } from "../lib/posts";

const formatPost = (post: Post): string => {
  const meta = [
    `## ${post.meta.title}`,
    "",
    `- date: ${post.meta.createdAt}`,
    `- category: ${post.meta.category}`,
  ];

  if (post.meta.tags.length > 0) {
    meta.push(`- tags: ${post.meta.tags.join(", ")}`);
  }

  meta.push("", post.content.trim());

  return meta.join("\n");
};

export const GET = defineHandler(async (c) => {
  const postsMeta = getAllPosts();
  const posts = await Promise.all(postsMeta.map(async (meta) => await getPostBySlug(meta.slug)));
  const validPosts = posts.filter((post): post is Post => post !== undefined);

  const header = `# ${SITE_TITLE}\n\n> ${SITE_DESCRIPTION}`;
  const body = validPosts.map((post) => formatPost(post)).join("\n\n---\n\n");

  return c.text(`${header}\n\n---\n\n${body}\n`);
});
