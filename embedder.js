// Load from URLs in a browser, or accept files supplied by the caller.
export async function loadModel(files) {
  if (!files) {
    const fetchFile = async (name) => {
      const response = await fetch(new URL('models/' + name, import.meta.url));
      if (!response.ok) throw new Error('Failed to load ' + name);
      return response;
    };
    files = {
      tokenizer: await (await fetchFile('tokenizer.json')).json(),
      config: await (await fetchFile('config.json')).json(),
      weights: await (await fetchFile('model.safetensors')).arrayBuffer(),
    };
  }
  const { tokenizer, config } = files;
  const bytes = files.weights instanceof ArrayBuffer
    ? new Uint8Array(files.weights)
    : new Uint8Array(files.weights.buffer, files.weights.byteOffset, files.weights.byteLength);
  const weights = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const headerSize = Number(weights.getBigUint64(0, true));
  const header = JSON.parse(new TextDecoder().decode(bytes.subarray(8, 8 + headerSize)));
  const tensor = header.embeddings;
  if (tensor.dtype !== 'F32' || tensor.shape[1] !== config.hidden_dim) {
    throw new Error('Unsupported embedding tensor');
  }
  const offset = 8 + headerSize + tensor.data_offsets[0];
  return { tokenizer, config, weights, offset, rows: tensor.shape[0] };
}

// BERT normalization, basic token splitting and greedy WordPiece.
function tokenize(text, tokenizer) {
  const vocab = tokenizer.model.vocab;
  const normalized = text
    .replace(/[\u0000\uFFFD\p{Cc}\p{Cf}]/gu, (c) =>
      /[\t\n\r]/.test(c) ? " " : "",
    )
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Mn}/gu, "")
    .replace(/[\u4e00-\u9fff\u3400-\u4dbf]/gu, (c) => " " + c + " ");
  const words =
    normalized.match(
      /[\p{P}\x21-\x2f\x3a-\x40\x5b-\x60\x7b-\x7e]|[^\s\p{P}\x21-\x2f\x3a-\x40\x5b-\x60\x7b-\x7e]+/gu,
    ) || [];
  const ids = [];
  for (const word of words) {
    const chars = Array.from(word);
    const pieces = [];
    let start = 0;
    while (
      start < chars.length &&
      chars.length <= tokenizer.model.max_input_chars_per_word
    ) {
      let end = chars.length;
      let id;
      while (end > start) {
        const piece =
          (start ? tokenizer.model.continuing_subword_prefix : "") +
          chars.slice(start, end).join("");
        if (Object.hasOwn(vocab, piece)) {
          id = vocab[piece];
          break;
        }
        end--;
      }
      if (id === undefined) break;
      pieces.push(id);
      start = end;
    }
    // A failed word becomes one unknown token.
    if (start === chars.length) ids.push(...pieces);
    else ids.push(vocab[tokenizer.model.unk_token]);
  }
  return ids;
}

export function embed(text, model) {
  const ids = tokenize(text, model.tokenizer);
  const dim = model.config.hidden_dim;
  const vector = Array(dim).fill(0);
  for (const id of ids) {
    if (id >= model.rows) throw new Error("Token outside embedding table");
    for (let j = 0; j < dim; j++) {
      vector[j] += model.weights.getFloat32(model.offset + (id * dim + j) * 4, true);
    }
  }
  const norm = Math.hypot(...vector);
  return vector.map((value) => Number((norm ? value / norm : 0).toFixed(5)));
}

