import torch

print("================================")
print("PyTorch Legion GPU Test")
print("================================")

print("PyTorch version:", torch.__version__)
print("CUDA available:", torch.cuda.is_available())
print("PyTorch CUDA version:", torch.version.cuda)

if torch.cuda.is_available():
    print("GPU name:", torch.cuda.get_device_name(0))
    print("GPU count:", torch.cuda.device_count())

    x = torch.rand(3, 3).to("cuda")
    y = torch.rand(3, 3).to("cuda")
    z = x @ y

    print("Tensor device:", z.device)
    print("Result:")
    print(z)
else:
    print("CUDA is not available. Running on CPU.")