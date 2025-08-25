export function removeBlockquoteEscaping(output: string): string {
  let out = output.replaceAll("&lt;blockquote&gt;", "<blockquote>")
    .replaceAll("&lt;/blockquote&gt;", "</blockquote>");

  out = out
    .replaceAll("&lt;blockquote expandable&gt;", "<blockquote expandable>")
    .replaceAll("&lt;/blockquote&gt;", "</blockquote>");
  return out;
}

export function removeSpoilerEscaping(output: string): string {
  return output
    .replaceAll('&lt;span class="tg-spoiler"&gt;', '<span class="tg-spoiler">')
    .replaceAll("&lt;/span&gt;", "</span>");
}



