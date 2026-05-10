# backend/controllers/langchainController.py

from fastapi import HTTPException, Query

from services.langchainRagService import recommendMoviesWithLangChainService


async def recommendMoviesWithLangChainController(
    query: str = Query(..., min_length=1),
    limit: int = Query(default=5, ge=1, le=10),
):
    try:
        data = await recommendMoviesWithLangChainService(
            query=query,
            limit=limit,
        )

        return {
            "success": True,
            "message": "LangChain movie recommendation completed",
            "data": data,
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except RuntimeError as error:
        raise HTTPException(status_code=500, detail=str(error))

    except Exception as error:
        print("LangChain recommendation error:", error)

        raise HTTPException(
            status_code=503,
            detail="LangChain recommendation temporarily unavailable",
        )
