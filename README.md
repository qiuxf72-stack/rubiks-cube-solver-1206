# rubiks-cube-solver

[![比赛](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206)
[![练习榜排名](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/qiuxf72-stack/rubiks-cube-solver-1206/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/leaderboard)
[![奖金](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/qiuxf72-stack/rubiks-cube-solver-1206/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206)

本仓用于 2026 年 12 月 6 日场。沿用同一作者的 v4 通用求解器，按输入现场搜索。

Deterministic 3x3x3 Rubik's Cube solver in pure JavaScript/TypeScript source (`node /bot/main.ts`, Node 22+, zero runtime dependencies).

## Approach

- **Core solver**: Embedded `min2phase.js` (Chen Shuang / `cs0x7f`, MIT License), two-phase Kociemba algorithm with full symmetry-reduced pruning tables initialized deterministically at startup (`initFull()`).
- **Shortening**: Uses `TRY_INVERSE` and `TRY_THREE_AXES` (all 6 URF symmetries + pre-moves) with a deterministic probe budget (`probeMin`) so each cube searches beyond the first solution for shorter half-turn metric (HTM) sequences.
- **Verification**: Every candidate solution is independently replayed on a 54-facelet URFDLB cube model before output.
- **Determinism**: No wall-clock timers (`Date.now`, `performance.now`) and no unseeded randomness (`Math.random`) are used during solving or budgeting.

## Attribution

Core two-phase search algorithm and pruning table logic are derived from `min2phase.js` by Chen Shuang (`cs0x7f`), used under the **MIT License**. See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).

## 分支预算短解

入口使用两个纯 JavaScript 模块。先为整套输入生成可以验证的解，再对达到 18 步的局面用三轴距离表和六步反向表搜索。每套、每题、第一步分支和第二步分支的预算均以固定节点数计。所有更短解在写出前都会在原局面上回放。

Node 22 启动方式为 `node main.ts`。评测使用 `/input` 与 `/output`，本地可以通过 `MAKEFUN_INPUT_DIR` 与 `MAKEFUN_OUTPUT_DIR` 指定目录。

保底阶段还有一个整套节点计数。保底累计工作量较高时，跳过构建反向表，直接使用已写出的答案。
