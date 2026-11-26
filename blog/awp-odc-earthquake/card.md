title: Where the time goes in an earthquake stencil code on GH200 and MI250X
date: 2026-11-25
summary: How AWP-ODC, a 3D staggered-grid earthquake simulation, spends each time step on GH200 and MI250X clusters, with napkin math, open-source code, and measured scaling data. Why GPU-aware MPI is worth 17% on Frontier but under 1% on Vista, and where on-the-fly compression pays off.
work_title: AWP-ODC earthquake simulation on GH200 and MI250X
work_meta: Software Engineer Intern, San Diego Supercomputer Center, 03/2025 - 11/2025
work_tags: NVIDIA GH200, AMD MI250X, CUDA, HIP, MPI, MVAPICH-Plus, GPU-Direct RDMA, ZFP, Nsight, CUDA-GDB, TAU
work_body: I optimized AWP-ODC, a 3D finite-difference earthquake simulation, on TACC Vista (GH200) and OLCF Frontier (MI250X).
  I profiled with Nsight and fused the stress-update kernel, with coalesced access, less branch divergence, and memory-compute pipelining, which lowered overall kernel time by 30%.
  I integrated GPU-Direct MPI with on-the-fly ZFP compression for the per-step halo exchange, which lowered communication time by 25%.
  I deployed and benchmarked production-scale runs on 512 GH200 nodes, and co-authored a MUG '25 poster on the results.
github: none
status: done
