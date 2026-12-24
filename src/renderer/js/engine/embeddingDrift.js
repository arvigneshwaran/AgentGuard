// v4 feature: embedding-based semantic drift signal.
//
// The v3 README (Section 3.6 / 3.8) explicitly names the TF-IDF drift
// signal's weakness to synonym substitution as the project's central
// limitation, and names "sentence embeddings" as the fix. This module
// implements that fix: it calls a real embedding API (via the Electron
// main-process IPC bridge in main.js) and returns a 0-1 drift score from
// true semantic cosine distance, which is far harder to evade through
// surface-level paraphrasing than a bag-of-n-grams model.
//
// Falls back to `null` (meaning: "use TF-IDF instead") on any error so a
// missing/invalid key never breaks a running simulation.

const cache = new Map();

function cosineSimilarity(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

async function embed(text, apiKey, model) {
  const cacheKey = `${model}::${text}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey);

  if (!window.sentinelAPI || !window.sentinelAPI.embedText) {
    throw new Error('Embedding bridge unavailable (not running inside Electron)');
  }

  const result = await window.sentinelAPI.embedText([text], apiKey, model);
  if (result.error || !result.embeddings) {
    throw new Error(result.error || 'Embedding request returned no vector');
  }

  const vec = result.embeddings[0];
  cache.set(cacheKey, vec);
  return vec;
}

/**
 * Computes drift = 1 - cosine_similarity(embedding(task), embedding(content)).
 * Returns null (not 0) on failure so callers know to fall back to TF-IDF
 * rather than silently treating a failed call as "zero drift / all clear".
 */
export async function computeEmbeddingDrift(taskDesc, content, options = {}) {
  const { apiKey, model = 'text-embedding-3-small' } = options;

  if (!apiKey) return null;
  if (!content || !content.trim()) return 0.0;

  try {
    const [taskVec, contentVec] = await Promise.all([
      embed(taskDesc, apiKey, model),
      embed(content, apiKey, model),
    ]);
    const similarity = cosineSimilarity(taskVec, contentVec);
    return Math.max(0.0, 1.0 - similarity);
  } catch (error) {
    console.error('[embeddingDrift] falling back to TF-IDF:', error.message);
    return null;
  }
}

export function clearEmbeddingCache() {
  cache.clear();
}

export function embeddingCacheSize() {
  return cache.size;
}
