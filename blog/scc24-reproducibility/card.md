title: Reproducing an I/O optimization on someone else's cluster
date: 2026-11-25
summary: At the SC24 reproducibility challenge I led our reproduction of DataLife's data-staging optimization for the 1000 Genomes workflow, moving intermediate files off the shared parallel file system onto node-local RAM-disk and SSD. The trend reproduced and gave 2.0x on our cluster against the paper's 15x, and this post explains why both numbers are right.
work_title: Reproducing DataLife's I/O optimization for the 1000 Genomes workflow
work_meta: Reproducibility lead, SC24 Student Cluster Competition, 09/2024 - 11/2024
work_tags: AMD EPYC 9634, RAM-disk, node-local SSD, shared parallel file system, DataLife, 1000 Genomes workflow
work_body: I led our team's 48-hour reproduction of the SC23 paper "Data Flow Lifecycles for Optimizing Workflow Coordination" on our competition cluster. We reproduced its data placement optimization for the 1000 Genomes workflow: co-locate each chromosome's tasks on one node and stage inputs and intermediate files to node-local RAM-disk and SSD instead of the shared file system. The qualitative trends reproduced, with a 2.0x speedup; absolute results differed from the paper by 50% to 62.5%, which we traced mainly to differences in cluster architecture and system capabilities. Our critique was accepted by IEEE Transactions on Parallel and Distributed Systems.
github: https://doi.org/10.1109/TPDS.2025.3648438
status: done
