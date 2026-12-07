'use strict';

const { mkdirSync, readdirSync, readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { solveCube, verifySolution, inverseFromSolution, workUsed } = require('./baseline.cjs');
const { createShortener } = require('./engine.cjs');

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function writeAnswer(entry) {
  const directory = join(outputDir, entry.id);
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, 'solution.txt'), entry.solution + '\n', 'utf8');
}

// 先写出十道题的可用解，再按固定节点预算搜索较长解。
const entries = readdirSync(inputDir).sort().map((id) => {
  const input = readFileSync(join(inputDir, id, 'cube.txt'), 'utf8').trim();
  const solution = solveCube(input);
  const steps = solution === '' ? 0 : solution.split(' ').length;
  const entry = { id, input, solution, steps };
  writeAnswer(entry);
  return entry;
});
const hard = entries.filter((entry) => entry.steps >= 18).sort((a, b) => b.steps - a.steps);
const { phase1Work, phase2Work, setupWork } = workUsed();
const fallbackWork = phase1Work + phase2Work + 2 * setupWork;
// 保底搜索工作量偏高时，直接保留已经写出的全套答案。
if (hard.length > 0 && fallbackWork <= 34000000) {
  const shortener = createShortener();
  // 两阶段搜索已用较多工作量时，逐步收紧随后三轴搜索的上限。
  let budget = Math.min(shortener.nodeBudget, 35_000_000 - Math.max(0, fallbackWork - 12_000_000));
  for (const [index, entry] of hard.entries()) {
    const allowance = Math.floor(budget / (hard.length - index));
    if (allowance < 4096) break;
    const depth = Math.min(18, entry.steps - 1);
    const { solution, nodes } = shortener.search(inverseFromSolution(entry.solution), depth, allowance);
    budget -= nodes;
    if (solution !== null && solution.split(' ').length < entry.steps && verifySolution(entry.input, solution)) {
      entry.solution = solution;
      writeAnswer(entry);
    }
  }
}
