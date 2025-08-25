#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { stdin as input, stdout as output } from "node:process";
import { telegramFormat } from "./index.js";
import { splitHtmlForTelegram } from "./lib/htmlSplitter.js";

function printHelp() {
  console.log(`Usage: tg-md [options] [file]

Options:
  --split       Split HTML into <=4096 chunks for Telegram
  -h, --help    Show help

If no file is provided, reads from stdin.`);
}

async function readStdin(): Promise<string> {
  return await new Promise((resolve) => {
    let data = "";
    input.setEncoding("utf8");
    input.on("data", (chunk) => (data += chunk));
    input.on("end", () => resolve(data));
  });
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("-h") || args.includes("--help")) {
    printHelp();
    return;
  }

  const split = args.includes("--split");
  const fileArg = args.find((a) => !a.startsWith("-"));
  const text = fileArg ? readFileSync(fileArg, "utf8") : await readStdin();

  const html = telegramFormat(text);
  if (!split) {
    output.write(html + "\n");
  } else {
    const chunks = splitHtmlForTelegram(html);
    for (const c of chunks) console.log(c);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});


