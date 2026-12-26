// Run from any directory with node tests/pool.cjs. Exercise the page's own math.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8')
function extract(name) {
  const start = html.indexOf('function ' + name + '(')
  assert.ok(start >= 0, name)
  const line = html.slice(start, html.indexOf('\n', start))
  return line.endsWith('}') ? line : html.slice(start, html.indexOf('\n}', start) + 2)
}
const model = {
  WATER: 198, POOL: 497, sceneStart: [198, 226, 258, 298, 342, 426, 465, 497],
  blocks: Array(7), coords: [], track: [], landing: null,
  clamp: n => Math.max(0, Math.min(1, n))
}
vm.createContext(model)
for (const name of ['buildTrack', 'positionAt', 'frameAt', 'frameOnTrack']) {
  vm.runInContext(extract(name), model)
}
const boundary = html.match(/^ +poolEdge=(.+)$/m)
assert.ok(boundary, 'Missing pool boundary')
function sweep(span) {
  model.extent = 6889 + span
  model.coords = [0, 443, 1153, 2310, 3571, 5624, 6889, model.extent]
  model.poolEdge = vm.runInContext(boundary[1], model)
  model.buildTrack()
  const frames = Array.from({length: span + 1}, (_, i) => model.frameAt(6889 + i, 6))
  assert.equal(frames[0], 465)
  assert.equal(frames.indexOf(497), Math.ceil(model.poolEdge) - 6889)
  let previous = frames[0]
  for (let i = 0; i <= span; ++i) {
    const step = frames[i] - previous
    assert.ok(step === 0 || step === 1, 'Discontinuity at span ' + span + ' offset ' + i)
    previous = frames[i]
  }
  for (let i = span; i >= 0; --i) assert.equal(model.frameAt(6889 + i, 6), frames[i])
  return frames
}
const reviewed = sweep(430)
assert.equal(reviewed.length, 431)
assert.deepEqual(reviewed.slice(7250 - 6889, 7252 - 6889), [496, 497])
for (let span = 160; span <= 800; ++span) sweep(span)
console.log('Pool continuity passed at the reviewed boundary and for all 641 spans in both directions.')
