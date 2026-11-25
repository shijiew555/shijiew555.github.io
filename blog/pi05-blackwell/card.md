title: Pi0.5 at batch size 1: CUDA graphs and fused Triton on Blackwell
date: 2026-11-25
summary: A flow-matching robot policy serves one observation at a time, and at batch size 1 its denoising loop was waiting on the CPU, not the GPU. How static buffers, three CUDA graphs, and fused Triton kernels cut that loop 3.4x in vLLM-Omni while keeping outputs within tolerance of eager.
work_title: Pi0.5 VLA on Blackwell in vLLM-Omni: CUDA graphs and fused Triton
work_meta: Research Intern, Hao AI Lab, 03/2025 - 03/2026
work_tags: RTX 5080 (Blackwell sm_120), H100, Triton, CUDA graphs, PyTorch, vLLM-Omni
work_body: I built the batch-size-1 runtime for the Pi0.5 vision-language-action model in vLLM-Omni: a preallocated KV cache, three captured CUDA graphs, and fused Triton kernels for the action expert. In bfloat16 on an RTX 5080, the 10-step denoising loop went from 64.7 ms to 19.0 ms, and client p50 latency from 166 ms to 118 ms (about 29% lower). A reviewer measured 4.7x at the model level on H100. I traced an H100-only numerical drift to fused reductions in the prefix and made the prefix K/V bit-exact with eager. Also in vLLM-Omni: runtime LoRA with online FP8 for Z-Image-Turbo (#11126) and CI test fixes for SM100+ and SM120 hosts (#11124, #11125), all open.
github: https://github.com/vllm-project/vllm-omni/pull/8202
status: done
