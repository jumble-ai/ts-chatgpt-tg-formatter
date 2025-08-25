export function convertHtmlChars(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function splitByTag(outText: string, mdTag: string, htmlTag: string): string {
  const tagPattern = new RegExp(
    String.raw`(?<!\w)${escapeRegExp(mdTag)}(.*?)${escapeRegExp(mdTag)}(?!\w)`,
    "gs",
  );

  if (htmlTag === 'span class="tg-spoiler"') {
    return outText.replace(tagPattern, '<span class="tg-spoiler">$1</span>');
  }

  return outText.replace(tagPattern, `<${htmlTag}>$1</${htmlTag}>`);
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}



