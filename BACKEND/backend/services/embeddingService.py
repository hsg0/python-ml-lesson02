# backend/services/embeddingService.py

import os

import voyageai
from dotenv import load_dotenv

load_dotenv()

VOYAGE_API_KEY = os.getenv("VOYAGE_API_KEY")
VOYAGE_EMBEDDING_MODEL = "voyage-3-large"
# Must match MongoDB Vector Search index `numDimensions` for plot_embedding_voyage_3_large.
VOYAGE_OUTPUT_DIMENSION = 2048


def getVoyageClient():
    if not VOYAGE_API_KEY:
        raise RuntimeError("VOYAGE_API_KEY is missing from .env")

    return voyageai.Client(api_key=VOYAGE_API_KEY)


def createQueryEmbedding(text: str):
    cleaned_text = text.strip()

    if not cleaned_text:
        raise ValueError("Search query cannot be empty")

    print("Creating Voyage embedding for query:", cleaned_text)

    client = getVoyageClient()

    result = client.embed(
        texts=[cleaned_text],
        model=VOYAGE_EMBEDDING_MODEL,
        input_type="query",
        output_dimension=VOYAGE_OUTPUT_DIMENSION,
    )

    embedding = result.embeddings[0]

    print("Embedding created. Dimensions:", len(embedding))

    return embedding
