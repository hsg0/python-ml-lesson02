# backend/services/vectorService.py

import asyncio
from datetime import datetime
from typing import Any

from bson import Binary
from bson.decimal128 import Decimal128

from models.vectorModel import (
    VECTOR_DATABASE_NAME,
    VECTOR_COLLECTION_NAME,
    vectorCollection,
)
from services.embeddingService import createQueryEmbedding
from services.llmService import createMovieRecommendationExplanation

VECTOR_INDEX_NAME = "vector_index"
VECTOR_FIELD_NAME = "plot_embedding_voyage_3_large"

VECTOR_SAFE_PROJECTION = {
    "_id": 0,
    "plot_embedding": 0,
    "plot_embedding_voyage_3_large": 0,
}


def bsonSafe(value: Any) -> Any:
    """Recursively convert BSON types to JSON-serializable Python types."""
    if value is None or isinstance(value, (bool, int, float, str)):
        return value
    if isinstance(value, datetime):
        return value.isoformat()
    if isinstance(value, Decimal128):
        return str(value)
    if isinstance(value, (bytes, Binary, bytearray)):
        return bytes(value).decode("utf-8", errors="replace")
    if isinstance(value, dict):
        return {str(k): bsonSafe(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [bsonSafe(v) for v in value]
    return str(value)


async def getVectorStatusService():
    total_documents = await vectorCollection.count_documents({})

    sample_movie = await vectorCollection.find_one(
        {},
        VECTOR_SAFE_PROJECTION,
    )

    return {
        "database": VECTOR_DATABASE_NAME,
        "collection": VECTOR_COLLECTION_NAME,
        "totalDocuments": total_documents,
        "vectorFieldsExcluded": [
            "plot_embedding",
            "plot_embedding_voyage_3_large",
        ],
        "sampleMovie": bsonSafe(sample_movie),
    }


async def getVectorIndexesService():
    print("Checking Atlas Search / Vector Search indexes...")

    cursor = vectorCollection.aggregate([
        {
            "$listSearchIndexes": {}
        }
    ])

    indexes = await cursor.to_list(length=20)

    safe_indexes = [bsonSafe(idx) for idx in indexes]

    print("Vector/Search indexes found:", safe_indexes)

    return {
        "database": VECTOR_DATABASE_NAME,
        "collection": VECTOR_COLLECTION_NAME,
        "indexesFound": len(safe_indexes),
        "indexes": safe_indexes,
    }


async def getVectorSampleFieldsService():
    print("Checking safe sample document fields...")

    sample_movie = await vectorCollection.find_one(
        {},
        VECTOR_SAFE_PROJECTION,
    )

    if not sample_movie:
        return {
            "hasSample": False,
            "fields": [],
            "sample": None,
        }

    safe_sample = bsonSafe(sample_movie)

    return {
        "hasSample": True,
        "fields": list(safe_sample.keys()),
        "sample": safe_sample,
    }


async def searchVectorMoviesService(query: str, limit: int = 10):
    print("Starting vector movie search:", query)

    query_vector = await asyncio.to_thread(createQueryEmbedding, query)

    pipeline = [
        {
            "$vectorSearch": {
                "index": VECTOR_INDEX_NAME,
                "path": VECTOR_FIELD_NAME,
                "queryVector": query_vector,
                "numCandidates": 100,
                "limit": limit,
            }
        },
        {
            "$project": {
                "_id": 0,
                "score": {"$meta": "vectorSearchScore"},
                "title": 1,
                "plot": 1,
                "fullplot": 1,
                "genres": 1,
                "year": 1,
                "poster": 1,
                "runtime": 1,
                "rated": 1,
                "cast": 1,
                "directors": 1,
                "imdb": 1,
                "type": 1,
            }
        },
    ]

    cursor = vectorCollection.aggregate(pipeline)
    results = await cursor.to_list(length=limit)

    print("Vector search results:", len(results))

    return {
        "query": query,
        "index": VECTOR_INDEX_NAME,
        "path": VECTOR_FIELD_NAME,
        "limit": limit,
        "resultsCount": len(results),
        "results": results,
    }


async def recommendVectorMoviesService(query: str, limit: int = 5):
    print("Starting AI movie recommendation:", query)

    search_data = await searchVectorMoviesService(query=query, limit=limit)
    movies = search_data["results"]

    ai_explanation = await asyncio.to_thread(
        createMovieRecommendationExplanation,
        query,
        movies,
    )

    return {
        "query": query,
        "search": search_data,
        "aiExplanation": ai_explanation,
    }
