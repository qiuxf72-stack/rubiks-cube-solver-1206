'use strict';

const { mkdirSync, readdirSync, readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { solveCube, sortedEndMoves, refineFixed4, tryFixedEndMove, canContinue } = require('./baseline.cjs');

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function writeAnswer(entry) {
  const directory = join(outputDir, entry.id);
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, 'solution.txt'), entry.solution + '\n', 'utf8');
}

// 第一层：每道题连续执行 S1->S2->S3->S4（保持同 search 实例状态），先写出全套可用解，确保后半场难题不被饿死。
const entries = readdirSync(inputDir).sort().map((id) => {
  const input = readFileSync(join(inputDir, id, 'cube.txt'), 'utf8').trim();
  const solution = solveCube(input);
  const steps = solution === '' ? 0 : solution.split(' ').length;
  const entry = { id, input, solution, steps, triedEndMoves: new Map() };
  writeAnswer(entry);
  return entry;
});

// 第二层：在剩余 30M 公共工作量内，按步数从大到小对 >=18 步题执行固定首/末步续搜（420k/步）。
const hard = entries.filter((entry) => entry.steps >= 18).sort((a, b) => b.steps - a.steps || a.id.localeCompare(b.id));
for (const entry of hard) {
  if (!canContinue()) break;
  const improved = refineFixed4(entry.input, entry.solution, entry.triedEndMoves);
  const improvedSteps = improved === '' ? 0 : improved.split(' ').length;
  if (improvedSteps < entry.steps) {
    entry.solution = improved;
    entry.steps = improvedSteps;
    writeAnswer(entry);
  }
}

// 第三层：对仍 >=18 步的题，按 6 方向 Phase-1 剪枝下界升序排列 18 个末步并轮询搜索（65k/步），优先突破最浅分支。
const stillHard = entries.filter((entry) => entry.steps >= 18).sort((a, b) => b.steps - a.steps || a.id.localeCompare(b.id));
if (stillHard.length > 0 && canContinue()) {
  const ranked = stillHard.map((entry) => ({ entry, moves: sortedEndMoves(entry.input) }));
  for (let rank = 0; rank < 18 && canContinue(); rank++) {
    for (const item of ranked) {
      if (!canContinue()) break;
      if (item.entry.steps < 18) continue;
      const move = item.moves[rank];
      if (item.entry.triedEndMoves.get(move) === item.entry.steps) continue;
      const cand = tryFixedEndMove(item.entry.input, move, item.entry.steps, 65000);
      if (cand !== null) {
        item.entry.solution = cand;
        item.entry.steps = cand.split(' ').length;
        writeAnswer(item.entry);
      }
    }
  }
}
