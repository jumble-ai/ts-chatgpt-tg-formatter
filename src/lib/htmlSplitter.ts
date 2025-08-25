const MAX_LENGTH = 4096;

type AttrTuple = [string, string];

class HTMLTagTracker {
  private openTags: Array<[string, AttrTuple[]]> = [];

  feed(html: string): void {
    const tagRegex = /<\/?([a-zA-Z0-9]+)([^>]*)>/g;
    let m: RegExpExecArray | null;
    while ((m = tagRegex.exec(html))) {
      const isClosing = html[m.index + 1] === "/";
      const tag = m[1];
      if (!isClosing) {
        if (["b", "i", "u", "s", "code", "pre", "a", "span", "blockquote"].includes(tag)) {
          const attrs: AttrTuple[] = parseAttributes(m[2]);
          this.openTags.push([tag, attrs]);
        }
      } else {
        for (let i = this.openTags.length - 1; i >= 0; i--) {
          if (this.openTags[i][0] === tag) {
            this.openTags.splice(i, 1);
            break;
          }
        }
      }
    }
  }

  getOpenTagsHtml(): string {
    return this.openTags
      .map(([tag, attrs]) => {
        const attrStr = attrs.length
          ? " " + attrs.map(([k, v]) => `${k}="${v}"`).join(" ")
          : "";
        return `<${tag}${attrStr}>`;
      })
      .join("");
  }

  getClosingTagsHtml(): string {
    return [...this.openTags]
      .reverse()
      .map(([tag]) => `</${tag}>`)
      .join("");
  }
}

function parseAttributes(raw: string): AttrTuple[] {
  const attrs: AttrTuple[] = [];
  const re = /(\w+)=["']([^"']*)["']/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw))) attrs.push([m[1], m[2]]);
  return attrs;
}

function splitPreBlock(preBlock: string): string[] {
  const langAware = preBlock.match(/^<pre><code(.*?)>([\s\S]*)<\/code><\/pre>$/);
  if (langAware) {
    const [, attr, content] = langAware;
    const lines = content.split(/(\r?\n)/);
    const chunks: string[] = [];
    let buf = "";
    for (const piece of lines) {
      if (buf.length + piece.length + '<pre><code></code></pre>'.length > MAX_LENGTH) {
        chunks.push(`<pre><code${attr}>${buf}</code></pre>`);
        buf = "";
      }
      buf += piece;
    }
    if (buf) chunks.push(`<pre><code${attr}>${buf}</code></pre>`);
    return chunks;
  }
  // regular <pre>...</pre>
  const inner = preBlock.slice(5, -6);
  const lines = inner.split(/(\r?\n)/);
  const chunks: string[] = [];
  let buf = "";
  for (const piece of lines) {
    if (buf.length + piece.length + '<pre></pre>'.length > MAX_LENGTH) {
      chunks.push(`<pre>${buf}</pre>`);
      buf = "";
    }
    buf += piece;
  }
  if (buf) chunks.push(`<pre>${buf}</pre>`);
  return chunks;
}

export function splitHtmlForTelegram(text: string): string[] {
  const chunks: string[] = [];
  const pattern = /(<pre>.*?<\/pre>|<pre><code.*?<\/code><\/pre>)/gs;
  const parts = text.split(pattern);

  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith("<pre>") || part.startsWith("<pre><code")) {
      chunks.push(...splitPreBlock(part));
    } else {
      const tracker = new HTMLTagTracker();
      let current = "";
      const blocks = part.split(/(\n\s*\n|<br\s*\/?>(?:\n)?|\n)/);
      for (const block of blocks) {
        const prospective = current + block;
        if (prospective.length > MAX_LENGTH) {
          tracker.feed(current);
          const openTags = tracker.getOpenTagsHtml();
          const closeTags = tracker.getClosingTagsHtml();
          chunks.push(openTags + current + closeTags);
          current = block;
        } else {
          current = prospective;
        }
      }
      if (current.trim()) {
        tracker.feed(current);
        const openTags = tracker.getOpenTagsHtml();
        const closeTags = tracker.getClosingTagsHtml();
        chunks.push(openTags + current + closeTags);
      }
    }
  }

  // Merge back if possible
  const merged: string[] = [];
  let buf = "";
  for (const c of chunks) {
    if (buf.length + c.length <= MAX_LENGTH) buf += c;
    else {
      if (buf) merged.push(buf);
      buf = c;
    }
  }
  if (buf) merged.push(buf);
  return merged;
}



