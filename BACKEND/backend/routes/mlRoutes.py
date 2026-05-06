# backend/routes/mlRoutes.py

from fastapi import APIRouter

from controllers.mlController import (
    getMLStatusController,
    runMLGpuTestController,
)

mlRouter = APIRouter(prefix="/ml", tags=["ML"])


@mlRouter.get("/status")
async def getMLStatus():
    return await getMLStatusController()


@mlRouter.get("/gpu-test")
async def runMLGpuTest():
    return await runMLGpuTestController()