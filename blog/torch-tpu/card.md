title: Three silent mismatches between PyTorch on TPU and on GPU
date: 2026-11-25
summary: Three TorchTPU bugs where a small mismatch with PyTorch (the autocast dtype, aliasing between compiled outputs, and the RNG state in activation checkpointing) changed results with no error. I walk through the cause in the source, the fix, and the differential test for each one.
work_title: Making PyTorch eager behave the same on TPU (TorchTPU)
work_meta: Open-source contributor, google-pytorch/torch_tpu, Nov 2026 <!-- CONFIRM: role/context of this work; not in the resume -->
work_tags: Google TPU v5e, PyTorch, TorchTPU, torch.compile, AOTAutograd, StableHLO
work_body: Found and fixed three silent correctness bugs where TorchTPU did not match PyTorch on CUDA, each with an issue, a reproduction, and a test that fails before and passes after. torch.autocast("tpu") now defaults to bfloat16 (repro output: inf before, 360448.0 after). Compiled TPU graphs now keep aliasing between output views (new test: 6 failed and 1 error of 15 before, 15 passed after). Eager activation checkpointing now restores the TPU RNG state (max gradient difference with dropout: 1.51 before, 0.0 after). All three PRs are open and awaiting review.
github: https://github.com/google-pytorch/torch_tpu/pulls?q=author%3Ashijiew555
status: done
