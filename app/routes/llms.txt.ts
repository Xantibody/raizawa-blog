import { defineHandler } from "void";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "../lib/config";
import { getAllPosts } from "../lib/posts";

export const GET = defineHandler((c) => {
  const posts = getAllPosts();

  const lines = [
    `# ${SITE_TITLE}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `- [Full content](${SITE_URL}/llms-full.txt)`,
    "",
    "## Blog Posts",
    "",
  ];

  for (const post of posts) {
    lines.push(
      `- [${post.title}](${SITE_URL}/posts/${post.slug}): ${post.createdAt}, ${post.category}`,
    );
  }

  lines.push("");

  return c.text(lines.join("\n"));
});
