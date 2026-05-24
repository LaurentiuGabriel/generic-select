// =============================================================================
// CHIP BUILDER - CORE SIMULATION ENGINE
// =============================================================================
// Event-driven, tick-based digital circuit simulator.
// Supports combinational and sequential logic, hierarchical components,
// and a simple CPU with programmable instruction sets.
// =============================================================================

// ---------------------------------------------------------------------------
// FUNDAMENTAL TYPES
// ---------------------------------------------------------------------------

export type Signal = 0 | 1;
export type SignalBus = Signal[]; // Multi-bit bus

export type PinDirection = 'input' | 'output';

export interface Pin {
  id: string;
  label: string;
  direction: PinDirection;
  bits: number; // 1 for single bit, 8 for byte, etc.
  x: number; // relative position on component (0-1)
  y: number;
}

export interface Wire {
  id: string;
  fromComponent: string;
  fromPin: string;
  toComponent: string;
  toPin: string;
  signal: Signal[];
  active: boolean;
}

// ---------------------------------------------------------------------------
// COMPONENT TYPES
// ---------------------------------------------------------------------------

export type GateType =
  | 'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR' | 'XNOR'
  | 'BUFFER'
  | 'INPUT' | 'OUTPUT' | 'CLOCK'
  | 'MUX2' | 'MUX4' | 'DEMUX2'
  | 'HALF_ADDER' | 'FULL_ADDER' | 'ADDER_8BIT'
  | 'SR_LATCH' | 'D_LATCH' | 'D_FLIPFLOP' | 'JK_FLIPFLOP'
  | 'REGISTER_8BIT' | 'REGISTER_16BIT'
  | 'RAM_16x8' | 'ROM_16x8'
  | 'ALU_8BIT'
  | 'DECODER_3TO8' | 'ENCODER_8TO3'
  | 'COMPARATOR_8BIT'
  | 'COUNTER_4BIT'
  | 'SHIFT_REGISTER_8BIT'
  | 'TRI_STATE_BUFFER'
  | 'CONTROL_UNIT'
  | 'PROGRAM_COUNTER'
  | 'CPU_8BIT'
  | 'CUSTOM'; // player-defined composite

export interface ComponentDef {
  type: GateType;
  label: string;
  description: string;
  pins: Pin[];
  category: ComponentCategory;
  unlockChapter: number;
  evaluate: (inputs: Map<string, Signal[]>, state: ComponentState) => {
    outputs: Map<string, Signal[]>;
    nextState: ComponentState;
  };
}

export type ComponentCategory =
  | 'logic_gates'
  | 'combinational'
  | 'sequential'
  | 'memory'
  | 'arithmetic'
  | 'control'
  | 'io'
  | 'custom';

export interface ComponentState {
  [key: string]: Signal | Signal[] | number | boolean | number[];
}

export interface PlacedComponent {
  id: string;
  type: GateType;
  x: number;
  y: number;
  state: ComponentState;
  label?: string;
  flipped?: boolean;
}

// ---------------------------------------------------------------------------
// CIRCUIT
// ---------------------------------------------------------------------------

export interface Circuit {
  id: string;
  name: string;
  components: Map<string, PlacedComponent>;
  wires: Map<string, Wire>;
  tick: number;
}

// ---------------------------------------------------------------------------
// HELPER: create signals
// ---------------------------------------------------------------------------

export function sig(val: number, bits: number = 1): Signal[] {
  const result: Signal[] = [];
  for (let i = bits - 1; i >= 0; i--) {
    result.push(((val >> i) & 1) as Signal);
  }
  return result;
}

export function sigToNum(s: Signal[]): number {
  let val = 0;
  for (let i = 0; i < s.length; i++) {
    val = (val << 1) | s[i];
  }
  return val;
}

export function zeroBus(bits: number): Signal[] {
  return new Array(bits).fill(0) as Signal[];
}

// ---------------------------------------------------------------------------
// COMPONENT DEFINITIONS
// ---------------------------------------------------------------------------

function makePin(id: string, label: string, dir: PinDirection, bits: number, x: number, y: number): Pin {
  return { id, label, direction: dir, bits, x, y };
}

const noState: ComponentState = {};

export const COMPONENT_DEFS: Record<string, ComponentDef> = {
  // === BASIC GATES ===
  AND: {
    type: 'AND',
    label: 'AND Gate',
    description: 'Outputs 1 only when both inputs are 1.',
    category: 'logic_gates',
    unlockChapter: 0,
    pins: [
      makePin('a', 'A', 'input', 1, 0, 0.33),
      makePin('b', 'B', 'input', 1, 0, 0.67),
      makePin('out', 'Out', 'output', 1, 1, 0.5),
    ],
    evaluate: (inputs) => ({
      outputs: new Map([['out', [((inputs.get('a')?.[0] ?? 0) & (inputs.get('b')?.[0] ?? 0)) as Signal]]]),
      nextState: noState,
    }),
  },

  OR: {
    type: 'OR',
    label: 'OR Gate',
    description: 'Outputs 1 when at least one input is 1.',
    category: 'logic_gates',
    unlockChapter: 0,
    pins: [
      makePin('a', 'A', 'input', 1, 0, 0.33),
      makePin('b', 'B', 'input', 1, 0, 0.67),
      makePin('out', 'Out', 'output', 1, 1, 0.5),
    ],
    evaluate: (inputs) => ({
      outputs: new Map([['out', [((inputs.get('a')?.[0] ?? 0) | (inputs.get('b')?.[0] ?? 0)) as Signal]]]),
      nextState: noState,
    }),
  },

  NOT: {
    type: 'NOT',
    label: 'NOT Gate',
    description: 'Inverts the input signal.',
    category: 'logic_gates',
    unlockChapter: 0,
    pins: [
      makePin('a', 'A', 'input', 1, 0, 0.5),
      makePin('out', 'Out', 'output', 1, 1, 0.5),
    ],
    evaluate: (inputs) => ({
      outputs: new Map([['out', [(inputs.get('a')?.[0] === 1 ? 0 : 1) as Signal]]]),
      nextState: noState,
    }),
  },

  NAND: {
    type: 'NAND',
    label: 'NAND Gate',
    description: 'Outputs 0 only when both inputs are 1. The universal gate.',
    category: 'logic_gates',
    unlockChapter: 1,
    pins: [
      makePin('a', 'A', 'input', 1, 0, 0.33),
      makePin('b', 'B', 'input', 1, 0, 0.67),
      makePin('out', 'Out', 'output', 1, 1, 0.5),
    ],
    evaluate: (inputs) => ({
      outputs: new Map([['out', [((inputs.get('a')?.[0] ?? 0) & (inputs.get('b')?.[0] ?? 0)) === 1 ? 0 : 1 as Signal]]]),
      nextState: noState,
    }),
  },

  NOR: {
    type: 'NOR',
    label: 'NOR Gate',
    description: 'Outputs 1 only when both inputs are 0.',
    category: 'logic_gates',
    unlockChapter: 1,
    pins: [
      makePin('a', 'A', 'input', 1, 0, 0.33),
      makePin('b', 'B', 'input', 1, 0, 0.67),
      makePin('out', 'Out', 'output', 1, 1, 0.5),
    ],
    evaluate: (inputs) => ({
      outputs: new Map([['out', [((inputs.get('a')?.[0] ?? 0) | (inputs.get('b')?.[0] ?? 0)) === 0 ? 1 : 0 as Signal]]]),
      nextState: noState,
    }),
  },

  XOR: {
    type: 'XOR',
    label: 'XOR Gate',
    description: 'Outputs 1 when inputs differ.',
    category: 'logic_gates',
    unlockChapter: 1,
    pins: [
      makePin('a', 'A', 'input', 1, 0, 0.33),
      makePin('b', 'B', 'input', 1, 0, 0.67),
      makePin('out', 'Out', 'output', 1, 1, 0.5),
    ],
    evaluate: (inputs) => ({
      outputs: new Map([['out', [((inputs.get('a')?.[0] ?? 0) ^ (inputs.get('b')?.[0] ?? 0)) as Signal]]]),
      nextState: noState,
    }),
  },

  XNOR: {
    type: 'XNOR',
    label: 'XNOR Gate',
    description: 'Outputs 1 when inputs are the same.',
    category: 'logic_gates',
    unlockChapter: 1,
    pins: [
      makePin('a', 'A', 'input', 1, 0, 0.33),
      makePin('b', 'B', 'input', 1, 0, 0.67),
      makePin('out', 'Out', 'output', 1, 1, 0.5),
    ],
    evaluate: (inputs) => ({
      outputs: new Map([['out', [((inputs.get('a')?.[0] ?? 0) ^ (inputs.get('b')?.[0] ?? 0)) === 0 ? 1 : 0 as Signal]]]),
      nextState: noState,
    }),
  },

  BUFFER: {
    type: 'BUFFER',
    label: 'Buffer',
    description: 'Passes the input signal through unchanged.',
    category: 'logic_gates',
    unlockChapter: 0,
    pins: [
      makePin('a', 'A', 'input', 1, 0, 0.5),
      makePin('out', 'Out', 'output', 1, 1, 0.5),
    ],
    evaluate: (inputs) => ({
      outputs: new Map([['out', [inputs.get('a')?.[0] ?? 0]]]),
      nextState: noState,
    }),
  },

  // === I/O ===
  INPUT: {
    type: 'INPUT',
    label: 'Input Switch',
    description: 'A toggleable input that produces 0 or 1.',
    category: 'io',
    unlockChapter: 0,
    pins: [
      makePin('out', 'Out', 'output', 1, 1, 0.5),
    ],
    evaluate: (_inputs, state) => ({
      outputs: new Map([['out', [(state.value ?? 0) as Signal]]]),
      nextState: state,
    }),
  },

  OUTPUT: {
    type: 'OUTPUT',
    label: 'Output LED',
    description: 'Displays the input signal as a light.',
    category: 'io',
    unlockChapter: 0,
    pins: [
      makePin('in', 'In', 'input', 1, 0, 0.5),
    ],
    evaluate: (inputs) => ({
      outputs: new Map(),
      nextState: { value: inputs.get('in')?.[0] ?? 0 },
    }),
  },

  CLOCK: {
    type: 'CLOCK',
    label: 'Clock',
    description: 'Alternates between 0 and 1 each tick.',
    category: 'io',
    unlockChapter: 3,
    pins: [
      makePin('out', 'Out', 'output', 1, 1, 0.5),
    ],
    evaluate: (_inputs, state) => {
      const current = (state.value ?? 0) as Signal;
      const next: Signal = current === 0 ? 1 : 0;
      return {
        outputs: new Map([['out', [current]]]),
        nextState: { value: next },
      };
    },
  },

  // === COMBINATIONAL ===
  MUX2: {
    type: 'MUX2',
    label: '2:1 Multiplexer',
    description: 'Selects one of two inputs based on the select line.',
    category: 'combinational',
    unlockChapter: 2,
    pins: [
      makePin('a', 'A', 'input', 1, 0, 0.25),
      makePin('b', 'B', 'input', 1, 0, 0.5),
      makePin('sel', 'Sel', 'input', 1, 0.5, 1),
      makePin('out', 'Out', 'output', 1, 1, 0.5),
    ],
    evaluate: (inputs) => {
      const sel = inputs.get('sel')?.[0] ?? 0;
      const result = sel === 0 ? (inputs.get('a')?.[0] ?? 0) : (inputs.get('b')?.[0] ?? 0);
      return { outputs: new Map([['out', [result as Signal]]]), nextState: noState };
    },
  },

  DEMUX2: {
    type: 'DEMUX2',
    label: '1:2 Demultiplexer',
    description: 'Routes one input to one of two outputs based on the select line.',
    category: 'combinational',
    unlockChapter: 2,
    pins: [
      makePin('in', 'In', 'input', 1, 0, 0.5),
      makePin('sel', 'Sel', 'input', 1, 0.5, 1),
      makePin('y0', 'Y0', 'output', 1, 1, 0.33),
      makePin('y1', 'Y1', 'output', 1, 1, 0.67),
    ],
    evaluate: (inputs) => {
      const inp = inputs.get('in')?.[0] ?? 0;
      const sel = inputs.get('sel')?.[0] ?? 0;
      return {
        outputs: new Map([
          ['y0', [sel === 0 ? inp : 0] as Signal[]],
          ['y1', [sel === 1 ? inp : 0] as Signal[]],
        ]),
        nextState: noState,
      };
    },
  },

  HALF_ADDER: {
    type: 'HALF_ADDER',
    label: 'Half Adder',
    description: 'Adds two single bits, producing sum and carry.',
    category: 'arithmetic',
    unlockChapter: 2,
    pins: [
      makePin('a', 'A', 'input', 1, 0, 0.33),
      makePin('b', 'B', 'input', 1, 0, 0.67),
      makePin('sum', 'Sum', 'output', 1, 1, 0.33),
      makePin('carry', 'Carry', 'output', 1, 1, 0.67),
    ],
    evaluate: (inputs) => {
      const a = inputs.get('a')?.[0] ?? 0;
      const b = inputs.get('b')?.[0] ?? 0;
      return {
        outputs: new Map([
          ['sum', [(a ^ b) as Signal]],
          ['carry', [(a & b) as Signal]],
        ]),
        nextState: noState,
      };
    },
  },

  FULL_ADDER: {
    type: 'FULL_ADDER',
    label: 'Full Adder',
    description: 'Adds two bits plus carry-in, producing sum and carry-out.',
    category: 'arithmetic',
    unlockChapter: 2,
    pins: [
      makePin('a', 'A', 'input', 1, 0, 0.25),
      makePin('b', 'B', 'input', 1, 0, 0.5),
      makePin('cin', 'Cin', 'input', 1, 0, 0.75),
      makePin('sum', 'Sum', 'output', 1, 1, 0.33),
      makePin('cout', 'Cout', 'output', 1, 1, 0.67),
    ],
    evaluate: (inputs) => {
      const a = inputs.get('a')?.[0] ?? 0;
      const b = inputs.get('b')?.[0] ?? 0;
      const cin = inputs.get('cin')?.[0] ?? 0;
      const total = a + b + cin;
      return {
        outputs: new Map([
          ['sum', [(total & 1) as Signal]],
          ['cout', [(total >> 1) as Signal]],
        ]),
        nextState: noState,
      };
    },
  },

  ADDER_8BIT: {
    type: 'ADDER_8BIT',
    label: '8-bit Adder',
    description: 'Adds two 8-bit numbers.',
    category: 'arithmetic',
    unlockChapter: 4,
    pins: [
      makePin('a', 'A[7:0]', 'input', 8, 0, 0.33),
      makePin('b', 'B[7:0]', 'input', 8, 0, 0.67),
      makePin('sum', 'Sum[7:0]', 'output', 8, 1, 0.33),
      makePin('cout', 'Cout', 'output', 1, 1, 0.67),
    ],
    evaluate: (inputs) => {
      const a = sigToNum(inputs.get('a') ?? zeroBus(8));
      const b = sigToNum(inputs.get('b') ?? zeroBus(8));
      const total = a + b;
      return {
        outputs: new Map([
          ['sum', sig(total & 0xFF, 8)],
          ['cout', [(total > 255 ? 1 : 0) as Signal]],
        ]),
        nextState: noState,
      };
    },
  },

  DECODER_3TO8: {
    type: 'DECODER_3TO8',
    label: '3-to-8 Decoder',
    description: 'Activates one of 8 outputs based on 3-bit input.',
    category: 'combinational',
    unlockChapter: 3,
    pins: [
      makePin('in', 'In[2:0]', 'input', 3, 0, 0.5),
      makePin('en', 'En', 'input', 1, 0.5, 1),
      makePin('out', 'Out[7:0]', 'output', 8, 1, 0.5),
    ],
    evaluate: (inputs) => {
      const en = inputs.get('en')?.[0] ?? 1;
      const addr = sigToNum(inputs.get('in') ?? zeroBus(3));
      const result = zeroBus(8);
      if (en === 1) result[7 - addr] = 1;
      return { outputs: new Map([['out', result]]), nextState: noState };
    },
  },

  // === SEQUENTIAL ===
  SR_LATCH: {
    type: 'SR_LATCH',
    label: 'SR Latch',
    description: 'Set-Reset latch. The simplest memory element.',
    category: 'sequential',
    unlockChapter: 3,
    pins: [
      makePin('s', 'S', 'input', 1, 0, 0.33),
      makePin('r', 'R', 'input', 1, 0, 0.67),
      makePin('q', 'Q', 'output', 1, 1, 0.33),
      makePin('qn', "Q'", 'output', 1, 1, 0.67),
    ],
    evaluate: (inputs, state) => {
      const s = inputs.get('s')?.[0] ?? 0;
      const r = inputs.get('r')?.[0] ?? 0;
      let q = (state.q ?? 0) as Signal;
      if (s === 1 && r === 0) q = 1;
      else if (s === 0 && r === 1) q = 0;
      // s=1, r=1 is invalid (undefined), keep previous
      return {
        outputs: new Map([['q', [q]], ['qn', [(q === 0 ? 1 : 0) as Signal]]]),
        nextState: { q },
      };
    },
  },

  D_FLIPFLOP: {
    type: 'D_FLIPFLOP',
    label: 'D Flip-Flop',
    description: 'Captures input D on rising clock edge.',
    category: 'sequential',
    unlockChapter: 3,
    pins: [
      makePin('d', 'D', 'input', 1, 0, 0.33),
      makePin('clk', 'CLK', 'input', 1, 0, 0.67),
      makePin('q', 'Q', 'output', 1, 1, 0.33),
      makePin('qn', "Q'", 'output', 1, 1, 0.67),
    ],
    evaluate: (inputs, state) => {
      const d = inputs.get('d')?.[0] ?? 0;
      const clk = inputs.get('clk')?.[0] ?? 0;
      const prevClk = (state.prevClk ?? 0) as Signal;
      let q = (state.q ?? 0) as Signal;
      // Rising edge detection
      if (prevClk === 0 && clk === 1) {
        q = d;
      }
      return {
        outputs: new Map([['q', [q]], ['qn', [(q === 0 ? 1 : 0) as Signal]]]),
        nextState: { q, prevClk: clk },
      };
    },
  },

  REGISTER_8BIT: {
    type: 'REGISTER_8BIT',
    label: '8-bit Register',
    description: 'Stores 8 bits on clock edge when write-enable is high.',
    category: 'memory',
    unlockChapter: 4,
    pins: [
      makePin('d', 'D[7:0]', 'input', 8, 0, 0.25),
      makePin('clk', 'CLK', 'input', 1, 0, 0.5),
      makePin('we', 'WE', 'input', 1, 0, 0.75),
      makePin('q', 'Q[7:0]', 'output', 8, 1, 0.5),
    ],
    evaluate: (inputs, state) => {
      const d = inputs.get('d') ?? zeroBus(8);
      const clk = inputs.get('clk')?.[0] ?? 0;
      const we = inputs.get('we')?.[0] ?? 0;
      const prevClk = (state.prevClk ?? 0) as Signal;
      let stored = (state.stored as Signal[] | undefined) ?? zeroBus(8);
      if (prevClk === 0 && clk === 1 && we === 1) {
        stored = [...d] as Signal[];
      }
      return {
        outputs: new Map([['q', stored]]),
        nextState: { stored, prevClk: clk },
      };
    },
  },

  RAM_16x8: {
    type: 'RAM_16x8',
    label: '16x8 RAM',
    description: '16 locations of 8-bit memory with read/write access.',
    category: 'memory',
    unlockChapter: 5,
    pins: [
      makePin('addr', 'Addr[3:0]', 'input', 4, 0, 0.2),
      makePin('din', 'Din[7:0]', 'input', 8, 0, 0.4),
      makePin('we', 'WE', 'input', 1, 0, 0.6),
      makePin('clk', 'CLK', 'input', 1, 0, 0.8),
      makePin('dout', 'Dout[7:0]', 'output', 8, 1, 0.5),
    ],
    evaluate: (inputs, state) => {
      const addr = sigToNum(inputs.get('addr') ?? zeroBus(4));
      const din = inputs.get('din') ?? zeroBus(8);
      const we = inputs.get('we')?.[0] ?? 0;
      const clk = inputs.get('clk')?.[0] ?? 0;
      const prevClk = (state.prevClk ?? 0) as Signal;
      const memory = (state.memory as number[] | undefined) ?? new Array(16).fill(0);
      const mem = [...memory];

      if (prevClk === 0 && clk === 1 && we === 1) {
        mem[addr] = sigToNum(din);
      }

      return {
        outputs: new Map([['dout', sig(mem[addr] ?? 0, 8)]]),
        nextState: { memory: mem, prevClk: clk },
      };
    },
  },

  ROM_16x8: {
    type: 'ROM_16x8',
    label: '16x8 ROM',
    description: 'Read-only memory with 16 locations of 8 bits. Pre-programmed.',
    category: 'memory',
    unlockChapter: 6,
    pins: [
      makePin('addr', 'Addr[3:0]', 'input', 4, 0, 0.5),
      makePin('dout', 'Dout[7:0]', 'output', 8, 1, 0.5),
    ],
    evaluate: (inputs, state) => {
      const addr = sigToNum(inputs.get('addr') ?? zeroBus(4));
      const memory = (state.memory as number[] | undefined) ?? new Array(16).fill(0);
      return {
        outputs: new Map([['dout', sig(memory[addr] ?? 0, 8)]]),
        nextState: state,
      };
    },
  },

  COUNTER_4BIT: {
    type: 'COUNTER_4BIT',
    label: '4-bit Counter',
    description: 'Counts up on each clock cycle. Reset to 0 when RST is high.',
    category: 'sequential',
    unlockChapter: 4,
    pins: [
      makePin('clk', 'CLK', 'input', 1, 0, 0.33),
      makePin('rst', 'RST', 'input', 1, 0, 0.67),
      makePin('out', 'Out[3:0]', 'output', 4, 1, 0.5),
    ],
    evaluate: (inputs, state) => {
      const clk = inputs.get('clk')?.[0] ?? 0;
      const rst = inputs.get('rst')?.[0] ?? 0;
      const prevClk = (state.prevClk ?? 0) as Signal;
      let count = (state.count ?? 0) as number;

      if (rst === 1) count = 0;
      else if (prevClk === 0 && clk === 1) count = (count + 1) & 0xF;

      return {
        outputs: new Map([['out', sig(count, 4)]]),
        nextState: { count, prevClk: clk },
      };
    },
  },

  // === ALU ===
  ALU_8BIT: {
    type: 'ALU_8BIT',
    label: '8-bit ALU',
    description: 'Performs arithmetic and logic operations on two 8-bit inputs. Op: 000=ADD, 001=SUB, 010=AND, 011=OR, 100=XOR, 101=NOT A, 110=SHL, 111=SHR',
    category: 'arithmetic',
    unlockChapter: 5,
    pins: [
      makePin('a', 'A[7:0]', 'input', 8, 0, 0.2),
      makePin('b', 'B[7:0]', 'input', 8, 0, 0.4),
      makePin('op', 'Op[2:0]', 'input', 3, 0, 0.6),
      makePin('result', 'Result[7:0]', 'output', 8, 1, 0.3),
      makePin('zero', 'Zero', 'output', 1, 1, 0.55),
      makePin('carry', 'Carry', 'output', 1, 1, 0.7),
      makePin('negative', 'Neg', 'output', 1, 1, 0.85),
    ],
    evaluate: (inputs) => {
      const a = sigToNum(inputs.get('a') ?? zeroBus(8));
      const b = sigToNum(inputs.get('b') ?? zeroBus(8));
      const op = sigToNum(inputs.get('op') ?? zeroBus(3));
      let result = 0;
      let carry = 0;

      switch (op) {
        case 0: { const s = a + b; result = s & 0xFF; carry = s > 255 ? 1 : 0; break; }
        case 1: { const s = a - b; result = s & 0xFF; carry = s < 0 ? 1 : 0; break; }
        case 2: result = a & b; break;
        case 3: result = a | b; break;
        case 4: result = a ^ b; break;
        case 5: result = (~a) & 0xFF; break;
        case 6: { const s = (a << 1); result = s & 0xFF; carry = (s >> 8) & 1; break; }
        case 7: result = a >> 1; carry = a & 1; break;
      }

      return {
        outputs: new Map([
          ['result', sig(result, 8)],
          ['zero', [(result === 0 ? 1 : 0) as Signal]],
          ['carry', [carry as Signal]],
          ['negative', [((result >> 7) & 1) as Signal]],
        ]),
        nextState: noState,
      };
    },
  },

  // === CONTROL ===
  PROGRAM_COUNTER: {
    type: 'PROGRAM_COUNTER',
    label: 'Program Counter',
    description: 'Holds current instruction address. Increments or loads on clock.',
    category: 'control',
    unlockChapter: 6,
    pins: [
      makePin('clk', 'CLK', 'input', 1, 0, 0.15),
      makePin('rst', 'RST', 'input', 1, 0, 0.3),
      makePin('load', 'Load', 'input', 1, 0, 0.45),
      makePin('din', 'Din[7:0]', 'input', 8, 0, 0.65),
      makePin('inc', 'Inc', 'input', 1, 0, 0.85),
      makePin('addr', 'Addr[7:0]', 'output', 8, 1, 0.5),
    ],
    evaluate: (inputs, state) => {
      const clk = inputs.get('clk')?.[0] ?? 0;
      const rst = inputs.get('rst')?.[0] ?? 0;
      const load = inputs.get('load')?.[0] ?? 0;
      const din = sigToNum(inputs.get('din') ?? zeroBus(8));
      const inc = inputs.get('inc')?.[0] ?? 0;
      const prevClk = (state.prevClk ?? 0) as Signal;
      let pc = (state.pc ?? 0) as number;

      if (rst === 1) pc = 0;
      else if (prevClk === 0 && clk === 1) {
        if (load === 1) pc = din;
        else if (inc === 1) pc = (pc + 1) & 0xFF;
      }

      return {
        outputs: new Map([['addr', sig(pc, 8)]]),
        nextState: { pc, prevClk: clk },
      };
    },
  },

  CONTROL_UNIT: {
    type: 'CONTROL_UNIT',
    label: 'Control Unit',
    description: 'Decodes instruction opcode into control signals.',
    category: 'control',
    unlockChapter: 6,
    pins: [
      makePin('opcode', 'Opcode[3:0]', 'input', 4, 0, 0.2),
      makePin('flags', 'Flags[2:0]', 'input', 3, 0, 0.5),
      makePin('clk', 'CLK', 'input', 1, 0, 0.8),
      makePin('alu_op', 'ALU_Op[2:0]', 'output', 3, 1, 0.15),
      makePin('reg_we', 'Reg_WE', 'output', 1, 1, 0.3),
      makePin('mem_we', 'Mem_WE', 'output', 1, 1, 0.45),
      makePin('pc_load', 'PC_Load', 'output', 1, 1, 0.6),
      makePin('pc_inc', 'PC_Inc', 'output', 1, 1, 0.75),
      makePin('halt', 'Halt', 'output', 1, 1, 0.9),
    ],
    evaluate: (inputs) => {
      const opcode = sigToNum(inputs.get('opcode') ?? zeroBus(4));
      const flags = inputs.get('flags') ?? zeroBus(3);
      const zeroFlag = flags[0] ?? 0;
      // Instruction decode:
      // 0000=NOP, 0001=LOAD, 0010=STORE, 0011=ADD, 0100=SUB,
      // 0101=AND, 0110=OR, 0111=XOR, 1000=NOT,
      // 1001=JMP, 1010=JZ, 1011=JNZ, 1100=SHL, 1101=SHR,
      // 1110=MOV, 1111=HALT
      let alu_op = 0, reg_we = 0, mem_we = 0, pc_load = 0, pc_inc = 1, halt = 0;

      switch (opcode) {
        case 0: break; // NOP
        case 1: reg_we = 1; break; // LOAD
        case 2: mem_we = 1; break; // STORE
        case 3: alu_op = 0; reg_we = 1; break; // ADD
        case 4: alu_op = 1; reg_we = 1; break; // SUB
        case 5: alu_op = 2; reg_we = 1; break; // AND
        case 6: alu_op = 3; reg_we = 1; break; // OR
        case 7: alu_op = 4; reg_we = 1; break; // XOR
        case 8: alu_op = 5; reg_we = 1; break; // NOT
        case 9: pc_load = 1; pc_inc = 0; break; // JMP
        case 10: if (zeroFlag === 1) { pc_load = 1; pc_inc = 0; } break; // JZ
        case 11: if (zeroFlag === 0) { pc_load = 1; pc_inc = 0; } break; // JNZ
        case 12: alu_op = 6; reg_we = 1; break; // SHL
        case 13: alu_op = 7; reg_we = 1; break; // SHR
        case 14: reg_we = 1; break; // MOV
        case 15: halt = 1; pc_inc = 0; break; // HALT
      }

      return {
        outputs: new Map([
          ['alu_op', sig(alu_op, 3)],
          ['reg_we', [reg_we as Signal]],
          ['mem_we', [mem_we as Signal]],
          ['pc_load', [pc_load as Signal]],
          ['pc_inc', [pc_inc as Signal]],
          ['halt', [halt as Signal]],
        ]),
        nextState: noState,
      };
    },
  },
};

// ---------------------------------------------------------------------------
// SIMULATION ENGINE
// ---------------------------------------------------------------------------

export function createCircuit(name: string): Circuit {
  return {
    id: `circuit_${Date.now()}`,
    name,
    components: new Map(),
    wires: new Map(),
    tick: 0,
  };
}

export function addComponent(circuit: Circuit, type: GateType, x: number, y: number, label?: string): PlacedComponent {
  const id = `comp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const comp: PlacedComponent = { id, type, x, y, state: {}, label };
  circuit.components.set(id, comp);
  return comp;
}

export function removeComponent(circuit: Circuit, componentId: string): void {
  circuit.components.delete(componentId);
  // Remove all wires connected to this component
  const wiresToRemove: string[] = [];
  circuit.wires.forEach((wire, id) => {
    if (wire.fromComponent === componentId || wire.toComponent === componentId) {
      wiresToRemove.push(id);
    }
  });
  wiresToRemove.forEach(id => circuit.wires.delete(id));
}

export function addWire(
  circuit: Circuit,
  fromComp: string, fromPin: string,
  toComp: string, toPin: string
): Wire | null {
  // Validate the connection
  const from = circuit.components.get(fromComp);
  const to = circuit.components.get(toComp);
  if (!from || !to) return null;

  const fromDef = COMPONENT_DEFS[from.type];
  const toDef = COMPONENT_DEFS[to.type];
  if (!fromDef || !toDef) return null;

  const fromPinDef = fromDef.pins.find(p => p.id === fromPin);
  const toPinDef = toDef.pins.find(p => p.id === toPin);
  if (!fromPinDef || !toPinDef) return null;
  if (fromPinDef.direction !== 'output' || toPinDef.direction !== 'input') return null;

  // Check for duplicate wires to the same input
  for (const wire of circuit.wires.values()) {
    if (wire.toComponent === toComp && wire.toPin === toPin) return null;
  }

  const id = `wire_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const bits = Math.min(fromPinDef.bits, toPinDef.bits);
  const wire: Wire = {
    id,
    fromComponent: fromComp,
    fromPin,
    toComponent: toComp,
    toPin,
    signal: zeroBus(bits),
    active: false,
  };
  circuit.wires.set(id, wire);
  return wire;
}

export function removeWire(circuit: Circuit, wireId: string): void {
  circuit.wires.delete(wireId);
}

// Topological sort for evaluation order
function getEvaluationOrder(circuit: Circuit): string[] {
  const inDegree = new Map<string, number>();
  const adjList = new Map<string, string[]>();

  circuit.components.forEach((_, id) => {
    inDegree.set(id, 0);
    adjList.set(id, []);
  });

  circuit.wires.forEach(wire => {
    const prev = inDegree.get(wire.toComponent) ?? 0;
    inDegree.set(wire.toComponent, prev + 1);
    adjList.get(wire.fromComponent)?.push(wire.toComponent);
  });

  const queue: string[] = [];
  inDegree.forEach((deg, id) => {
    if (deg === 0) queue.push(id);
  });

  const order: string[] = [];
  while (queue.length > 0) {
    const current = queue.shift()!;
    order.push(current);
    for (const neighbor of adjList.get(current) ?? []) {
      const newDeg = (inDegree.get(neighbor) ?? 1) - 1;
      inDegree.set(neighbor, newDeg);
      if (newDeg === 0) queue.push(neighbor);
    }
  }

  // Add any remaining (circular) components
  circuit.components.forEach((_, id) => {
    if (!order.includes(id)) order.push(id);
  });

  return order;
}

export interface SimulationResult {
  circuit: Circuit;
  wireSignals: Map<string, Signal[]>;
  componentOutputs: Map<string, Map<string, Signal[]>>;
  hasError: boolean;
  errorMessage?: string;
}

export function simulateTick(circuit: Circuit): SimulationResult {
  const order = getEvaluationOrder(circuit);
  const componentOutputs = new Map<string, Map<string, Signal[]>>();
  const wireSignals = new Map<string, Signal[]>();

  for (const compId of order) {
    const comp = circuit.components.get(compId);
    if (!comp) continue;

    const def = COMPONENT_DEFS[comp.type];
    if (!def) continue;

    // Gather inputs from wires
    const inputs = new Map<string, Signal[]>();
    for (const wire of circuit.wires.values()) {
      if (wire.toComponent === compId) {
        const fromOutputs = componentOutputs.get(wire.fromComponent);
        if (fromOutputs) {
          const signal = fromOutputs.get(wire.fromPin) ?? zeroBus(1);
          inputs.set(wire.toPin, signal);
          wireSignals.set(wire.id, signal);
          wire.signal = signal;
          wire.active = signal.some(s => s === 1);
        }
      }
    }

    // Evaluate component
    const result = def.evaluate(inputs, comp.state);
    comp.state = result.nextState;
    componentOutputs.set(compId, result.outputs);
  }

  circuit.tick++;

  return { circuit, wireSignals, componentOutputs, hasError: false };
}

// Run multiple ticks
export function simulateMultiple(circuit: Circuit, ticks: number): SimulationResult {
  let result: SimulationResult = { circuit, wireSignals: new Map(), componentOutputs: new Map(), hasError: false };
  for (let i = 0; i < ticks; i++) {
    result = simulateTick(circuit);
  }
  return result;
}

// ---------------------------------------------------------------------------
// TEST BENCH
// ---------------------------------------------------------------------------

export interface TestCase {
  inputs: Record<string, number>; // component label -> value
  expectedOutputs: Record<string, number>; // component label -> expected value
  description?: string;
}

export interface TestResult {
  testCase: TestCase;
  passed: boolean;
  actualOutputs: Record<string, number>;
  errorDetails?: string;
}

export function runTestBench(circuit: Circuit, testCases: TestCase[], ticksPerTest: number = 1): TestResult[] {
  const results: TestResult[] = [];

  for (const test of testCases) {
    // Reset component states
    circuit.components.forEach(comp => {
      if (comp.type !== 'ROM_16x8') comp.state = {};
    });
    circuit.tick = 0;

    // Set inputs
    for (const [label, value] of Object.entries(test.inputs)) {
      const comp = findComponentByLabel(circuit, label);
      if (comp) {
        comp.state = { value: value as Signal };
      }
    }

    // Run simulation
    simulateMultiple(circuit, ticksPerTest);

    // Check outputs
    const actualOutputs: Record<string, number> = {};
    let passed = true;
    let errorDetails = '';

    for (const [label, expected] of Object.entries(test.expectedOutputs)) {
      const comp = findComponentByLabel(circuit, label);
      if (comp) {
        const actual = (comp.state.value ?? 0) as number;
        actualOutputs[label] = actual;
        if (actual !== expected) {
          passed = false;
          errorDetails += `${label}: expected ${expected}, got ${actual}. `;
        }
      }
    }

    results.push({ testCase: test, passed, actualOutputs, errorDetails: errorDetails || undefined });
  }

  return results;
}

function findComponentByLabel(circuit: Circuit, label: string): PlacedComponent | undefined {
  for (const comp of circuit.components.values()) {
    if (comp.label === label) return comp;
  }
  return undefined;
}

// ---------------------------------------------------------------------------
// CPU SIMULATOR (for the software integration levels)
// ---------------------------------------------------------------------------

export interface CPUState {
  registers: number[]; // R0-R3
  pc: number;
  memory: number[]; // 256 bytes
  flags: { zero: boolean; carry: boolean; negative: boolean };
  halted: boolean;
  output: number[]; // output buffer
  cycles: number;
}

export interface Instruction {
  opcode: number;
  operand1: number;
  operand2: number;
  label?: string;
}

// Opcodes for ChipBuilder ISA
export const OPCODES = {
  NOP: 0,
  LOAD: 1,   // LOAD Rd, [addr] - load from memory
  STORE: 2,  // STORE Rs, [addr] - store to memory
  ADD: 3,    // ADD Rd, Rs - Rd = Rd + Rs
  SUB: 4,    // SUB Rd, Rs - Rd = Rd - Rs
  AND: 5,    // AND Rd, Rs
  OR: 6,     // OR Rd, Rs
  XOR: 7,    // XOR Rd, Rs
  NOT: 8,    // NOT Rd
  JMP: 9,    // JMP addr
  JZ: 10,    // JZ addr - jump if zero
  JNZ: 11,   // JNZ addr - jump if not zero
  SHL: 12,   // SHL Rd
  SHR: 13,   // SHR Rd
  MOV: 14,   // MOV Rd, imm - load immediate
  HALT: 15,  // HALT
} as const;

export const OPCODE_NAMES: Record<number, string> = Object.fromEntries(
  Object.entries(OPCODES).map(([name, code]) => [code, name])
);

export function createCPU(): CPUState {
  return {
    registers: [0, 0, 0, 0],
    pc: 0,
    memory: new Array(256).fill(0),
    flags: { zero: false, carry: false, negative: false },
    halted: false,
    output: [],
    cycles: 0,
  };
}

export function loadProgram(cpu: CPUState, program: number[]): void {
  for (let i = 0; i < program.length && i < 256; i++) {
    cpu.memory[i] = program[i];
  }
}

export function cpuStep(cpu: CPUState): CPUState {
  if (cpu.halted || cpu.pc >= 256) return cpu;

  const next = { ...cpu, registers: [...cpu.registers], memory: [...cpu.memory], flags: { ...cpu.flags }, output: [...cpu.output] };
  const instr = next.memory[next.pc];
  const opcode = (instr >> 4) & 0xF;
  const operand = instr & 0xF;
  const rd = (operand >> 2) & 0x3;
  const rs = operand & 0x3;

  next.pc++;
  next.cycles++;

  switch (opcode) {
    case OPCODES.NOP:
      break;
    case OPCODES.LOAD: {
      const addr = next.memory[next.pc++];
      next.registers[rd] = next.memory[addr] ?? 0;
      break;
    }
    case OPCODES.STORE: {
      const addr = next.memory[next.pc++];
      next.memory[addr] = next.registers[rd];
      break;
    }
    case OPCODES.ADD: {
      const sum = next.registers[rd] + next.registers[rs];
      next.registers[rd] = sum & 0xFF;
      next.flags.carry = sum > 255;
      next.flags.zero = (sum & 0xFF) === 0;
      next.flags.negative = ((sum & 0xFF) >> 7) === 1;
      break;
    }
    case OPCODES.SUB: {
      const diff = next.registers[rd] - next.registers[rs];
      next.registers[rd] = diff & 0xFF;
      next.flags.carry = diff < 0;
      next.flags.zero = (diff & 0xFF) === 0;
      next.flags.negative = ((diff & 0xFF) >> 7) === 1;
      break;
    }
    case OPCODES.AND:
      next.registers[rd] = next.registers[rd] & next.registers[rs];
      next.flags.zero = next.registers[rd] === 0;
      next.flags.negative = (next.registers[rd] >> 7) === 1;
      break;
    case OPCODES.OR:
      next.registers[rd] = next.registers[rd] | next.registers[rs];
      next.flags.zero = next.registers[rd] === 0;
      next.flags.negative = (next.registers[rd] >> 7) === 1;
      break;
    case OPCODES.XOR:
      next.registers[rd] = next.registers[rd] ^ next.registers[rs];
      next.flags.zero = next.registers[rd] === 0;
      next.flags.negative = (next.registers[rd] >> 7) === 1;
      break;
    case OPCODES.NOT:
      next.registers[rd] = (~next.registers[rd]) & 0xFF;
      next.flags.zero = next.registers[rd] === 0;
      next.flags.negative = (next.registers[rd] >> 7) === 1;
      break;
    case OPCODES.JMP: {
      const addr = next.memory[next.pc];
      next.pc = addr;
      break;
    }
    case OPCODES.JZ: {
      const addr = next.memory[next.pc++];
      if (next.flags.zero) next.pc = addr;
      break;
    }
    case OPCODES.JNZ: {
      const addr = next.memory[next.pc++];
      if (!next.flags.zero) next.pc = addr;
      break;
    }
    case OPCODES.SHL:
      next.flags.carry = (next.registers[rd] >> 7) === 1;
      next.registers[rd] = (next.registers[rd] << 1) & 0xFF;
      next.flags.zero = next.registers[rd] === 0;
      break;
    case OPCODES.SHR:
      next.flags.carry = (next.registers[rd] & 1) === 1;
      next.registers[rd] = next.registers[rd] >> 1;
      next.flags.zero = next.registers[rd] === 0;
      break;
    case OPCODES.MOV: {
      const imm = next.memory[next.pc++];
      next.registers[rd] = imm;
      break;
    }
    case OPCODES.HALT:
      next.halted = true;
      break;
  }

  return next;
}

export function cpuRun(cpu: CPUState, maxCycles: number = 1000): CPUState {
  let state = cpu;
  let safety = 0;
  while (!state.halted && safety < maxCycles) {
    state = cpuStep(state);
    safety++;
  }
  return state;
}

// ---------------------------------------------------------------------------
// ASSEMBLER
// ---------------------------------------------------------------------------

export interface AssemblyResult {
  program: number[];
  errors: string[];
  labels: Map<string, number>;
  lineMap: Map<number, number>; // address -> source line
}

export function assemble(source: string): AssemblyResult {
  const lines = source.split('\n');
  const program: number[] = [];
  const errors: string[] = [];
  const labels = new Map<string, number>();
  const lineMap = new Map<number, number>();

  // First pass: collect labels
  let addr = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith(';') || line.startsWith('//')) continue;

    const labelMatch = line.match(/^(\w+):/);
    if (labelMatch) {
      labels.set(labelMatch[1].toUpperCase(), addr);
      const rest = line.slice(labelMatch[0].length).trim();
      if (!rest || rest.startsWith(';')) continue;
    }

    // Count instruction bytes
    const instrLine = labelMatch ? line.slice(labelMatch[0].length).trim() : line;
    const parts = instrLine.split(/[,\s]+/).filter(Boolean);
    if (parts.length === 0) continue;

    const mnemonic = parts[0].toUpperCase();
    if (['LOAD', 'STORE', 'JMP', 'JZ', 'JNZ', 'MOV'].includes(mnemonic)) {
      addr += 2; // instruction + operand byte
    } else {
      addr += 1;
    }
  }

  // Second pass: generate machine code
  addr = 0;
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trim();
    if (!line || line.startsWith(';') || line.startsWith('//')) continue;

    // Strip label
    const labelMatch = line.match(/^(\w+):/);
    if (labelMatch) {
      line = line.slice(labelMatch[0].length).trim();
      if (!line || line.startsWith(';')) continue;
    }

    // Strip inline comments
    const commentIdx = line.indexOf(';');
    if (commentIdx >= 0) line = line.slice(0, commentIdx).trim();
    const commentIdx2 = line.indexOf('//');
    if (commentIdx2 >= 0) line = line.slice(0, commentIdx2).trim();

    if (!line) continue;

    const parts = line.split(/[,\s]+/).filter(Boolean);
    const mnemonic = parts[0].toUpperCase();

    const opcodeEntry = Object.entries(OPCODES).find(([name]) => name === mnemonic);
    if (!opcodeEntry) {
      errors.push(`Line ${i + 1}: Unknown instruction '${mnemonic}'`);
      continue;
    }
    const opcode = opcodeEntry[1];

    lineMap.set(addr, i);

    const parseReg = (s: string): number => {
      const m = s.toUpperCase().match(/^R(\d)$/);
      if (m) return parseInt(m[1]);
      errors.push(`Line ${i + 1}: Invalid register '${s}'`);
      return 0;
    };

    const parseAddr = (s: string): number => {
      const upper = s.toUpperCase();
      if (labels.has(upper)) return labels.get(upper)!;
      const stripped = s.replace(/[\[\]]/g, '');
      const val = parseInt(stripped);
      if (isNaN(val)) {
        errors.push(`Line ${i + 1}: Invalid address '${s}'`);
        return 0;
      }
      return val & 0xFF;
    };

    switch (mnemonic) {
      case 'NOP':
      case 'HALT':
        program.push((opcode << 4));
        addr++;
        break;
      case 'LOAD':
      case 'STORE': {
        const rd = parts[1] ? parseReg(parts[1]) : 0;
        const address = parts[2] ? parseAddr(parts[2]) : 0;
        program.push((opcode << 4) | (rd << 2));
        program.push(address);
        addr += 2;
        break;
      }
      case 'ADD':
      case 'SUB':
      case 'AND':
      case 'OR':
      case 'XOR': {
        const rd = parts[1] ? parseReg(parts[1]) : 0;
        const rs = parts[2] ? parseReg(parts[2]) : 0;
        program.push((opcode << 4) | (rd << 2) | rs);
        addr++;
        break;
      }
      case 'NOT':
      case 'SHL':
      case 'SHR': {
        const rd = parts[1] ? parseReg(parts[1]) : 0;
        program.push((opcode << 4) | (rd << 2));
        addr++;
        break;
      }
      case 'JMP':
      case 'JZ':
      case 'JNZ': {
        const address = parts[1] ? parseAddr(parts[1]) : 0;
        program.push((opcode << 4));
        program.push(address);
        addr += 2;
        break;
      }
      case 'MOV': {
        const rd = parts[1] ? parseReg(parts[1]) : 0;
        const imm = parts[2] ? parseInt(parts[2]) & 0xFF : 0;
        program.push((opcode << 4) | (rd << 2));
        program.push(imm);
        addr += 2;
        break;
      }
      default:
        errors.push(`Line ${i + 1}: Unhandled instruction '${mnemonic}'`);
    }
  }

  return { program, errors, labels, lineMap };
}

// ---------------------------------------------------------------------------
// DISASSEMBLER
// ---------------------------------------------------------------------------

export function disassemble(program: number[]): string[] {
  const lines: string[] = [];
  let pc = 0;

  while (pc < program.length) {
    const instr = program[pc];
    const opcode = (instr >> 4) & 0xF;
    const operand = instr & 0xF;
    const rd = (operand >> 2) & 0x3;
    const rs = operand & 0x3;

    const name = OPCODE_NAMES[opcode] ?? '???';

    switch (opcode) {
      case OPCODES.NOP:
      case OPCODES.HALT:
        lines.push(`${pc.toString().padStart(3, '0')}: ${name}`);
        pc++;
        break;
      case OPCODES.LOAD:
      case OPCODES.STORE: {
        const addr = program[pc + 1] ?? 0;
        lines.push(`${pc.toString().padStart(3, '0')}: ${name} R${rd}, [${addr}]`);
        pc += 2;
        break;
      }
      case OPCODES.ADD:
      case OPCODES.SUB:
      case OPCODES.AND:
      case OPCODES.OR:
      case OPCODES.XOR:
        lines.push(`${pc.toString().padStart(3, '0')}: ${name} R${rd}, R${rs}`);
        pc++;
        break;
      case OPCODES.NOT:
      case OPCODES.SHL:
      case OPCODES.SHR:
        lines.push(`${pc.toString().padStart(3, '0')}: ${name} R${rd}`);
        pc++;
        break;
      case OPCODES.JMP:
      case OPCODES.JZ:
      case OPCODES.JNZ: {
        const addr = program[pc + 1] ?? 0;
        lines.push(`${pc.toString().padStart(3, '0')}: ${name} ${addr}`);
        pc += 2;
        break;
      }
      case OPCODES.MOV: {
        const imm = program[pc + 1] ?? 0;
        lines.push(`${pc.toString().padStart(3, '0')}: ${name} R${rd}, ${imm}`);
        pc += 2;
        break;
      }
      default:
        lines.push(`${pc.toString().padStart(3, '0')}: ??? (0x${instr.toString(16)})`);
        pc++;
    }
  }

  return lines;
}
