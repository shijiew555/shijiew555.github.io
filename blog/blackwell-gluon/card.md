title: Programming Blackwell through Gluon: following the accumulator
date: 2026-11-25
summary: On Blackwell the GEMM accumulator leaves the register file for Tensor Memory, and one thread issues the MMA. I follow one output tile through Gluon code, from TMA to tcgen05 to TMEM, and show why that one move enables larger tiles, cheap warp specialization, and the two-CTA MMA.
work_title: none
work_meta: none
work_tags: none
work_body: none
github: none
status: done
