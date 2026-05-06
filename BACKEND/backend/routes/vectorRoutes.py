# backend/routes/vectorRoutes.py

from fastapi import APIRouter, Query

from controllers.vectorController import (
    getVectorStatusController,
    getVectorIndexesController,
    getVectorSampleFieldsController,
    recommendVectorMoviesController,
    searchVectorMoviesController,
)

vectorRouter = APIRouter(prefix="/vector", tags=["Vector"])


@vectorRouter.get("/status")
async def getVectorStatus():
    return await getVectorStatusController()


@vectorRouter.get("/indexes")
async def getVectorIndexes():
    return await getVectorIndexesController()


@vectorRouter.get("/sample-fields")
async def getVectorSampleFields():
    return await getVectorSampleFieldsController()


@vectorRouter.get("/search")
async def searchVectorMovies(
    query: str = Query(..., min_length=1),
    limit: int = Query(default=10, ge=1, le=25),
):
    return await searchVectorMoviesController(query=query, limit=limit)


@vectorRouter.get("/recommend")
async def recommendVectorMovies(query: str, limit: int = 5):
    return await recommendVectorMoviesController(query=query, limit=limit)
