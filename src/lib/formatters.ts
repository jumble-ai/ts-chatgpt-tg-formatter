export function combineBlockquotes(text: string): string {
  const lines = text.split("\n");
  const combined: string[] = [];
  let buf: string[] = [];
  let inBlock = false;
  let isExpandable = false;

  for (const line of lines) {
    if (line.startsWith("**>")) {
      inBlock = true;
      isExpandable = true;
      buf.push(line.slice(3).trim());
    } else if (line.startsWith(">")) {
      if (!inBlock) {
        inBlock = true;
        isExpandable = false;
      }
      buf.push(line.slice(1).trim());
    } else {
      if (inBlock) {
        combined.push(
          isExpandable
            ? `<blockquote expandable>${buf.join("\n")}</blockquote>`
            : `<blockquote>${buf.join("\n")}</blockquote>`,
        );
        buf = [];
        inBlock = false;
        isExpandable = false;
      }
      combined.push(line);
    }
  }

  if (inBlock) {
    combined.push(
      isExpandable
        ? `<blockquote expandable>${buf.join("\n")}</blockquote>`
        : `<blockquote>${buf.join("\n")}</blockquote>`,
    );
  }

  return combined.join("\n");
}



