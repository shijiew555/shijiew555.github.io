title: Goodput, not throughput: splitting prefill and decode
date: 2026-11-25
summary: Why an LLM server should be judged by requests per second within a P99 latency SLO, and why that makes running prefill and decode on separate GPUs worth it. With napkin math and measurements on what it costs to move the KV cache between them, from TCP on rented pods to UCX over InfiniBand.
work_title: DistServe: disaggregated prefill and decode serving
work_meta: Research Intern, Hao AI Lab (UC San Diego), 2025
work_tags: NVIDIA GH200, RTX A4500, AMD MI300X, InfiniBand NDR, UCX, vLLM, PyTorch, C
work_body: Contributed to DistServe, which runs LLM prefill and decode on separate GPUs, using orchestration and profiling tools to increase vLLM serving throughput 2.3x at a P99 SLO of 200 ms TTFT and 50 ms TPOT. Built a standalone mode that runs prefill and decode as separate vLLM servers, and profiled every hop of cross-node KV transfer. Wrote a UCX communicator in C with a Python wrapper that moves PyTorch GPU tensors between GH200 nodes over InfiniBand at 45.8 GiB/s, close to NDR line rate.
github: none
status: done
