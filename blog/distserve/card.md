title: Moving the KV cache: from TCP to UCX over InfiniBand
date: 2026-11-25
summary: Disaggregated LLM serving puts prefill and decode on different GPUs, so every request's KV cache has to cross the network, and the link can cap the whole system. A cost model and measurements from TCP between cloud pods to a UCX communicator running near line rate on GH200 InfiniBand.
work_title: KV cache transfer for disaggregated LLM serving
work_meta: Research Intern, Hao AI Lab, 2025
work_tags: NVIDIA GH200, InfiniBand NDR, RTX A4500, AMD MI300X, UCX, vLLM, PyTorch, C
work_body: Moved prefill and decode into separate vLLM servers and built a TCP KV transfer path between cloud pods, then profiled every hop: the 69 MiB/s network hop was more than 100x slower than host-to-device copies. Wrote an LD_PRELOAD bind() shim so UCX could connect through container port mapping. Built a UCX communicator in C with a Python wrapper that sends PyTorch CUDA tensors between GH200 nodes over InfiniBand NDR at 45.8 GiB/s, within a few percent of line rate.
github: none
status: done
