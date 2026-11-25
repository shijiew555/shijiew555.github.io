title: Profile, predict, measure: a fused sheaf diffusion kernel on Hopper
date: 2026-11-25
summary: Four CUDA kernels for a neural sheaf diffusion layer on H100, from 3.8x to 25x over the PyTorch reference. Each kernel was designed against the profile of the last one, with a written prediction that the next measurement had to reconcile.
work_title: Fused Hopper kernel for neural sheaf diffusion
work_meta: Solo project, Aug 2026 <!-- CONFIRM: the repo calls it "the submission" for "the task". Take-home, course, or personal project? Dates come from the commit history (2026-08-03 to 2026-08-17). -->
work_tags: NVIDIA H100, CUDA C++, TMA, mbarrier, PyTorch autograd, Nsight Compute, Nsight Systems
work_body: I fused a graph neural network layer (per-edge MLP, Householder maps, message passing, Euler step) into one CUDA kernel per diffusion step, plus a fused backward that is bitwise deterministic with no atomics. Four kernels, each built against the previous profile: the forward went from 3.8x to 19.1x over the PyTorch reference on G1 and from 4.2x to 25.0x on G2, and forward plus backward reached 3.6x on G1 at 1.17 GiB, where the reference needs 42.6 GiB. The last kernel is warp-specialized: a producer warp feeds a two-slot TMA ring, which cut warp instructions per edge from 971 to 401. Every prediction for it (traffic, instruction count, step time) reconciled within 15% of the measurement.
github: https://github.com/shijiew555/sheaf_neural_diffusion_kernel
status: done
