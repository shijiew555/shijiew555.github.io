title: What Helion's autotuner can and cannot find
date: 2026-11-25
summary: How Helion lowers tile-level PyTorch to Triton, how its autotuner searches the config space, and which optimizations stay outside that space. Grounded in four autotuner PRs I measured on an RTX 5080 (sm120).
work_title: Helion autotuner seeds for sm120 (RTX 5080)
work_meta: Open-source contributor, pytorch/helion, Nov 2026
work_tags: NVIDIA RTX 5080 (sm120), Helion, Triton, PyTorch, Python
work_body: I made Helion's autotuner heuristics work on consumer Blackwell (sm120), a GPU they were not tuned for. Three PRs are merged and one is open. With autotuning off, the pointwise seed is now the default on sm120: 1.2x to 2.9x faster pointwise kernels, and no tested case slower (#4431). User-tiled reductions such as softmax_two_pass now get a seed: 1.8x to 57x faster than the old starting config (#4432). An sm120 matmul formula that fits the 101376 B shared memory limit makes the default about 5x faster, at 1.02x to 1.2x of torch.mm on large square shapes (#4578, open). Lazy scikit-learn import makes `import helion` 28.5% faster (#4430).
github: https://github.com/pytorch/helion/pulls?q=author%3Ashijiew555
status: done

title: What Helion's autotuner can and cannot find
date: 2026-11-25
summary: How Helion lowers tile-level PyTorch to Triton, how its autotuner searches the config space, and which optimizations stay outside that space. Grounded in four autotuner PRs I measured on an RTX 5080 (sm120).
work_title: Pipeline visualizer for Helion's TPU backend
work_meta: Planned, personal project on pytorch/helion
work_tags: Google TPU, Helion, Pallas, JAX
work_body: Helion's beta Pallas backend generates TPU kernels whose inner loops use emit_pipeline, manual async-copy DMAs (fori_loop), or unrolling, chosen by the autotuner. These choices change when data moves relative to compute, which is hard to see in the generated source. I plan to build a visualizer that draws the pipeline Helion generates: DMA in, compute and DMA out per tile, and their overlap. The goal is a generated kernel that is easier to explain and to verify. Planned; no code yet.
github: none
status: planned
