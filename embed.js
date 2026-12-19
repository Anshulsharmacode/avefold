import fs from "node:fs/promises";
import { loadModel, embed } from "./embedder.js";

const file = (name) => new URL(name, import.meta.url);

async function main() {
  const model = await loadModel({
    tokenizer: JSON.parse(
      await fs.readFile(file("models/tokenizer.json"), "utf8"),
    ),
    config: JSON.parse(await fs.readFile(file("models/config.json"), "utf8")),
    weights: await fs.readFile(file("models/model.safetensors")),
  });
  const entries = JSON.parse(await fs.readFile(file("qa.json"), "utf8"));
  const database = entries.map((entry) => ({
    ...entry,
    embedding: embed(entry.question, model),
  }));
  await fs.writeFile(file("db.json"), JSON.stringify(database, null, 2) + "\n");
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
