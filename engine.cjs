"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// work/handoff-check/reid-reference/cube-solver-main/packages/solver-ts/src/contest-bounded-engine-safe.ts
var contest_bounded_engine_safe_exports = {};
__export(contest_bounded_engine_safe_exports, {
  createShortener: () => createShortener
});
module.exports = __toCommonJS(contest_bounded_engine_safe_exports);

// work/handoff-check/reid-reference/cube-solver-main/packages/cube-core/src/util.ts
function at(items, index) {
  const item = items[index];
  if (item === void 0) {
    throw new RangeError(`Index ${String(index)} is outside 0..${String(items.length - 1)}`);
  }
  return item;
}
function symbols(text) {
  return [...text];
}
function ok(value) {
  return { ok: true, value };
}
function err(errors) {
  return { ok: false, errors };
}
function permutationParity(permutation) {
  const seen = new Array(permutation.length).fill(false);
  let parity = 0;
  for (let start = 0; start < permutation.length; start++) {
    if (seen[start] === true) continue;
    let cycleLength = 0;
    for (let i = start; seen[i] !== true; i = at(permutation, i)) {
      seen[i] = true;
      cycleLength++;
    }
    parity += cycleLength - 1;
  }
  return parity % 2 === 0 ? 0 : 1;
}

// work/handoff-check/reid-reference/cube-solver-main/packages/cube-core/src/geometry.ts
var FACES = ["U", "R", "F", "D", "L", "B"];
var FACE_FRAMES = {
  U: { normal: [0, 1, 0], right: [1, 0, 0], down: [0, 0, 1] },
  R: { normal: [1, 0, 0], right: [0, 0, -1], down: [0, -1, 0] },
  F: { normal: [0, 0, 1], right: [1, 0, 0], down: [0, -1, 0] },
  D: { normal: [0, -1, 0], right: [1, 0, 0], down: [0, 0, -1] },
  L: { normal: [-1, 0, 0], right: [0, 0, 1], down: [0, -1, 0] },
  B: { normal: [0, 0, -1], right: [-1, 0, 0], down: [0, -1, 0] }
};
function isFace(value) {
  return FACES.includes(value);
}
function facesOf(name) {
  return symbols(name).map((letter) => {
    if (!isFace(letter)) throw new RangeError(`"${letter}" in "${name}" is not a face`);
    return letter;
  });
}
function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
function cross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function add(...vectors) {
  return vectors.reduce((s, v) => [s[0] + v[0], s[1] + v[1], s[2] + v[2]], [0, 0, 0]);
}
function scale(v, k) {
  return [v[0] * k, v[1] * k, v[2] * k];
}
function sameVector(a, b) {
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
}
function faceNormal(face) {
  return FACE_FRAMES[face].normal;
}
function faceWithNormal(normal) {
  const face = FACES.find((f) => sameVector(FACE_FRAMES[f].normal, normal));
  if (face === void 0) throw new RangeError(`[${normal.join(", ")}] is not a face normal`);
  return face;
}
function rotateClockwise(axis, v) {
  return add(scale(axis, dot(axis, v)), scale(cross(axis, v), -1));
}
function rotateTurns(axis, v, turns) {
  let result = v;
  for (let i = 0; i < turns; i++) result = rotateClockwise(axis, result);
  return result;
}
function stickerCount(size) {
  return 6 * size * size;
}
function solvedFacelets(size) {
  return FACES.map((face) => face.repeat(size * size)).join("");
}
function stickerAt(size, facelet) {
  const perFace = size * size;
  const face = at(FACES, Math.floor(facelet / perFace));
  const row = Math.floor(facelet % perFace / size);
  const column = facelet % size;
  const { normal, right, down } = FACE_FRAMES[face];
  return {
    position: add(
      scale(normal, size - 1),
      scale(right, 2 * column - (size - 1)),
      scale(down, 2 * row - (size - 1))
    ),
    normal
  };
}
function faceletAt(size, sticker) {
  const face = faceWithNormal(sticker.normal);
  const { right, down } = FACE_FRAMES[face];
  const column = (dot(sticker.position, right) + size - 1) / 2;
  const row = (dot(sticker.position, down) + size - 1) / 2;
  return FACES.indexOf(face) * size * size + row * size + column;
}
function faceletOfCubie(size, face, faces) {
  const position = add(...faces.map((f) => scale(faceNormal(f), size - 1)));
  return faceletAt(size, { position, normal: faceNormal(face) });
}
function layerTurnPermutation(size, face, layer, turns) {
  const axis = faceNormal(face);
  const depth = size - 1 - 2 * (layer - 1);
  const permutation = Array.from({ length: stickerCount(size) }, (_, i) => i);
  for (let source = 0; source < permutation.length; source++) {
    const sticker = stickerAt(size, source);
    if (dot(sticker.position, axis) !== depth) continue;
    const target = faceletAt(size, {
      position: rotateTurns(axis, sticker.position, turns),
      normal: rotateTurns(axis, sticker.normal, turns)
    });
    permutation[target] = source;
  }
  return permutation;
}
function permute(items, permutation) {
  return permutation.map((source) => at(items, source));
}

// work/handoff-check/reid-reference/cube-solver-main/packages/cube-core/src/cubie.ts
var CORNERS = ["URF", "UFL", "ULB", "UBR", "DFR", "DLF", "DBL", "DRB"];
var EDGES = ["UR", "UF", "UL", "UB", "DR", "DF", "DL", "DB", "FR", "FL", "BL", "BR"];
var CORNER_FACES = CORNERS.map(facesOf);
var EDGE_FACES = EDGES.map(facesOf);
var CORNER_FACELETS = CORNER_FACES.map(
  (faces) => faces.map((face) => faceletOfCubie(3, face, faces))
);
var EDGE_FACELETS = EDGE_FACES.map(
  (faces) => faces.map((face) => faceletOfCubie(3, face, faces))
);
var SOLVED = {
  cp: [0, 1, 2, 3, 4, 5, 6, 7],
  co: [0, 0, 0, 0, 0, 0, 0, 0],
  ep: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
};
function multiply(a, b) {
  return {
    cp: b.cp.map((from) => at(a.cp, from)),
    co: b.cp.map((from, i) => (at(a.co, from) + at(b.co, i)) % 3),
    ep: b.ep.map((from) => at(a.ep, from)),
    eo: b.ep.map((from, i) => (at(a.eo, from) + at(b.eo, i)) % 2)
  };
}

// work/handoff-check/reid-reference/cube-solver-main/packages/cube-core/src/validation.ts
var sum = (values) => values.reduce((s, v) => s + v, 0);
function checkInvariants(cube) {
  const errors = [];
  const twist = sum(cube.co) % 3;
  if (twist === 1 || twist === 2) errors.push({ code: "twisted-corner", twist });
  if (sum(cube.eo) % 2 !== 0) errors.push({ code: "flipped-edge" });
  if (permutationParity(cube.cp) !== permutationParity(cube.ep)) errors.push({ code: "parity" });
  return errors;
}

// work/handoff-check/reid-reference/cube-solver-main/packages/cube-core/src/facelets.ts
var STICKERS_PER_FACE = 9;
var FACELET_COUNT = 6 * STICKERS_PER_FACE;
var CENTRE = 4;
var SOLVED_FACELETS = solvedFacelets(3);
function toFacelets(cube) {
  const facelets = FACES.flatMap((face) => new Array(STICKERS_PER_FACE).fill(face));
  cube.cp.forEach((corner, position) => {
    const twist = at(cube.co, position);
    const slots = at(CORNER_FACELETS, position);
    at(CORNER_FACES, corner).forEach((face, k) => {
      facelets[at(slots, (k + twist) % 3)] = face;
    });
  });
  cube.ep.forEach((edge, position) => {
    const flip = at(cube.eo, position);
    const slots = at(EDGE_FACELETS, position);
    at(EDGE_FACES, edge).forEach((face, k) => {
      facelets[at(slots, (k + flip) % 2)] = face;
    });
  });
  return facelets.join("");
}
var sameSet = (a, b) => a.length === b.length && a.every((face) => b.includes(face));
var rotations = (faces) => faces.map((_, start) => faces.map((__, k) => at(faces, (start + k) % faces.length)));
var sameOrder = (a, b) => a.every((face, i) => face === b[i]);
function parseFacelets(input) {
  const colours = typeof input === "string" ? symbols(input) : input;
  if (colours.length !== FACELET_COUNT) {
    return err([{ code: "invalid-length", expected: FACELET_COUNT, actual: colours.length }]);
  }
  const faceOf = /* @__PURE__ */ new Map();
  const centreColours = FACES.map((_, f) => at(colours, f * STICKERS_PER_FACE + CENTRE));
  const errors = [];
  for (const colour of new Set(centreColours)) {
    const centres = FACES.flatMap(
      (_, f) => centreColours[f] === colour ? [f * STICKERS_PER_FACE + CENTRE] : []
    );
    if (centres.length > 1) {
      errors.push({ code: "duplicate-centre-colour", colour, facelets: centres });
    }
  }
  if (errors.length > 0) return err(errors);
  FACES.forEach((face, f) => faceOf.set(at(centreColours, f), face));
  const unknown = /* @__PURE__ */ new Map();
  colours.forEach((colour, facelet) => {
    if (!faceOf.has(colour)) unknown.set(colour, [...unknown.get(colour) ?? [], facelet]);
  });
  for (const [colour, facelets] of unknown)
    errors.push({ code: "unknown-colour", colour, facelets });
  if (errors.length > 0) return err(errors);
  const faces = colours.map((colour) => faceOf.get(colour) ?? "U");
  for (const face of FACES) {
    const count = faces.filter((f) => f === face).length;
    if (count !== STICKERS_PER_FACE) {
      errors.push({ code: "colour-count", face, count, expected: STICKERS_PER_FACE });
    }
  }
  if (errors.length > 0) return err(errors);
  const cp = [];
  const co = [];
  CORNER_FACELETS.forEach((slots, position) => {
    const shown = slots.map((slot) => at(faces, slot));
    const corner = CORNER_FACES.findIndex((reference2) => sameSet(reference2, shown));
    const twist = shown.findIndex((face) => face === "U" || face === "D");
    const reference = corner === -1 ? void 0 : at(CORNER_FACES, corner);
    if (reference === void 0 || twist === -1) {
      errors.push({ code: "invalid-corner", position: at(CORNERS, position), facelets: slots });
    } else if (!sameOrder(at(rotations(shown), twist), reference)) {
      errors.push({
        code: "mirrored-corner",
        position: at(CORNERS, position),
        corner: at(CORNERS, corner),
        facelets: slots
      });
    } else {
      cp.push(corner);
      co.push(twist);
    }
  });
  const ep = [];
  const eo = [];
  EDGE_FACELETS.forEach((slots, position) => {
    const shown = slots.map((slot) => at(faces, slot));
    const edge = EDGE_FACES.findIndex((reference) => sameSet(reference, shown));
    if (edge === -1) {
      errors.push({ code: "invalid-edge", position: at(EDGES, position), facelets: slots });
    } else {
      ep.push(edge);
      eo.push(sameOrder(shown, at(EDGE_FACES, edge)) ? 0 : 1);
    }
  });
  if (errors.length > 0) return err(errors);
  CORNERS.forEach((name, corner) => {
    const positions = CORNERS.filter((_, position) => cp[position] === corner);
    if (positions.length > 1) errors.push({ code: "duplicate-corner", corner: name, positions });
  });
  EDGES.forEach((name, edge) => {
    const positions = EDGES.filter((_, position) => ep[position] === edge);
    if (positions.length > 1) errors.push({ code: "duplicate-edge", edge: name, positions });
  });
  if (errors.length > 0) return err(errors);
  const cube = { cp, co, ep, eo };
  const invariantErrors = checkInvariants(cube);
  return invariantErrors.length > 0 ? err(invariantErrors) : ok(cube);
}

// work/handoff-check/reid-reference/cube-solver-main/packages/cube-core/src/moves.ts
var TURN_COUNTS = [1, 2, 3];
var FACE_TURNS = FACES.flatMap(
  (face) => TURN_COUNTS.map((turns) => ({ face, turns }))
);
function faceTurnIndex(turn) {
  return FACES.indexOf(turn.face) * 3 + turn.turns - 1;
}
function quarterTurn(face) {
  const facelets = permute(symbols(SOLVED_FACELETS), layerTurnPermutation(3, face, 1, 1));
  const parsed = parseFacelets(facelets);
  if (!parsed.ok) throw new Error(`Quarter turn of ${face} is not a valid cube state`);
  return parsed.value;
}
function power(cube, exponent) {
  let result = SOLVED;
  for (let i = 0; i < exponent; i++) result = multiply(result, cube);
  return result;
}
var MOVE_CUBES = FACES.flatMap((face) => {
  const quarter = quarterTurn(face);
  return TURN_COUNTS.map((turns) => power(quarter, turns));
});
function invertFaceTurns(turns) {
  return turns.toReversed().map(({ face, turns: t }) => ({ face, turns: inverseTurns(t) }));
}
function inverseTurns(turns) {
  return turns === 1 ? 3 : turns === 3 ? 1 : 2;
}
var SUFFIX = { 1: "", 2: "2", 3: "'" };
function formatFaceTurns(turns) {
  return turns.map(({ face, turns: t }) => face + SUFFIX[t]).join(" ");
}

// work/handoff-check/reid-reference/cube-solver-main/packages/cube-core/src/notation.ts
var PRIMES = "'\u2019\u2018`\xB4\u2032";
var TOKEN = new RegExp(`(\\d+)?([URFDLB]w|[URFDLBurfdlbMESxyz])(2)?([${PRIMES}])?`, "y");

// work/handoff-check/reid-reference/cube-solver-main/packages/cube-core/src/random.ts
var MASK64 = (1n << 64n) - 1n;

// work/handoff-check/reid-reference/cube-solver-main/packages/cube-core/src/cube4.ts
var SIZE = 4;
var PER_FACE = SIZE * SIZE;
var STICKERS_4 = 6 * PER_FACE;
var CORNER_FACELETS_4 = CORNER_FACES.map(
  (faces) => faces.map((face) => faceletOfCubie(SIZE, face, faces))
);
var add2 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
var scale2 = (v, k) => [v[0] * k, v[1] * k, v[2] * k];
var cross2 = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0]
];
var WING_FACELETS = EDGE_FACES.flatMap((faces) => {
  const [a, b] = faces;
  const along = cross2(faceNormal(a), faceNormal(b));
  const base = add2(scale2(faceNormal(a), SIZE - 1), scale2(faceNormal(b), SIZE - 1));
  const wings = [-1, 1].map((t) => {
    const position = add2(base, scale2(along, t));
    return [
      faceletAt(SIZE, { position, normal: faceNormal(a) }),
      faceletAt(SIZE, { position, normal: faceNormal(b) })
    ];
  });
  wings.sort((x, y) => x[0] - y[0]);
  return wings;
});
var CENTRE_FACELETS = FACES.flatMap(
  (_, f) => [5, 6, 9, 10].map((i) => f * PER_FACE + i)
);
var SOLVED_4 = {
  cp: [0, 1, 2, 3, 4, 5, 6, 7],
  co: [0, 0, 0, 0, 0, 0, 0, 0],
  wp: Array.from({ length: 24 }, (_, i) => i),
  centres: Array.from({ length: 24 }, (_, i) => i >> 2)
};
function facePermutation(turn) {
  const axis = faceNormal(turn.face);
  const source = Array.from({ length: STICKERS_4 }, (_, i) => i);
  for (let f = 0; f < STICKERS_4; f++) {
    const { position, normal } = stickerAt(SIZE, f);
    const depth = (SIZE - 1 - (position[0] * axis[0] + position[1] * axis[1] + position[2] * axis[2])) / 2 + 1;
    if (depth < turn.from || depth > turn.to) continue;
    const target = faceletAt(SIZE, {
      position: rotateTurns(axis, position, turn.turns),
      normal: rotateTurns(axis, normal, turn.turns)
    });
    source[target] = f;
  }
  return source;
}
var TURNS = [1, 2, 3];
var MOVES_4 = [
  ...FACES.flatMap((face) => TURNS.map((turns) => ({ face, from: 1, to: 1, turns }))),
  ...["U", "R", "F"].flatMap(
    (face) => TURNS.map((turns) => ({ face, from: 1, to: 2, turns }))
  )
];
var WING_ORDER = (() => {
  const order = Array.from({ length: 24 }, () => new Array(24).fill(-1));
  const generators = FACES.flatMap(
    (face) => [1, 2].map((layer) => {
      const source = facePermutation({ face, from: layer, to: layer, turns: 1 });
      const target = new Array(STICKERS_4);
      source.forEach((from, to) => target[from] = to);
      return target;
    })
  );
  let frontier = [WING_FACELETS.map(([f]) => f)];
  const seen = /* @__PURE__ */ new Set([frontier[0]?.join() ?? ""]);
  const record = (refs) => {
    refs.forEach((facelet, wing) => {
      const slot = WING_FACELETS.findIndex(([a, b]) => a === facelet || b === facelet);
      const row = at(order, wing);
      const value = WING_FACELETS[slot]?.[0] === facelet ? 0 : 1;
      if (row[slot] !== -1 && row[slot] !== value) throw new Error("A wing flipped in place");
      row[slot] = value;
    });
  };
  record(frontier[0] ?? []);
  while (frontier.length > 0 && order.some((row) => row.includes(-1))) {
    const next = [];
    for (const refs of frontier) {
      for (const target of generators) {
        const moved = refs.map((f) => at(target, f));
        const key = moved.join();
        if (seen.has(key)) continue;
        seen.add(key);
        record(moved);
        next.push(moved);
      }
    }
    frontier = next;
  }
  if (order.some((row) => row.includes(-1))) throw new Error("Some wing never reached a slot");
  return order;
})();

// work/handoff-check/reid-reference/cube-solver-main/packages/cube-core/src/rotation.ts
function rotateCube(cube, axis, turns) {
  let facelets = symbols(toFacelets(cube));
  for (let layer = 1; layer <= 3; layer++) {
    facelets = permute(facelets, layerTurnPermutation(3, axis, layer, turns));
  }
  const parsed = parseFacelets(facelets);
  if (!parsed.ok) throw new Error("A whole-cube rotation produced an invalid state");
  return parsed.value;
}
function rotateFace(face, axis, turns) {
  return faceWithNormal(rotateTurns(faceNormal(axis), faceNormal(face), turns));
}

// work/handoff-check/reid-reference/cube-solver-main/packages/solver-ts/src/math.ts
var MAX_N = 24;
var BINOMIAL = Array.from(
  { length: MAX_N + 1 },
  (_, n) => Array.from({ length: MAX_N + 1 }, (__, k) => {
    let value = 1;
    for (let i = 0; i < k; i++) value = value * (n - i) / (i + 1);
    return k > n ? 0 : value;
  })
);
function choose(n, k) {
  return k < 0 || k > n ? 0 : BINOMIAL[n][k];
}
function rankPermutation(p, n = p.length) {
  let rank = 0;
  for (let i = 0; i < n; i++) {
    let smaller = 0;
    for (let j = i + 1; j < n; j++) if (p[j] < p[i]) smaller++;
    rank = rank * (n - i) + smaller;
  }
  return rank;
}
function unrankPermutation(rank, n, out) {
  for (let i = n - 1; i >= 0; i--) {
    out[i] = rank % (n - i);
    rank = Math.floor(rank / (n - i));
  }
  for (let i = n - 2; i >= 0; i--) {
    for (let j = i + 1; j < n; j++) if (out[j] >= out[i]) out[j]++;
  }
}
function rankCombination(positions, k = positions.length) {
  let rank = 0;
  for (let i = 0; i < k; i++) rank += choose(positions[i], i + 1);
  return rank;
}
function unrankCombination(rank, k, out) {
  for (let i = k - 1; i >= 0; i--) {
    let p = i;
    while (choose(p + 1, i + 1) <= rank) p++;
    out[i] = p;
    rank -= choose(p, i + 1);
  }
}

// work/handoff-check/reid-reference/cube-solver-main/packages/solver-ts/src/coordinates.ts
var N_TWIST = 2187;
var N_FLIP = 2048;
var N_SLICE = 495;
var N_SLICE_SORTED = 11880;
var N_CORNER_PERM = 40320;
var SLICE_EDGE = 8;
function getTwist(co) {
  let twist = 0;
  for (let i = 0; i < 7; i++) twist = 3 * twist + co[i];
  return twist;
}
function setTwist(twist, co) {
  let total = 0;
  for (let i = 6; i >= 0; i--) {
    co[i] = twist % 3;
    total += co[i];
    twist = Math.floor(twist / 3);
  }
  co[7] = (3 - total % 3) % 3;
}
function getFlip(eo) {
  let flip = 0;
  for (let i = 0; i < 11; i++) flip = 2 * flip + eo[i];
  return flip;
}
function setFlip(flip, eo) {
  let total = 0;
  for (let i = 10; i >= 0; i--) {
    eo[i] = flip & 1;
    total += eo[i];
    flip >>= 1;
  }
  eo[11] = total & 1;
}
var groupPositions = new Uint8Array(4);
var groupOrder = new Uint8Array(4);
function getEdgeGroup(ep, first, mirrored) {
  let found = 0;
  for (let p = 0; p < 12; p++) {
    const edge = ep[p];
    if (edge >= first && edge < first + 4) {
      groupPositions[mirrored ? 3 - found : found] = mirrored ? 11 - p : p;
      groupOrder[found++] = edge - first;
    }
  }
  return rankCombination(groupPositions) * 24 + rankPermutation(groupOrder);
}
function setEdgeGroup(value, first, mirrored, ep) {
  const ranked = new Uint8Array(4);
  unrankCombination(Math.floor(value / 24), 4, ranked);
  const positions = Array.from(ranked, (p) => mirrored ? 11 - p : p).sort((a, b) => a - b);
  const order = new Uint8Array(4);
  unrankPermutation(value % 24, 4, order);
  ep.fill(255);
  positions.forEach((p, i) => ep[p] = first + order[i]);
  let other = 0;
  for (let p = 0; p < 12; p++) {
    if (ep[p] !== 255) continue;
    while (other >= first && other < first + 4) other++;
    ep[p] = other++;
  }
}
var getSliceSorted = (ep) => getEdgeGroup(ep, SLICE_EDGE, true);
function setSliceSorted(value, ep) {
  setEdgeGroup(value, SLICE_EDGE, true, ep);
}
var getCornerPerm = (cp) => rankPermutation(cp, 8);
var setCornerPerm = (v, cp) => {
  unrankPermutation(v, 8, cp);
};

// work/handoff-check/reid-reference/cube-solver-main/packages/solver-ts/src/tables.ts
var N_MOVES = 18;
var ALL_MOVES = Array.from({ length: N_MOVES }, (_, m) => m);
function moveCorners(cp, co, move, outCp, outCo) {
  const m = MOVE_CUBES[move];
  for (let i = 0; i < 8; i++) {
    outCp[i] = cp[m.cp[i]];
    outCo[i] = (co[m.cp[i]] + m.co[i]) % 3;
  }
}
function moveEdges(ep, eo, move, outEp, outEo) {
  const m = MOVE_CUBES[move];
  for (let i = 0; i < 12; i++) {
    outEp[i] = ep[m.ep[i]];
    outEo[i] = (eo[m.ep[i]] + m.eo[i]) % 2;
  }
}
function moveTable(size, moves, pieceCount, set, get) {
  const apply2 = pieceCount === 8 ? moveCorners : moveEdges;
  const identity = Array.from({ length: pieceCount }, (_, i) => i);
  const perm = new Uint8Array(pieceCount);
  const ori = new Uint8Array(pieceCount);
  const nextPerm = new Uint8Array(pieceCount);
  const nextOri = new Uint8Array(pieceCount);
  const table = new Uint16Array(size * N_MOVES);
  for (let c = 0; c < size; c++) {
    perm.set(identity);
    ori.fill(0);
    set(c, perm, ori);
    for (const m of moves) {
      apply2(perm, ori, m, nextPerm, nextOri);
      table[c * N_MOVES + m] = get(nextPerm, nextOri);
    }
  }
  return table;
}
var cornerMoveTable = (size, set, get) => moveTable(size, ALL_MOVES, 8, set, get);
var edgeMoveTable = (size, set, get, moves = ALL_MOVES) => moveTable(size, moves, 12, set, get);
function buildOptimalMoveTables() {
  const twistMove = cornerMoveTable(N_TWIST, (v, _cp, co) => setTwist(v, co), (_cp, co) => getTwist(co));
  const flipMove = edgeMoveTable(N_FLIP, (v, _ep, eo) => setFlip(v, eo), (_ep, eo) => getFlip(eo));
  const sliceSortedMove = edgeMoveTable(N_SLICE_SORTED, setSliceSorted, getSliceSorted);
  const sliceMove = new Uint16Array(N_SLICE * N_MOVES);
  for (let c = 0; c < N_SLICE; c++) {
    for (let m = 0; m < N_MOVES; m++) {
      sliceMove[c * N_MOVES + m] = Math.floor(sliceSortedMove[c * 24 * N_MOVES + m] / 24);
    }
  }
  const cornerPermMove = cornerMoveTable(N_CORNER_PERM, setCornerPerm, getCornerPerm);
  return { twistMove, flipMove, sliceSortedMove, sliceMove, cornerPermMove };
}

// work/handoff-check/reid-reference/cube-solver-main/packages/solver-ts/src/symmetry.ts
var IDENTITY = [1, 0, 0, 0, 1, 0, 0, 0, 1];
var GENERATORS = [
  [0, 0, -1, 0, 1, 0, 1, 0, 0],
  // (x, y, z) → (−z, y, x): front goes left, as with U
  [-1, 0, 0, 0, -1, 0, 0, 0, 1],
  // (x, y, z) → (−x, −y, z)
  [-1, 0, 0, 0, 1, 0, 0, 0, 1]
  // (x, y, z) → (−x, y, z)
];
var apply = (m, [x, y, z]) => [
  m[0] * x + m[1] * y + m[2] * z,
  m[3] * x + m[4] * y + m[5] * z,
  m[6] * x + m[7] * y + m[8] * z
];
function compose(a, b) {
  const out = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      out.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    }
  }
  return out;
}
var sameMatrix = (a, b) => a.every((v, i) => v === b[i]);
function closure(generators) {
  const group = [IDENTITY];
  for (const element of group) {
    for (const g of generators) {
      const product = compose(g, element);
      if (!group.some((m) => sameMatrix(m, product))) group.push(product);
    }
  }
  return group;
}
var MATRICES = closure(GENERATORS);
var N_SYM = 16;
if (MATRICES.length !== N_SYM) throw new Error(`D4h has ${String(MATRICES.length)} elements`);
var STICKERS = 54;
var UNKNOWN_EDGE = 255;
function determinant(m) {
  return m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);
}
function symmetry(matrix) {
  const stickerTo = new Uint8Array(STICKERS);
  for (let p = 0; p < STICKERS; p++) {
    const { position, normal } = stickerAt(3, p);
    stickerTo[p] = faceletAt(3, {
      position: apply(matrix, position),
      normal: apply(matrix, normal)
    });
  }
  const faceTo = Uint8Array.from(
    FACES,
    (face) => FACES.indexOf(faceWithNormal(apply(matrix, faceNormal(face))))
  );
  const moved = new Uint8Array(STICKERS);
  for (let p = 0; p < STICKERS; p++) moved[stickerTo[p]] = Math.floor(p / 9);
  const edgeFaces = EDGE_FACES.map((faces) => faces.map((f) => FACES.indexOf(f)));
  const ep = new Uint8Array(12).fill(UNKNOWN_EDGE);
  const eo = new Uint8Array(12);
  EDGE_FACELETS.forEach(([a, b], position) => {
    const shown = [moved[a], moved[b]];
    const edge = edgeFaces.findIndex(([x, y]) => shown.includes(x) && shown.includes(y));
    ep[position] = edge;
    eo[position] = shown[0] === edgeFaces[edge][0] ? 0 : 1;
  });
  if (ep.includes(UNKNOWN_EDGE)) throw new Error("A symmetry did not map edges to edges");
  const inverseEp = new Uint8Array(12);
  const inverseEo = new Uint8Array(12);
  for (let i = 0; i < 12; i++) {
    inverseEp[ep[i]] = i;
    inverseEo[ep[i]] = eo[i];
  }
  return {
    mirror: determinant(matrix) < 0,
    stickerTo,
    faceTo,
    ep,
    eo,
    inverseEp,
    inverseEo
  };
}
var D4H = MATRICES.map(symmetry);
var INVERSE_SYM = Uint8Array.from(MATRICES, (m) => {
  const transpose = [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
  return MATRICES.findIndex((other) => sameMatrix(other, transpose));
});
function conjugateFaces(faces, s, out) {
  const { stickerTo, faceTo } = D4H[s];
  for (let p = 0; p < STICKERS; p++) out[stickerTo[p]] = faceTo[faces[p]];
}
function conjugateEdges(s, ep, eo, outEp, outEo) {
  const sym = D4H[s];
  for (let i = 0; i < 12; i++) {
    const j = sym.ep[i];
    const edge = ep[j];
    outEp[i] = sym.inverseEp[edge];
    outEo[i] = sym.inverseEo[edge] ^ eo[j] ^ sym.eo[i];
  }
}
var cornerFaces = CORNER_FACES.map((faces) => faces.map((f) => FACES.indexOf(f)));
var U = 0;
var D = 3;
function buildTwistConjugation() {
  const table = new Uint16Array(N_TWIST * N_SYM);
  const co = new Uint8Array(8);
  const faces = new Uint8Array(STICKERS);
  const conjugated = new Uint8Array(STICKERS);
  const twisted = new Uint8Array(8);
  for (let twist = 0; twist < N_TWIST; twist++) {
    setTwist(twist, co);
    for (let i = 0; i < 8; i++) {
      for (let k = 0; k < 3; k++) faces[CORNER_FACELETS[i][(k + co[i]) % 3]] = cornerFaces[i][k];
    }
    for (let s = 0; s < N_SYM; s++) {
      conjugateFaces(faces, s, conjugated);
      for (let i = 0; i < 8; i++) {
        const slots = CORNER_FACELETS[i];
        let k = 0;
        while (conjugated[slots[k]] !== U && conjugated[slots[k]] !== D) k++;
        twisted[i] = k;
      }
      table[twist * N_SYM + s] = getTwist(twisted);
    }
  }
  return table;
}

// work/handoff-check/reid-reference/cube-solver-main/packages/solver-ts/src/sym-coordinates.ts
var UNASSIGNED = 4294967295;
var N_FLIPSLICE_CLASS = 64430;
var N_FLIPSLICESORTED_CLASS = 1523864;
function flipSliceSize(sorted) {
  return (sorted ? N_SLICE_SORTED : N_SLICE) * N_FLIP;
}
function buildFlipSliceClasses(sorted, shared = false) {
  const size = flipSliceSize(sorted);
  const expected = sorted ? N_FLIPSLICESORTED_CLASS : N_FLIPSLICE_CLASS;
  const classOf = (shared ? new Uint32Array(new SharedArrayBuffer(size * 4)) : new Uint32Array(size)).fill(UNASSIGNED);
  const representative = new Uint32Array(expected);
  const stabilizer = new Uint16Array(expected);
  const ep = new Uint8Array(12);
  const eo = new Uint8Array(12);
  const conjEp = new Uint8Array(12);
  const conjEo = new Uint8Array(12);
  let count = 0;
  for (let raw = 0; raw < size; raw++) {
    if (classOf[raw] !== UNASSIGNED) continue;
    if (count === expected) throw new Error(`More than ${String(expected)} flip-slice classes`);
    const slice = Math.floor(raw / N_FLIP);
    setSliceSorted(sorted ? slice : slice * 24, ep);
    setFlip(raw % N_FLIP, eo);
    let stable = 0;
    for (let s = 0; s < N_SYM; s++) {
      conjugateEdges(s, ep, eo, conjEp, conjEo);
      const sliceSorted = getSliceSorted(conjEp);
      const image = (sorted ? sliceSorted : Math.floor(sliceSorted / 24)) * N_FLIP + getFlip(conjEo);
      if (image === raw) stable |= 1 << s;
      if (classOf[image] === UNASSIGNED) classOf[image] = count << 4 | INVERSE_SYM[s];
    }
    representative[count] = raw;
    stabilizer[count] = stable;
    count++;
  }
  if (count !== expected)
    throw new Error(`Found ${String(count)} classes, not ${String(expected)}`);
  return { sorted, count, classOf, representative, stabilizer };
}

// work/handoff-check/reid-reference/cube-solver-main/packages/solver-ts/src/optimal-tables.ts
var MAGIC = 827609167;
var FORMAT_VERSION = 1;
var HEADER_WORDS = 8;
var EMPTY = 4294967295;
var PROGRESS_EVERY = 4096;
function pruneEntries(classes) {
  return classes * N_TWIST;
}
function checksum(words) {
  let hash = 2166136261;
  for (const word of words) hash = Math.imul(hash ^ word, 16777619);
  return hash >>> 0;
}
function writeHeader(file, tier, classes) {
  file[0] = MAGIC;
  file[1] = FORMAT_VERSION;
  file[2] = tier === "huge" ? 1 : 0;
  file[3] = classes;
  file[4] = pruneEntries(classes) >>> 0;
  file[5] = checksum(file.subarray(HEADER_WORDS));
}
function readPruneFile(bytes, tier, classes) {
  const words = Math.ceil(pruneEntries(classes) / 16);
  if (bytes.byteOffset % 4 !== 0 || bytes.byteLength !== (HEADER_WORDS + words) * 4) return null;
  const file = new Uint32Array(bytes.buffer, bytes.byteOffset, HEADER_WORDS + words);
  const table = file.subarray(HEADER_WORDS);
  const valid = file[0] === MAGIC && file[1] === FORMAT_VERSION && file[2] === (tier === "huge" ? 1 : 0) && file[3] === classes && file[4] === pruneEntries(classes) >>> 0 && file[5] === checksum(table);
  return valid ? table : null;
}
function buildCornerDepth(cornerPermMove) {
  const depth = new Uint8Array(N_CORNER_PERM).fill(255);
  depth[0] = 0;
  let done = 1;
  for (let level = 0; done < N_CORNER_PERM; level++) {
    for (let c = 0; c < N_CORNER_PERM; c++) {
      if (depth[c] !== level) continue;
      for (let m = 0; m < N_MOVES; m++) {
        const next = cornerPermMove[c * N_MOVES + m];
        if (depth[next] === 255) {
          depth[next] = level + 1;
          done++;
        }
      }
    }
  }
  return depth;
}
function fillPruneTable(table, classes, twistConj, moves, hooks) {
  const { count, classOf, representative, stabilizer, sorted } = classes;
  const { twistMove, flipMove } = moves;
  const sliceMoves = sorted ? moves.sliceSortedMove : moves.sliceMove;
  const total = pruneEntries(count);
  table.fill(EMPTY);
  table[0] = (table[0] & ~3) >>> 0;
  let done = 1;
  for (let level = 0; done < total; level++) {
    const backward = done > total / 2;
    const current = level % 3;
    const next = (level + 1) % 3;
    let found = 0;
    for (let c = 0; c < count; c++) {
      if (c % PROGRESS_EVERY === 0) {
        if (hooks.shouldStop?.() === true) return false;
        hooks.onProgress?.(done + found, total);
      }
      const rep = representative[c];
      const flipRow = rep % N_FLIP * N_MOVES;
      const sliceRow = Math.floor(rep / N_FLIP) * N_MOVES;
      const base = c * N_TWIST;
      for (let twist = 0; twist < N_TWIST; twist++) {
        const index = base + twist;
        const word = table[index >>> 4];
        if (!backward && word === EMPTY && (index & 15) === 0 && twist + 16 <= N_TWIST) {
          twist += 15;
          continue;
        }
        const value = word >>> ((index & 15) << 1) & 3;
        if (backward ? value !== 3 : value !== current) continue;
        const twistRow = twist * N_MOVES;
        for (let m = 0; m < N_MOVES; m++) {
          const packed = classOf[sliceMoves[sliceRow + m] * N_FLIP + flipMove[flipRow + m]];
          const c1 = packed >>> 4;
          const t1 = twistConj[twistMove[twistRow + m] * N_SYM + (packed & 15)];
          const index1 = c1 * N_TWIST + t1;
          const value1 = table[index1 >>> 4] >>> ((index1 & 15) << 1) & 3;
          if (backward) {
            if (value1 === current) {
              const shift = (index & 15) << 1;
              table[index >>> 4] = table[index >>> 4] & ~(3 << shift) | next << shift;
              found++;
              break;
            }
            continue;
          }
          if (value1 !== 3) continue;
          const shift1 = (index1 & 15) << 1;
          table[index1 >>> 4] = table[index1 >>> 4] & ~(3 << shift1) | next << shift1;
          found++;
          const stable = stabilizer[c1];
          if (stable === 1) continue;
          for (let s = 1; s < N_SYM; s++) {
            if ((stable >>> s & 1) === 0) continue;
            const index2 = c1 * N_TWIST + twistConj[t1 * N_SYM + s];
            const shift2 = (index2 & 15) << 1;
            if ((table[index2 >>> 4] >>> shift2 & 3) !== 3) continue;
            table[index2 >>> 4] = table[index2 >>> 4] & ~(3 << shift2) | next << shift2;
            found++;
          }
        }
      }
    }
    if (found === 0) throw new Error(`Prune table stuck at ${String(done)} of ${String(total)}`);
    done += found;
  }
  hooks.onProgress?.(done, total);
  return true;
}
function buildOptimalTables(tier, moves, saved = null, hooks = {}, shared = false) {
  const classes = buildFlipSliceClasses(tier === "huge", shared);
  const twistConj = buildTwistConjugation();
  const usable = saved === null || !shared || saved.buffer instanceof SharedArrayBuffer ? saved : copyToShared(saved);
  const restored = usable === null ? null : readPruneFile(usable, tier, classes.count);
  let prune;
  let file;
  if (restored !== null && usable !== null) {
    prune = restored;
    file = usable;
  } else {
    const length = HEADER_WORDS + Math.ceil(pruneEntries(classes.count) / 16);
    const words = shared ? new Uint32Array(new SharedArrayBuffer(length * 4)) : new Uint32Array(length);
    prune = words.subarray(HEADER_WORDS);
    if (!fillPruneTable(prune, classes, twistConj, moves, hooks)) return null;
    writeHeader(words, tier, classes.count);
    file = new Uint8Array(words.buffer);
  }
  return {
    tier,
    classes,
    twistConj,
    prune,
    file,
    restored: restored !== null,
    cornerDepth: buildCornerDepth(moves.cornerPermMove),
    twistMove: moves.twistMove,
    flipMove: moves.flipMove,
    sliceMove: moves.sliceMove,
    sliceSortedMove: moves.sliceSortedMove,
    cornerPermMove: moves.cornerPermMove
  };
}
function copyToShared(bytes) {
  const copy = new Uint8Array(new SharedArrayBuffer(bytes.byteLength));
  copy.set(bytes);
  return copy;
}
var SLICE_OF_SORTED = Uint16Array.from(
  { length: N_SLICE_SORTED },
  (_, i) => Math.floor(i / 24)
);

// work/handoff-check/reid-reference/cube-solver-main/packages/solver-ts/src/optimal-tail-frontier.ts
var AXES = [0, 1, 2].map(
  (times) => Array.from({ length: times }, () => [
    { axis: "R", turns: 1 },
    { axis: "U", turns: 1 }
  ]).flat()
);
var moveOnAxis = Uint8Array.from({ length: AXES.length * N_MOVES }, (_, i) => {
  const axis = AXES[Math.floor(i / N_MOVES)];
  const { face, turns } = FACE_TURNS[i % N_MOVES];
  const seen = axis.reduce((f, r) => rotateFace(f, r.axis, r.turns), face);
  return faceTurnIndex({ face: seen, turns });
});
var MAX_DEPTH = 24;
var FOUND = 1;
var NONE = 0;
var STOPPED = -1;
var CHECK_INTERVAL = 1 << 11;
var TWIST = 0;
var FLIP = 3;
var SLICE = 6;
var DIST = 9;
var CORNERS2 = 12;
var FRAME = 13;
var NEXT_DISTANCE = Int8Array.from({ length: (MAX_DEPTH + 2) * 3 }, (_, i) => {
  const before = Math.floor(i / 3);
  const step = i % 3 - before % 3;
  return before + (step === 2 ? -1 : step === -2 ? 1 : step);
});
function lookups(tables) {
  const { classes, twistConj, prune, twistMove, flipMove, sliceSortedMove } = tables;
  const { classOf, sorted } = classes;
  const entry = (twist, flip, sliceSorted) => {
    const slice = sorted ? sliceSorted : SLICE_OF_SORTED[sliceSorted];
    const packed = classOf[slice * N_FLIP + flip];
    return (packed >>> 4) * N_TWIST + twistConj[twist * N_SYM + (packed & 15)];
  };
  const stored = (index) => prune[index >>> 4] >>> ((index & 15) << 1) & 3;
  const inTarget = (twist, flip, sliceSorted) => twist === 0 && flip === 0 && (sorted ? sliceSorted : SLICE_OF_SORTED[sliceSorted]) === 0;
  function exactDistance(twist, flip, sliceSorted) {
    let distance = 0;
    while (!inTarget(twist, flip, sliceSorted)) {
      const closer = (stored(entry(twist, flip, sliceSorted)) + 2) % 3;
      let m = 0;
      for (; m < N_MOVES; m++) {
        const t = twistMove[twist * N_MOVES + m];
        const f = flipMove[flip * N_MOVES + m];
        const s = sliceSortedMove[sliceSorted * N_MOVES + m];
        if (stored(entry(t, f, s)) === closer) {
          twist = t;
          flip = f;
          sliceSorted = s;
          break;
        }
      }
      if (m === N_MOVES) throw new Error("The optimal prune table is inconsistent");
      distance++;
    }
    return distance;
  }
  return { exactDistance };
}
function axisStarts(cube, exactDistance) {
  return AXES.map((rotations2) => {
    let c = cube;
    for (const r of rotations2) c = rotateCube(c, r.axis, r.turns);
    const twist = getTwist(c.co);
    const flip = getFlip(c.eo);
    const sliceSorted = getSliceSorted(c.ep);
    return { twist, flip, sliceSorted, distance: exactDistance(twist, flip, sliceSorted) };
  });
}
function firstBound(distances, cornerDistance) {
  const [ud = 0, rl = 0, fb = 0] = distances;
  const allEqual = ud !== 0 && ud === rl && ud === fb;
  return Math.max(ud + (allEqual ? 1 : 0), rl, fb, cornerDistance);
}
function createSearcher(tables, check, tail) {
  const { classes, twistConj, prune, cornerDepth, twistMove, flipMove, sliceSortedMove } = tables;
  const { classOf, sorted } = classes;
  const { cornerPermMove } = tables;
  const { exactDistance } = lookups(tables);
  const state = new Int32Array((MAX_DEPTH + 1) * FRAME);
  const path = new Uint8Array(MAX_DEPTH);
  let nodes = 0;
  function descend(depth, togo, m) {
    const at2 = depth * FRAME;
    const to = at2 + FRAME;
    const corners = cornerPermMove[state[at2 + CORNERS2] * N_MOVES + m];
    if (cornerDepth[corners] >= togo) return false;
    for (let axis = 0; axis < 3; axis++) {
      const ma = moveOnAxis[axis * N_MOVES + m];
      const t = twistMove[state[at2 + TWIST + axis] * N_MOVES + ma];
      const f = flipMove[state[at2 + FLIP + axis] * N_MOVES + ma];
      const s = sliceSortedMove[state[at2 + SLICE + axis] * N_MOVES + ma];
      const packed = classOf[(sorted ? s : SLICE_OF_SORTED[s]) * N_FLIP + f];
      const index = (packed >>> 4) * N_TWIST + twistConj[t * N_SYM + (packed & 15)];
      const mod3 = prune[index >>> 4] >>> ((index & 15) << 1) & 3;
      const distance = NEXT_DISTANCE[state[at2 + DIST + axis] * 3 + mod3];
      if (distance >= togo) return false;
      state[to + TWIST + axis] = t;
      state[to + FLIP + axis] = f;
      state[to + SLICE + axis] = s;
      state[to + DIST + axis] = distance;
    }
    const d = state[to + DIST];
    if (d !== 0 && d === state[to + DIST + 1] && d === state[to + DIST + 2] && d + 1 >= togo) {
      return false;
    }
    state[to + CORNERS2] = corners;
    return true;
  }
  function search(depth, togo, lastFace) {
    if (tail && togo <= tail.radius) {
      let route = tail.lookup(state, depth * FRAME);
      if (route < 0) return NONE;
      let count = 0;
      while (route !== 0) {
        if (count >= togo) return NONE;
        path[depth + count++] = (route & 31) - 1;
        route >>>= 5;
      }
      path[depth + count] = 255;
      return FOUND;
    }
    if (togo === 0) {
      const at3 = depth * FRAME;
      const solved = state[at3 + CORNERS2] === 0 && state[at3 + SLICE] === 0 && state[at3 + SLICE + 1] === 0 && state[at3 + SLICE + 2] === 0;
      return solved ? FOUND : NONE;
    }
    const at2 = depth * FRAME;
    const to = at2 + FRAME;
    if (depth < 4) {
      const trials = [];
      for (let m = 0; m < N_MOVES; m++) {
        const face = m / 3 | 0;
        if (lastFace === face || lastFace - face === 3) continue;
        if (!descend(depth, togo, m)) continue;
        const d0 = state[to + DIST];
        const d1 = state[to + DIST + 1];
        const d2 = state[to + DIST + 2];
        const corner = cornerDepth[state[to + CORNERS2]];
        const rank = 100 * Math.max(corner, d0, d1, d2) + d0 + d1 + d2 + corner;
        trials.push({ m, face, rank });
      }
      trials.sort((a, b) => a.rank - b.rank || a.m - b.m);
      for (const { m, face } of trials) {
        if (++nodes % CHECK_INTERVAL === 0 && check()) return STOPPED;
        descend(depth, togo, m);
        path[depth] = m;
        const outcome = search(depth + 1, togo - 1, face);
        if (outcome !== NONE) return outcome;
      }
      return NONE;
    }
    moves: for (let m = 0; m < N_MOVES; m++) {
      const face = m / 3 | 0;
      const diff = lastFace - face;
      if (diff === 0 || diff === 3) continue;
      if (++nodes % CHECK_INTERVAL === 0 && check()) return STOPPED;
      const corners = cornerPermMove[state[at2 + CORNERS2] * N_MOVES + m];
      if (cornerDepth[corners] >= togo) continue;
      for (let axis = 0; axis < 3; axis++) {
        const ma = moveOnAxis[axis * N_MOVES + m];
        const t = twistMove[state[at2 + TWIST + axis] * N_MOVES + ma];
        const f = flipMove[state[at2 + FLIP + axis] * N_MOVES + ma];
        const s = sliceSortedMove[state[at2 + SLICE + axis] * N_MOVES + ma];
        const packed = classOf[(sorted ? s : SLICE_OF_SORTED[s]) * N_FLIP + f];
        const index = (packed >>> 4) * N_TWIST + twistConj[t * N_SYM + (packed & 15)];
        const mod3 = prune[index >>> 4] >>> ((index & 15) << 1) & 3;
        const distance = NEXT_DISTANCE[state[at2 + DIST + axis] * 3 + mod3];
        if (distance >= togo) continue moves;
        state[to + TWIST + axis] = t;
        state[to + FLIP + axis] = f;
        state[to + SLICE + axis] = s;
        state[to + DIST + axis] = distance;
      }
      const d = state[to + DIST];
      if (d !== 0 && d === state[to + DIST + 1] && d === state[to + DIST + 2] && d + 1 >= togo) {
        continue;
      }
      state[to + CORNERS2] = corners;
      path[depth] = m;
      const outcome = search(depth + 1, togo - 1, face);
      if (outcome !== NONE) return outcome;
    }
    return NONE;
  }
  return {
    state,
    path,
    get nodes() {
      return nodes;
    },
    setRoot(cube) {
      axisStarts(cube, exactDistance).forEach((start, axis) => {
        state[TWIST + axis] = start.twist;
        state[FLIP + axis] = start.flip;
        state[SLICE + axis] = start.sliceSorted;
        state[DIST + axis] = start.distance;
      });
      state[CORNERS2] = getCornerPerm(cube.cp);
      return firstBound(
        [state[DIST], state[DIST + 1], state[DIST + 2]],
        cornerDepth[state[CORNERS2]]
      );
    },
    copyRoot(frame) {
      state.set(frame.subarray(0, FRAME));
    },
    descend,
    search
  };
}

// work/handoff-check/reid-reference/cube-solver-main/packages/solver-ts/src/contest-bounded-engine-safe.ts
function createShortener() {
  const table = buildOptimalTables("standard", buildOptimalMoveTables());
  if (table === null) throw new Error("\u6700\u4F18\u641C\u7D22\u8868\u521D\u59CB\u5316\u5931\u8D25");
  const radius = 6;
  const dimension = 24;
  const size = 2 ** dimension;
  const mask = size - 1;
  const rows = new Uint32Array(size * 4);
  let stored = 0;
  function findSlot(state, at2, insert) {
    const a = state[at2] | state[at2 + 3] << 12;
    const b = state[at2 + 6] | state[at2 + 7] << 14;
    const c = state[at2 + 8] | state[at2 + 12] << 14;
    const merge = Math.imul(a, 2654435761) ^ Math.imul(b, 2246822507) ^ Math.imul(c, 3266489909);
    let slot = (merge ^ merge >>> 16) & mask;
    while (rows[(slot << 2) + 3] !== 0 && (rows[slot << 2] !== a || rows[(slot << 2) + 1] !== b || rows[(slot << 2) + 2] !== c)) {
      slot = slot + 1 & mask;
    }
    if (insert && rows[(slot << 2) + 3] === 0) {
      rows[slot << 2] = a;
      rows[(slot << 2) + 1] = b;
      rows[(slot << 2) + 2] = c;
    }
    return slot;
  }
  const tail = {
    radius,
    lookup(state, at2) {
      return (rows[(findSlot(state, at2, false) << 2) + 3] | 0) - 1;
    }
  };
  const builder = createSearcher(table, () => false);
  const solved = parseFacelets("UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB");
  if (!solved.ok) throw new Error("\u65E0\u6CD5\u8BFB\u53D6\u8FD8\u539F\u6001");
  builder.setRoot(solved.value);
  function fill(depth, remaining, previous, route) {
    if (remaining === 0) {
      const slot = findSlot(builder.state, depth * 13, true);
      if (rows[(slot << 2) + 3] === 0) {
        rows[(slot << 2) + 3] = route + 1;
        stored++;
      }
      return;
    }
    for (let m = 0; m < 18; m++) {
      const face = m / 3 | 0;
      if (previous === face || previous - face === 3) continue;
      if (!builder.descend(depth, 30, m)) throw new Error("\u5BBD\u4E0A\u9650\u4E0B\u79FB\u52A8\u8868\u610F\u5916\u526A\u679D");
      const inverse2 = m + 2 - 2 * (m % 3);
      fill(depth + 1, remaining - 1, face, route << 5 | inverse2 + 1);
    }
  }
  for (let d = 0; d <= radius; d++) fill(0, d, -1, 0);
  if (tail.lookup(builder.state, 0) !== 0) throw new Error("\u53CD\u5411\u8868\u7F3A\u5C11\u8FD8\u539F\u6001");
  const FRAME_WIDTH = 13;
  const SET_NODE_LIMIT = 255e5;
  const FIRST_MOVE_LIMIT = 56e5;
  const SECOND_MOVE_LIMIT = 27e5;
  function rankedChildren(search, depth, remaining, previous) {
    const children = [];
    const base = (depth + 1) * FRAME_WIDTH;
    for (let move = 0; move < 18; move++) {
      const face = move / 3 | 0;
      if (previous === face || previous - face === 3) continue;
      if (!search.descend(depth, remaining, move)) continue;
      const frame = search.state.slice(base, base + FRAME_WIDTH);
      const d0 = frame[9], d1 = frame[10], d2 = frame[11];
      const corner = table.cornerDepth[frame[12]];
      const rank = 100 * Math.max(corner, d0, d1, d2) + d0 + d1 + d2 + corner;
      children.push({ move, face, rank, frame });
    }
    return children.sort((a, b) => a.rank - b.rank || a.move - b.move);
  }
  function searchByBranch(cube, target, remainingNodes) {
    let limit = Infinity;
    const search = createSearcher(table, () => search.nodes >= limit, tail);
    search.setRoot(cube);
    const roots = rankedChildren(search, 0, target, -1);
    for (const first of roots) {
      if (search.nodes >= remainingNodes) break;
      const rootLimit = Math.min(search.nodes + FIRST_MOVE_LIMIT, remainingNodes);
      search.state.set(first.frame, FRAME_WIDTH);
      search.path[0] = first.move;
      const secondMoves = rankedChildren(search, 1, target - 1, first.face);
      for (const second of secondMoves) {
        if (search.nodes >= rootLimit) break;
        limit = Math.min(search.nodes + SECOND_MOVE_LIMIT, rootLimit);
        search.state.set(second.frame, 2 * FRAME_WIDTH);
        search.path[1] = second.move;
        if (search.search(2, target - 2, second.face) !== FOUND) continue;
        const end = search.path.indexOf(255);
        const path = Array.from(search.path.subarray(0, end < 0 ? target : end));
        return { path, nodes: search.nodes };
      }
    }
    return { path: null, nodes: search.nodes };
  }
  return {
    nodeBudget: SET_NODE_LIMIT,
    // 已知的是正状态的解，深搜从逆状态出发，输出前再对走法取逆。
    search(inverseFacelets, target, nodeBudget) {
      const parsed = parseFacelets(inverseFacelets);
      if (!parsed.ok) throw new Error("\u77ED\u89E3\u641C\u7D22\u6536\u5230\u65E0\u6548\u72B6\u6001");
      const { path, nodes } = searchByBranch(parsed.value, target, nodeBudget);
      const solution = path === null ? null : formatFaceTurns(invertFaceTurns(path.map((move) => FACE_TURNS[move])));
      return { solution, nodes };
    }
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createShortener
});
