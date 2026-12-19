import { pipeline } from "@xenova/transformers";
import { getIndex } from "../config/pinecone.js";
import { complete } from "./groq.js";

let embedder;
async function getEmbedder() {
  if (!embedder) {
    embedder = await pipeline(
      "feature-extraction",
      "Xenova/all-MiniLM-L6-v2"
    );
  }
  return embedder;
}

export async function askRag({ question, userId }) {
  const model = await getEmbedder();
  const qOut = await model(question, { pooling: "mean", normalize: true });
  const qVec = Array.from(qOut.data);

  //query pinecone
  const index = getIndex(userId);

  const res = await index.query({
    vector: qVec,
    topK: 5,
    includeMetadata: true
  });

  // build context
  const context = res.matches
    .map(m => `- ${"content"}: ${m.metadata?.text || ""}`)
    .join("\n");

  const answer = await complete(
    "Answer the question using only the supplied notes. If they lack the answer, say so.",
    JSON.stringify({ context, question })
  );
  return { answer, sources: res.matches.map(m => m.id) };
}
