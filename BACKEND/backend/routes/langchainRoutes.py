# backend/routes/langchainRoutes.py

from fastapi import APIRouter, Query

from controllers.langchainController import recommendMoviesWithLangChainController

langchainRouter = APIRouter(prefix="/langchain", tags=["LangChain"])


@langchainRouter.get("/recommend")
async def recommendMoviesWithLangChain(
    query: str = Query(..., min_length=1),
    limit: int = Query(default=5, ge=1, le=10),
):
    return await recommendMoviesWithLangChainController(
        query=query,
        limit=limit,
    )
