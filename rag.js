import { loadModel, embed } from './embedder.js';

// Share one load across requests, and retry if loading fails.
let resources;
function loadResources() {
  if (!resources) {
    resources = Promise.all([
      loadModel(),
      fetch(new URL('./db.json', import.meta.url)).then(response => {
        if (!response.ok) throw new Error('Could not load the database');
        return response.json();
      }),
    ]).catch(error => {
      resources = undefined;
      throw error;
    });
  }
  return resources;
}

function cosineSimilarity(a, b) {
  if (a.length !== b.length) throw new Error('Embedding dimensions differ');
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return normA && normB ? dot / Math.sqrt(normA * normB) : 0;
}

export async function getReply(question) {
  const [model, database] = await loadResources();
  const vector = embed(question, model);
  let match = null;
  let score = -Infinity;
  for (const entry of database) {
    const similarity = cosineSimilarity(vector, entry.embedding);
    if (similarity > score) {
      score = similarity;
      match = entry;
    }
  }
  console.log('RAG match:', match?.question ?? null, 'score:', match ? score : null);
  return match && score >= 0.5 ? match.answer : "I don't have that information.";
}
