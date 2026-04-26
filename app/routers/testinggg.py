from app.services.vector_store import VectorStore

vs = VectorStore(
    collection_name="legal_docs",
    persist_directory="./chroma_db",
    embedding_model_name="sentence-transformers/all-MiniLM-L6-v2"
)

res = vs.collection.get(limit=3)
print(res["metadatas"])