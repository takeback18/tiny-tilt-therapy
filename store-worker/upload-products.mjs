// Uploads every store file to R2, then loads products.sql into D1.
// Usage (from store-worker): node upload-products.mjs --local   or   --remote
// Adding a product: put its file in ./pdfs, add the file name below, add rows to products.sql.
import { execSync } from "node:child_process";

const FILES = [
  "torticollis-hep-left.pdf",
  "torticollis-hep-right.pdf",
  "torticollis-hep-left-unbranded.pdf",
  "torticollis-hep-right-unbranded.pdf",
  "gross-motor-side-sitting.pdf",
  "gross-motor-supported-standing.pdf",
  "gross-motor-side-sitting-unbranded.pdf",
  "gross-motor-supported-standing-unbranded.pdf",
  "torticollis-evaluation-fillable.pdf",
  "torticollis-evaluation.docx",
];

const CONTENT_TYPES = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

const target = process.argv[2];
if (target !== "--local" && target !== "--remote") {
  console.error("Pass --local or --remote");
  process.exit(1);
}

const run = (cmd) => {
  console.log(`\n> ${cmd}`);
  execSync(cmd, { stdio: "inherit" });
};

for (const file of FILES) {
  const ext = file.split(".").pop().toLowerCase();
  const type = CONTENT_TYPES[ext];
  if (!type) throw new Error(`No content type for ${file}`);
  run(`npx wrangler r2 object put tiny-tilt-pdfs/guides/${file} --file=./pdfs/${file} --content-type=${type} ${target}`);
}
run(`npx wrangler d1 execute tiny-tilt-store --file=./products.sql ${target}`);
console.log("\nDone.");
