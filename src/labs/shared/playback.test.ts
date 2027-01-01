import assert from "node:assert/strict";
import { test } from "node:test";
import { playbackFor, start } from "./playback.ts";

const lastStep = 3;
const { advance, seek, toggle } = playbackFor(lastStep + 1);

test("再生と一時停止を繰り返しても現在の位置から再開する", () => {
  const paused = toggle(advance(toggle(start)));
  assert.deepEqual(paused, { index: 1, playing: false });
  assert.deepEqual(advance(paused), paused);
  assert.deepEqual(advance(toggle(paused)), { index: 2, playing: true });
});

test("末尾で停止し、もう一度再生すると先頭から始まる", () => {
  let state = toggle(start);
  for (let i = 0; i < lastStep; i++) state = advance(state);
  assert.deepEqual(state, { index: lastStep, playing: false });
  assert.deepEqual(advance(state), state);
  assert.deepEqual(toggle(state), toggle(start));
});

test("手動操作は範囲内で停止し、停止後のタイマーでは進まない", () => {
  assert.deepEqual(seek(-1), start);
  assert.deepEqual(seek(lastStep + 1), { index: lastStep, playing: false });
  assert.deepEqual(advance(seek(1)), { index: 1, playing: false });
});
