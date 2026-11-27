// Uploads every store PDF to R2, then loads products.sql into D1.
// Usage (from store-worker): node upload-products.mjs --local   or   --remote
// Adding a product: put its PDF in ./pdfs, add the file name below, add rows to products.sql.
import { execSync } from "node:child_process";

const PDFS = [
  "torticollis-hep-left.pdf",
  "torticollis-hep-right.pdf",
  "torticollis-hep-left-unbranded.pdf",
  "torticollis-hep-right-unbranded.pdf",
  "gross-motor-side-sitting.pdf",
  "gross-motor-supported-standing.pdf",
  "gross-motor-side-sitting-unbranded.pdf",
  "gross-motor-supported-standing-unbranded.pdf",
];

const target = process.argv[2];
if (target !== "--local" && target !== "--remote") {
  console.error("Pass --local or --remote");
  process.exit(1);
}

const run = (cmd) => {
  console.log(`\n> ${cmd}`);
  execSync(cmd, { stdio: "inherit" });
};

for (const file of PDFS) {
  run(`npx wrangler r2 object put tiny-tilt-pdfs/guides/${file} --file=./pdfs/${file} --content-type=application/pdf ${target}`);
}
run(`npx wrangler d1 execute tiny-tilt-store --file=./products.sql ${target}`);
console.log("\nDone.");
