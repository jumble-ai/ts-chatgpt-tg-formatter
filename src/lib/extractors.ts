// Matches fenced code blocks (with optional language). Keeps potential newline before closing fence.
const CODE_BLOCK_RE = /(`{3,})(\w+)?\r?\n?[\s\S]*?(?:\r?\n)?\1/gs;

export function ensureClosingDelimiters(text: string): string {
  const cleaned = text.replace(CODE_BLOCK_RE, "");

  const stack: string[] = [];
  for (const line of cleaned.split(/\r?\n/)) {
    const m = line.trim().match(/^(?<fence>`{3,})(?<lang>\w+)?$/);
    if (!m || !m.groups) continue;
    const fence = m.groups["fence"]!;
    if (stack.length && fence === stack[stack.length - 1]) stack.pop();
    else stack.push(fence);
  }

  let out = text;
  if (stack.length) out += "\n" + stack[stack.length - 1];

  let cleanedInline = out.replace(CODE_BLOCK_RE, "");
  if ((cleanedInline.match(/```/g) || []).length % 2 !== 0) out += "```";

  cleanedInline = out.replace(CODE_BLOCK_RE, "");
  if ((cleanedInline.match(/`/g) || []).length % 2 !== 0) out += "`";

  return out;
}

export function extractAndConvertCodeBlocks(text: string): {
  modifiedText: string;
  codeBlocks: Record<string, string>;
} {
  const ensured = ensureClosingDelimiters(text);
  const placeholders: string[] = [];
  const codeBlocks: Record<string, string> = {};

  // Capture optional newline before closing fence in group 4 to preserve it in HTML
  const codeBlockPattern = /(`{3,})(\w+)?\r?\n?([\s\S]*?)(\r?\n?)\1/gs;

  let modifiedText = ensured;
  for (const match of ensured.matchAll(codeBlockPattern)) {
    const language = (match[2] || "").trim();
    const codeContent = (match[3] || "") + (match[4] || "");
    const escaped = codeContent
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
    const placeholder = `CODEBLOCKPLACEHOLDER${placeholders.length}`;
    placeholders.push(placeholder);
    const html = language
      ? `<pre><code class="language-${language}">${escaped}</code></pre>`
      : `<pre><code>${escaped}</code></pre>`;
    codeBlocks[placeholder] = html;
    modifiedText = modifiedText.replace(match[0], placeholder);
  }

  return { modifiedText, codeBlocks };
}

export function reinsertCodeBlocks(text: string, codeBlocks: Record<string, string>): string {
  let out = text;
  for (const [ph, html] of Object.entries(codeBlocks)) {
    out = out.replace(ph, html);
  }
  return out;
}

export function extractInlineCodeSnippets(text: string): {
  modifiedText: string;
  inlineSnippets: Record<string, string>;
} {
  const inlineSnippets: Record<string, string> = {};
  let counter = 0;
  const modifiedText = text.replace(/`([^`]+)`/g, (_m, g1: string) => {
    const placeholder = `INLINECODEPLACEHOLDER${counter++}`;
    inlineSnippets[placeholder] = g1;
    return placeholder;
  });
  return { modifiedText, inlineSnippets };
}


