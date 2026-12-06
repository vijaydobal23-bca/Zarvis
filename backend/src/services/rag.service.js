import { PDFParse } from "pdf-parse";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { MistralAIEmbeddings } from "@langchain/mistralai";
import { Pinecone } from "@pinecone-database/pinecone";

// 1. Pinecone index (mistral-embed vectors are 1024-dimensional, so the index must be 1024 / cosine)
//    Created lazily so the server still boots if PINECONE_API_KEY isn't set yet
let index;
const getIndex = () => {
  if (!index) {
    if (!process.env.PINECONE_API_KEY) throw new Error("PINECONE_API_KEY is not set in backend/.env");
    const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
    index = pc.index({ name: process.env.PINECONE_INDEX || "cohort2" });
  }
  return index;
};

// 2. Embeddings provider
const embeddings = new MistralAIEmbeddings({
  apiKey: process.env.MISTRAL_API_KEY,
  model: "mistral-embed",
  maxRetries: 1, // fail fast instead of hanging when Mistral rate-limits
});

// 3. Text splitter
const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 500,
  chunkOverlap: 50,
});

// Every user gets their own namespace, so one user's documents never show up in another's answers
const namespaceFor = (userId) => `user-${userId}`;

/**
 * Parse a PDF buffer, chunk it, embed the chunks and upsert them into Pinecone.
 */
export async function ingestPdf(buffer, { userId, fileName }) {
  const parser = new PDFParse({ data: buffer });
  let text;
  try {
    ({ text } = await parser.getText());
  } finally {
    await parser.destroy();
  }

  if (!text || !text.trim()) {
    throw new Error("No readable text found in this PDF");
  }

  const chunks = await splitter.splitText(text);

  // embedDocuments batches the requests instead of one API call per chunk
  const vectors = await embeddings.embedDocuments(chunks);

  const docId = `${Date.now()}`;
  const records = chunks.map((chunk, i) => ({
    id: `${docId}-${i}`,
    values: vectors[i],
    metadata: { text: chunk, fileName, docId, chunk: i },
  }));

  // Pinecone recommends upserting in batches of ~100
  const namespace = namespaceFor(userId);
  for (let i = 0; i < records.length; i += 100) {
    await getIndex().upsert({ records: records.slice(i, i + 100), namespace });
  }

  return { docId, fileName, chunks: records.length };
}

/**
 * Embed the query and return the most similar chunks from the user's documents.
 */
export async function searchDocuments(query, userId, topK = 5) {
  const vector = await embeddings.embedQuery(query);

  const result = await getIndex().query({
    vector,
    topK,
    includeMetadata: true,
    namespace: namespaceFor(userId),
  });

  return (result.matches || []).map((m) => ({
    score: m.score,
    fileName: m.metadata?.fileName,
    text: m.metadata?.text,
  }));
}
