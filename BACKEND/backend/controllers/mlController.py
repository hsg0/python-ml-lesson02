# backend/controllers/mlController.py

from services.mlService import getTorchDeviceInfo, runGPUTest


async def getMLStatusController():
    return {
        "success": True,
        "message": "ML service is running",
        "data": getTorchDeviceInfo(),
    }


async def runMLGpuTestController():
    return {
        "success": True,
        "message": "GPU test completed",
        "data": runGPUTest(),
    }