const { Pinecone } = require('@pinecone-database/pinecone');

let pineconeIndex = null;

/**
 * Initialize Pinecone client and get index reference
 */
const getIndex = async () => {
  if (pineconeIndex) return pineconeIndex;

  const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
  pineconeIndex = pc.index(process.env.PINECONE_INDEX);

  return pineconeIndex;
};

/**
 * Upsert vectors into Pinecone
 * @param {Array<{id: string, values: number[], metadata: object}>} vectors
 * @param {string} namespace - Namespace (organizationId)
 */
const upsertVectors = async (vectors, namespace) => {
  const index = await getIndex();

  // Pinecone recommends batches of 100
  const batchSize = 100;
  for (let i = 0; i < vectors.length; i += batchSize) {
    const batch = vectors.slice(i, i + batchSize);
    await index.namespace(namespace).upsert(batch);
  }

  console.log(`📌 Upserted ${vectors.length} vectors to namespace: ${namespace}`);
};

/**
 * Query Pinecone for similar vectors
 * @param {number[]} queryVector - Query embedding
 * @param {string} namespace - Namespace (organizationId)
 * @param {number} topK - Number of results
 * @param {object} filter - Metadata filter
 * @returns {Array<{id: string, score: number, metadata: object}>}
 */
const queryVectors = async (queryVector, namespace, topK = 5, filter = {}) => {
  const index = await getIndex();

  const queryOptions = {
    vector: queryVector,
    topK,
    includeMetadata: true,
  };

  if (Object.keys(filter).length > 0) {
    queryOptions.filter = filter;
  }

  const result = await index.namespace(namespace).query(queryOptions);

  return result.matches || [];
};

/**
 * Delete vectors by ID prefix (for document deletion)
 * @param {string[]} ids - Vector IDs to delete
 * @param {string} namespace
 */
const deleteVectors = async (ids, namespace) => {
  const index = await getIndex();

  // Delete in batches of 1000
  const batchSize = 1000;
  for (let i = 0; i < ids.length; i += batchSize) {
    const batch = ids.slice(i, i + batchSize);
    await index.namespace(namespace).deleteMany(batch);
  }

  console.log(`🗑️ Deleted ${ids.length} vectors from namespace: ${namespace}`);
};

/**
 * Delete all vectors for a given namespace
 * @param {string} namespace
 */
const deleteNamespace = async (namespace) => {
  const index = await getIndex();
  await index.namespace(namespace).deleteAll();
  console.log(`🗑️ Deleted namespace: ${namespace}`);
};

module.exports = { upsertVectors, queryVectors, deleteVectors, deleteNamespace };
