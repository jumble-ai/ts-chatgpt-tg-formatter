import { convertHtmlChars, splitByTag } from "./converters.js";
import {
  extractAndConvertCodeBlocks,
  reinsertCodeBlocks,
  extractInlineCodeSnippets,
} from "./extractors.js";
import { combineBlockquotes } from "./formatters.js";
import { removeBlockquoteEscaping, removeSpoilerEscaping } from "./helpers.js";

export function telegramFormat(input: string): string {
  let text = combineBlockquotes(input);

  const { modifiedText, codeBlocks } = extractAndConvertCodeBlocks(text);
  text = modifiedText;

  const inline = extractInlineCodeSnippets(text);
  text = inline.modifiedText;

  text = convertHtmlChars(text);

  // Headings -> bold
  text = text.replace(/^(#{1,6})\s+(.+)$/gm, "<b>$2</b>");

  // Unordered lists -> bullets
  text = text.replace(/^(\s*)[\-*]\s+(.+)$/gm, "$1• $2");

  // Nested styles
  text = text.replace(/\*\*\*(.*?)\*\*\*/gs, "<b><i>$1</i></b>");
  text = text.replace(/___(.*?)___/gs, "<u><i>$1</i></u>");

  // Basic styles
  text = splitByTag(text, "**", "b");
  text = splitByTag(text, "__", "u");
  text = splitByTag(text, "~~", "s");
  text = splitByTag(text, "||", 'span class="tg-spoiler"');

  // Italic: single asterisk
  text = text.replace(/(?<![A-Za-z0-9])\*(?=[^\s])(.*?)(?<!\s)\*(?![A-Za-z0-9])/gs, "<i>$1</i>");

  // Italic: single underscore
  text = splitByTag(text, "_", "i");

  // Remove storage placeholders like 
  text = text.replace(/【[^】]+】/g, "");

  // Links/images -> <a>
  const linkPattern = /(?:!?)\[((?:[^\[\]]|\[.*?\])*)\]\(([^)]+)\)/g;
  text = text.replace(linkPattern, '<a href="$2">$1</a>');

  // Reinsert inline code snippets with escaping
  for (const [ph, snippet] of Object.entries(inline.inlineSnippets)) {
    const escaped = snippet
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
    text = text.replace(ph, `<code>${escaped}</code>`);
  }

  // Reinsert code blocks
  text = reinsertCodeBlocks(text, codeBlocks);

  // Unescape custom tags
  text = removeBlockquoteEscaping(text);
  text = removeSpoilerEscaping(text);

  // Collapse excessive blank lines
  text = text.replace(/\n{3,}/g, "\n\n");

  return text.trim();
}


