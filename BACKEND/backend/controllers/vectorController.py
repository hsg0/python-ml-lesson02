# backend/controllers/vectorController.py

from fastapi import HTTPException, Query
from pymongo.errors import PyMongoError

from services.vectorService import (
    getVectorStatusService,
    getVectorIndexesService,
    getVectorSampleFieldsService,
    searchVectorMoviesService,
    recommendVectorMoviesService,
)


async def getVectorStatusController():
    try:
        data = await getVectorStatusService()

        return {
            "success": True,
            "message": "Vector service is running",
            "data": data,
        }

    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Vector database temporarily unavailable",
        )


async def getVectorIndexesController():
    try:
        data = await getVectorIndexesService()

        return {
            "success": True,
            "message": "Vector indexes loaded",
            "data": data,
        }

    except PyMongoError as error:
        print("Vector indexes error:", error)

        raise HTTPException(
            status_code=503,
            detail="Could not load Atlas Search / Vector Search indexes",
        )


async def getVectorSampleFieldsController():
    try:
        data = await getVectorSampleFieldsService()

        return {
            "success": True,
            "message": "Vector sample fields loaded",
            "data": data,
        }

    except PyMongoError as error:
        print("Vector sample fields error:", error)

        raise HTTPException(
            status_code=503,
            detail="Could not load vector sample fields",
        )


async def searchVectorMoviesController(query: str, limit: int = 10):
    try:
        data = await searchVectorMoviesService(query=query, limit=limit)

        return {
            "success": True,
            "message": "Vector search completed",
            "data": data,
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except RuntimeError as error:
        raise HTTPException(status_code=500, detail=str(error))

    except Exception as error:
        print("Vector search error:", error)

        raise HTTPException(
            status_code=503,
            detail="Vector search temporarily unavailable",
        )


async def recommendVectorMoviesController(
    query: str = Query(..., min_length=1),
    limit: int = Query(default=5, ge=1, le=10),
):
    try:
        data = await recommendVectorMoviesService(query=query, limit=limit)

        return {
            "success": True,
            "message": "AI movie recommendation completed",
            "data": data,
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except RuntimeError as error:
        raise HTTPException(status_code=500, detail=str(error))

    except Exception as error:
        print("AI recommendation error:", error)

        raise HTTPException(
            status_code=503,
            detail="AI recommendation temporarily unavailable",
        )
