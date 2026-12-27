import {readFileSync} from 'node:fs'
import {Simulation} from '../docs/play/engine.js'
export {S, Act as A, Q} from '../docs/play/engine.js'
export const module = new WebAssembly.Module(readFileSync(new URL('../docs/play/game.wasm', import.meta.url)))
export const newGame = () => new Simulation(module)
