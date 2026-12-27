import { State as S, Act, Q } from './abi.js'
export { S, Act, Q }

export class Simulation {
  constructor(module) {
    this.module = module
    const wasm = new WebAssembly.Instance(module).exports
    wasm.__wasm_call_ctors?.()
    this.wasm = wasm
    this.ptr = wasm.blood_alloc(S.LENGTH * 8, 16)
    if (!this.ptr) throw Error('No room for the cabinet.')
    this.state = new Float64Array(wasm.memory.buffer, this.ptr, S.LENGTH)
    this.reset()
  }
  static async load(url = new URL('game.wasm', import.meta.url)) {
    const response = await fetch(url)
    if (!response.ok) throw Error('Cannot find the museum clock.')
    return new Simulation(await WebAssembly.compile(await response.arrayBuffer()))
  }
  reset() { this.wasm.game_init(this.ptr, S.LENGTH) }
  valid() { return this.wasm.game_validate(this.ptr, S.LENGTH) === 1 }
  snapshot() { return Array.from(this.state) }
  // Check a new state in a separate WASM instance. Malformed imports cannot
  // mutate either the current game or the rollback save.
  restore(array) {
    if (!Array.isArray(array) || array.length !== S.LENGTH || !array.every(Number.isFinite)) return false
    const test = new Simulation(this.module)
    test.state.set(array)
    if (!test.valid()) return false
    this.state.set(array)
    return true
  }
  copy() {
    const sim = new Simulation(this.module)
    sim.state.set(this.state)
    return sim
  }
  read(key, a=0, b=0) { return this.wasm.game_read(this.ptr, S.LENGTH, key, a, b) }
  quote(node, key, a=0, b=0) { return this.wasm.game_quote(this.ptr, S.LENGTH, node, key, a, b) }
  act(command, a=0, b=0) { return this.wasm.game_action(this.ptr, S.LENGTH, command, a, b) === 1 }
  step(beats=1) {
    if (!Number.isInteger(beats) || beats < 0 || beats > 14400) throw RangeError('Invalid tick count')
    return this.wasm.game_step(this.ptr, S.LENGTH, beats)
  }
  offline(seconds) {
    const delta = Number.isFinite(seconds) ? Math.max(0, Math.min(2 ** 32 - 1, Math.floor(seconds))) : 0
    return this.wasm.game_offline(this.ptr, S.LENGTH, delta) / 2
  }
}
