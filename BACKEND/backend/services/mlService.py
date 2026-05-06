# backend/services/mlService.py

import torch


def getTorchDeviceInfo():
    cuda_available = torch.cuda.is_available()

    return {
        "torchVersion": torch.__version__,
        "cudaAvailable": cuda_available,
        "torchCudaVersion": torch.version.cuda,
        "device": "cuda" if cuda_available else "cpu",
        "gpuName": torch.cuda.get_device_name(0) if cuda_available else None,
        "gpuCount": torch.cuda.device_count() if cuda_available else 0,
    }


def runGPUTest():
    device = "cuda" if torch.cuda.is_available() else "cpu"

    x = torch.rand(3, 3).to(device)
    y = torch.rand(3, 3).to(device)
    z = x @ y

    return {
        "device": str(z.device),
        "result": z.detach().cpu().tolist(),
    }