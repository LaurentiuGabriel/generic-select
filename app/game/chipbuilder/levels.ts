// =============================================================================
// CHIP BUILDER - LEVEL DEFINITIONS
// =============================================================================
// 8 Chapters, 32 levels, covering the full progression from logic gates to CPU.
// Each level has puzzle objectives, available components, test cases,
// narrative context, and optional challenges.
// =============================================================================

import { GateType, TestCase } from './engine';

export type LevelType = 'puzzle' | 'sandbox' | 'programming' | 'challenge';
export type ChapterTheme = 'gates' | 'combinational' | 'sequential' | 'memory' | 'alu' | 'cpu_hw' | 'software' | 'mastery';

export interface LevelHint {
  step: number;
  text: string;
}

export interface LevelChallenge {
  id: string;
  name: string;
  description: string;
  metric: 'gates' | 'wires' | 'ticks' | 'area';
  target: number;
  reward: number; // XP
}

export interface Level {
  id: string;
  chapter: number;
  index: number; // within chapter
  title: string;
  subtitle: string;
  type: LevelType;
  description: string;
  briefing: string; // narrative text
  objective: string;
  availableComponents: GateType[];
  maxComponents?: number;
  testCases: TestCase[];
  hints: LevelHint[];
  challenges: LevelChallenge[];
  xpReward: number;
  unlockRequirement?: string; // level id
  conceptTaught: string;
  tutorialSteps?: string[];
  preBuiltCircuit?: {
    components: Array<{ type: GateType; x: number; y: number; label?: string; state?: Record<string, unknown> }>;
    wires: Array<{ from: string; fromPin: string; to: string; toPin: string }>;
  };
  programTemplate?: string; // for programming levels
  expectedProgram?: number[]; // for programming levels
}

export interface Chapter {
  id: number;
  title: string;
  theme: ChapterTheme;
  description: string;
  narrativeIntro: string;
  icon: string;
  color: string;
  levels: Level[];
}

// =============================================================================
// CHAPTER 1: LOGIC GATES - "The Spark of Logic"
// =============================================================================

const chapter1Levels: Level[] = [
  {
    id: 'ch1_01',
    chapter: 0,
    index: 0,
    title: 'Your First Gate',
    subtitle: 'The AND Gate',
    type: 'puzzle',
    description: 'Connect two inputs to an AND gate and verify its truth table.',
    briefing: `Welcome to ChipCorp, junior engineer! Today is your first day in the Logic Design Lab.
    
Every computer starts with the simplest building block: the logic gate. A logic gate takes electrical signals (0 or 1) and produces an output based on a simple rule.

The AND gate outputs 1 only when BOTH inputs are 1. Think of it like two switches in series - both must be ON for the light to turn on.

Wire up your first AND gate and prove it works!`,
    objective: 'Build an AND gate circuit that passes all truth table tests.',
    availableComponents: ['INPUT', 'OUTPUT', 'AND'],
    testCases: [
      { inputs: { 'A': 0, 'B': 0 }, expectedOutputs: { 'Out': 0 }, description: '0 AND 0 = 0' },
      { inputs: { 'A': 0, 'B': 1 }, expectedOutputs: { 'Out': 0 }, description: '0 AND 1 = 0' },
      { inputs: { 'A': 1, 'B': 0 }, expectedOutputs: { 'Out': 0 }, description: '1 AND 0 = 0' },
      { inputs: { 'A': 1, 'B': 1 }, expectedOutputs: { 'Out': 1 }, description: '1 AND 1 = 1' },
    ],
    hints: [
      { step: 1, text: 'Drag two INPUT components onto the canvas. Label them A and B.' },
      { step: 2, text: 'Drag an AND gate onto the canvas.' },
      { step: 3, text: 'Drag an OUTPUT component and label it Out.' },
      { step: 4, text: 'Connect Input A to the AND gate\'s A pin, Input B to the B pin.' },
      { step: 5, text: 'Connect the AND gate\'s output to the OUTPUT component.' },
    ],
    challenges: [
      { id: 'ch1_01_speed', name: 'Speed Builder', description: 'Complete in under 30 seconds', metric: 'ticks', target: 30, reward: 50 },
    ],
    xpReward: 100,
    conceptTaught: 'AND gate: outputs 1 only when all inputs are 1',
    tutorialSteps: [
      'Welcome! This is the Circuit Canvas. You build circuits by placing components and connecting them with wires.',
      'On the left, you\'ll see the Component Palette. Drag components from here onto the canvas.',
      'Start by dragging two INPUT switches onto the canvas.',
      'Now drag an AND gate from the Logic Gates section.',
      'Add an OUTPUT LED to see the result.',
      'Click an output pin (right side of a component) then click an input pin (left side) to create a wire.',
      'Once wired up, click RUN TESTS to verify your circuit!',
    ],
  },
  {
    id: 'ch1_02',
    chapter: 0,
    index: 1,
    title: 'The OR Gate',
    subtitle: 'At Least One',
    type: 'puzzle',
    description: 'Build a circuit using the OR gate.',
    briefing: `Great work on the AND gate! Now let's learn its cousin: the OR gate.

The OR gate outputs 1 when AT LEAST ONE input is 1. Think of two switches in parallel - either one can turn on the light.

This is fundamental to how computers make decisions: "Do this if condition A OR condition B is true."`,
    objective: 'Build an OR gate circuit that passes all truth table tests.',
    availableComponents: ['INPUT', 'OUTPUT', 'OR'],
    testCases: [
      { inputs: { 'A': 0, 'B': 0 }, expectedOutputs: { 'Out': 0 }, description: '0 OR 0 = 0' },
      { inputs: { 'A': 0, 'B': 1 }, expectedOutputs: { 'Out': 1 }, description: '0 OR 1 = 1' },
      { inputs: { 'A': 1, 'B': 0 }, expectedOutputs: { 'Out': 1 }, description: '1 OR 0 = 1' },
      { inputs: { 'A': 1, 'B': 1 }, expectedOutputs: { 'Out': 1 }, description: '1 OR 1 = 1' },
    ],
    hints: [
      { step: 1, text: 'Same setup as before: two INPUTs, one OR gate, one OUTPUT.' },
      { step: 2, text: 'Connect A and B to the OR gate inputs, output to the LED.' },
    ],
    challenges: [],
    xpReward: 100,
    conceptTaught: 'OR gate: outputs 1 when any input is 1',
  },
  {
    id: 'ch1_03',
    chapter: 0,
    index: 2,
    title: 'The Inverter',
    subtitle: 'NOT Gate',
    type: 'puzzle',
    description: 'Build a NOT gate circuit that flips the input.',
    briefing: `The NOT gate (also called an inverter) is the simplest gate: it flips the signal.

Input 0 becomes 1. Input 1 becomes 0.

In electronics, this is like a relay that's normally on - when you energize it, it turns off. Simple but incredibly powerful when combined with other gates.`,
    objective: 'Build a NOT gate circuit.',
    availableComponents: ['INPUT', 'OUTPUT', 'NOT'],
    testCases: [
      { inputs: { 'A': 0 }, expectedOutputs: { 'Out': 1 }, description: 'NOT 0 = 1' },
      { inputs: { 'A': 1 }, expectedOutputs: { 'Out': 0 }, description: 'NOT 1 = 0' },
    ],
    hints: [
      { step: 1, text: 'Connect one INPUT through a NOT gate to one OUTPUT.' },
    ],
    challenges: [],
    xpReward: 100,
    conceptTaught: 'NOT gate: inverts the input signal',
  },
  {
    id: 'ch1_04',
    chapter: 0,
    index: 3,
    title: 'NAND: The Universal Gate',
    subtitle: 'Build Anything',
    type: 'puzzle',
    description: 'Use only NAND gates to build an AND gate.',
    briefing: `Here's a mind-blowing fact: the NAND gate is "universal" - you can build ANY other gate using only NANDs!

A NAND gate is simply an AND followed by a NOT. It outputs 0 only when both inputs are 1.

Your challenge: build an AND gate using ONLY NAND gates. This is how real chip designers think - everything is built from a single type of transistor arrangement.`,
    objective: 'Build an AND gate using only NAND gates.',
    availableComponents: ['INPUT', 'OUTPUT', 'NAND'],
    testCases: [
      { inputs: { 'A': 0, 'B': 0 }, expectedOutputs: { 'Out': 0 } },
      { inputs: { 'A': 0, 'B': 1 }, expectedOutputs: { 'Out': 0 } },
      { inputs: { 'A': 1, 'B': 0 }, expectedOutputs: { 'Out': 0 } },
      { inputs: { 'A': 1, 'B': 1 }, expectedOutputs: { 'Out': 1 } },
    ],
    hints: [
      { step: 1, text: 'NAND gives you NOT-AND. To get AND, you need to invert the NAND output.' },
      { step: 2, text: 'Use a second NAND gate with both inputs connected to the same signal to act as a NOT gate.' },
    ],
    challenges: [
      { id: 'ch1_04_min', name: 'Minimalist', description: 'Use exactly 2 NAND gates', metric: 'gates', target: 2, reward: 100 },
    ],
    xpReward: 150,
    conceptTaught: 'NAND is universal: any logic function can be built from NAND gates alone',
  },
];

// =============================================================================
// CHAPTER 2: COMBINATIONAL CIRCUITS - "The Art of Combination"
// =============================================================================

const chapter2Levels: Level[] = [
  {
    id: 'ch2_01',
    chapter: 1,
    index: 0,
    title: 'The Half Adder',
    subtitle: 'Binary Addition',
    type: 'puzzle',
    description: 'Build a half adder from basic gates.',
    briefing: `Congratulations on your promotion to the Arithmetic Division!

Computers need to do math, and it all starts with addition. A half adder adds two single-bit numbers and produces a Sum and a Carry.

Think about adding in decimal: 7 + 5 = 12. The "2" is the sum digit, and the "1" is the carry. Binary works the same way: 1 + 1 = 10 (sum=0, carry=1).

The sum is actually an XOR operation, and the carry is AND. Build it!`,
    objective: 'Build a half adder using XOR and AND gates.',
    availableComponents: ['INPUT', 'OUTPUT', 'AND', 'OR', 'NOT', 'XOR'],
    testCases: [
      { inputs: { 'A': 0, 'B': 0 }, expectedOutputs: { 'Sum': 0, 'Carry': 0 }, description: '0+0=00' },
      { inputs: { 'A': 0, 'B': 1 }, expectedOutputs: { 'Sum': 1, 'Carry': 0 }, description: '0+1=01' },
      { inputs: { 'A': 1, 'B': 0 }, expectedOutputs: { 'Sum': 1, 'Carry': 0 }, description: '1+0=01' },
      { inputs: { 'A': 1, 'B': 1 }, expectedOutputs: { 'Sum': 0, 'Carry': 1 }, description: '1+1=10' },
    ],
    hints: [
      { step: 1, text: 'The Sum output is A XOR B.' },
      { step: 2, text: 'The Carry output is A AND B.' },
      { step: 3, text: 'Connect both inputs to both gates, then wire the outputs to Sum and Carry LEDs.' },
    ],
    challenges: [
      { id: 'ch2_01_nand', name: 'NAND Only', description: 'Build using only NAND gates', metric: 'gates', target: 5, reward: 200 },
    ],
    xpReward: 200,
    conceptTaught: 'Half adder: XOR for sum, AND for carry. The foundation of all computer arithmetic.',
  },
  {
    id: 'ch2_02',
    chapter: 1,
    index: 1,
    title: 'The Full Adder',
    subtitle: 'Carry Chain',
    type: 'puzzle',
    description: 'Build a full adder that handles carry-in.',
    briefing: `A half adder can't handle carry from a previous addition. A full adder adds THREE bits: A, B, and Carry-In.

When you add multi-digit numbers, each column needs to account for the carry from the column to its right. The full adder does exactly this.

Build one using two half adders and an OR gate!`,
    objective: 'Build a full adder using half adders or basic gates.',
    availableComponents: ['INPUT', 'OUTPUT', 'AND', 'OR', 'XOR', 'HALF_ADDER'],
    testCases: [
      { inputs: { 'A': 0, 'B': 0, 'Cin': 0 }, expectedOutputs: { 'Sum': 0, 'Cout': 0 } },
      { inputs: { 'A': 1, 'B': 1, 'Cin': 0 }, expectedOutputs: { 'Sum': 0, 'Cout': 1 } },
      { inputs: { 'A': 1, 'B': 0, 'Cin': 1 }, expectedOutputs: { 'Sum': 0, 'Cout': 1 } },
      { inputs: { 'A': 1, 'B': 1, 'Cin': 1 }, expectedOutputs: { 'Sum': 1, 'Cout': 1 } },
    ],
    hints: [
      { step: 1, text: 'Use two half adders. First adds A+B, second adds that sum + Cin.' },
      { step: 2, text: 'OR the carry outputs of both half adders for the final Cout.' },
    ],
    challenges: [],
    xpReward: 250,
    conceptTaught: 'Full adder: enables multi-bit addition by chaining carry signals.',
  },
  {
    id: 'ch2_03',
    chapter: 1,
    index: 2,
    title: 'The Multiplexer',
    subtitle: 'Data Selector',
    type: 'puzzle',
    description: 'Build a 2:1 multiplexer from basic gates.',
    briefing: `A multiplexer (MUX) selects one of its inputs based on a selector signal. Think of it as a railway switch: the selector determines which track connects to the output.

For a 2:1 MUX: when Sel=0, output = A. When Sel=1, output = B.

The formula: Out = (A AND NOT Sel) OR (B AND Sel)

Multiplexers are everywhere in CPUs - they route data between different parts of the processor.`,
    objective: 'Build a 2:1 multiplexer from basic gates.',
    availableComponents: ['INPUT', 'OUTPUT', 'AND', 'OR', 'NOT'],
    testCases: [
      { inputs: { 'A': 0, 'B': 1, 'Sel': 0 }, expectedOutputs: { 'Out': 0 }, description: 'Sel=0 selects A (0)' },
      { inputs: { 'A': 0, 'B': 1, 'Sel': 1 }, expectedOutputs: { 'Out': 1 }, description: 'Sel=1 selects B (1)' },
      { inputs: { 'A': 1, 'B': 0, 'Sel': 0 }, expectedOutputs: { 'Out': 1 }, description: 'Sel=0 selects A (1)' },
      { inputs: { 'A': 1, 'B': 0, 'Sel': 1 }, expectedOutputs: { 'Out': 0 }, description: 'Sel=1 selects B (0)' },
    ],
    hints: [
      { step: 1, text: 'Use NOT on Sel, then AND it with A.' },
      { step: 2, text: 'AND Sel directly with B.' },
      { step: 3, text: 'OR both AND results together for the output.' },
    ],
    challenges: [
      { id: 'ch2_03_min', name: 'Gate Count', description: 'Use 4 or fewer gates', metric: 'gates', target: 4, reward: 150 },
    ],
    xpReward: 200,
    conceptTaught: 'Multiplexer: selects data paths. Critical for routing signals in a CPU.',
  },
  {
    id: 'ch2_04',
    chapter: 1,
    index: 3,
    title: 'The Decoder',
    subtitle: 'Address Lines',
    type: 'puzzle',
    description: 'Build a 2-to-4 decoder.',
    briefing: `A decoder converts a binary number into individual activation lines. A 2-to-4 decoder takes a 2-bit input and activates exactly one of four outputs.

Input 00 activates output 0. Input 01 activates output 1. And so on.

This is how CPUs select which register, memory location, or device to talk to. The address on the bus gets decoded into "hey, you specifically, wake up!"`,
    objective: 'Build a 2-to-4 decoder.',
    availableComponents: ['INPUT', 'OUTPUT', 'AND', 'NOT'],
    testCases: [
      { inputs: { 'A': 0, 'B': 0 }, expectedOutputs: { 'Y0': 1, 'Y1': 0, 'Y2': 0, 'Y3': 0 } },
      { inputs: { 'A': 0, 'B': 1 }, expectedOutputs: { 'Y0': 0, 'Y1': 1, 'Y2': 0, 'Y3': 0 } },
      { inputs: { 'A': 1, 'B': 0 }, expectedOutputs: { 'Y0': 0, 'Y1': 0, 'Y2': 1, 'Y3': 0 } },
      { inputs: { 'A': 1, 'B': 1 }, expectedOutputs: { 'Y0': 0, 'Y1': 0, 'Y2': 0, 'Y3': 1 } },
    ],
    hints: [
      { step: 1, text: 'Create NOT A and NOT B signals first.' },
      { step: 2, text: 'Y0 = NOT_A AND NOT_B, Y1 = NOT_A AND B, Y2 = A AND NOT_B, Y3 = A AND B.' },
    ],
    challenges: [],
    xpReward: 200,
    conceptTaught: 'Decoder: converts binary addresses into individual select lines.',
  },
];

// =============================================================================
// CHAPTER 3: SEQUENTIAL LOGIC - "Memory Takes Hold"
// =============================================================================

const chapter3Levels: Level[] = [
  {
    id: 'ch3_01',
    chapter: 2,
    index: 0,
    title: 'The SR Latch',
    subtitle: 'First Memory',
    type: 'puzzle',
    description: 'Build an SR latch from NOR gates.',
    briefing: `Welcome to the Sequential Logic Division! Until now, all our circuits were "stateless" - the output depended only on current inputs. But computers need MEMORY.

The SR (Set-Reset) Latch is the simplest memory element. It has two inputs:
- Set (S): forces output to 1
- Reset (R): forces output to 0
- When both are 0: it REMEMBERS its previous state!

Build one from two cross-coupled NOR gates. This is literally how memory was born.`,
    objective: 'Build an SR latch from NOR gates.',
    availableComponents: ['INPUT', 'OUTPUT', 'NOR'],
    testCases: [
      { inputs: { 'S': 1, 'R': 0 }, expectedOutputs: { 'Q': 1 }, description: 'Set: Q becomes 1' },
      { inputs: { 'S': 0, 'R': 1 }, expectedOutputs: { 'Q': 0 }, description: 'Reset: Q becomes 0' },
    ],
    hints: [
      { step: 1, text: 'Place two NOR gates. Feed the output of each into an input of the other.' },
      { step: 2, text: 'S goes to the first NOR gate, R goes to the second.' },
      { step: 3, text: 'The output of the first NOR is Q (inverted), the second is Q.' },
    ],
    challenges: [],
    xpReward: 300,
    conceptTaught: 'SR Latch: the fundamental memory element. Stores one bit using feedback.',
  },
  {
    id: 'ch3_02',
    chapter: 2,
    index: 1,
    title: 'The D Flip-Flop',
    subtitle: 'Edge-Triggered Memory',
    type: 'puzzle',
    description: 'Understand the D flip-flop and its clock-driven behavior.',
    briefing: `The SR latch has a problem: it changes whenever inputs change. In a CPU, we need things to change at precise moments - on the tick of a clock.

The D Flip-Flop captures its input (D) only on the rising edge of the clock signal (when CLK goes from 0 to 1). Between clock edges, the output stays stable no matter what D does.

This is the building block of registers, counters, and all synchronous digital circuits.

Use the pre-built D Flip-Flop and a Clock to observe edge-triggered behavior.`,
    objective: 'Wire a D flip-flop with a clock and verify edge-triggered capture.',
    availableComponents: ['INPUT', 'OUTPUT', 'D_FLIPFLOP', 'CLOCK'],
    testCases: [
      { inputs: { 'D': 1 }, expectedOutputs: { 'Q': 1 }, description: 'D=1 captured on clock edge' },
      { inputs: { 'D': 0 }, expectedOutputs: { 'Q': 0 }, description: 'D=0 captured on clock edge' },
    ],
    hints: [
      { step: 1, text: 'Connect a Clock to the CLK input of the D Flip-Flop.' },
      { step: 2, text: 'Connect an INPUT switch to D, and OUTPUT to Q.' },
      { step: 3, text: 'Step through ticks to see how Q only changes on clock edges.' },
    ],
    challenges: [],
    xpReward: 300,
    conceptTaught: 'D Flip-Flop: captures data on clock edge. Foundation of all synchronous circuits.',
  },
  {
    id: 'ch3_03',
    chapter: 2,
    index: 2,
    title: 'The 4-bit Counter',
    subtitle: 'Counting in Binary',
    type: 'puzzle',
    description: 'Build a 4-bit binary counter.',
    briefing: `Now that we have flip-flops, let's make something useful: a counter!

A 4-bit counter starts at 0000 and counts up with each clock tick: 0001, 0010, 0011, ... all the way to 1111 (15 in decimal), then wraps back to 0000.

This is exactly how a Program Counter works in a CPU - it keeps track of which instruction to execute next.

Use the pre-built counter component and observe it counting!`,
    objective: 'Wire a 4-bit counter with clock and reset, observe counting behavior.',
    availableComponents: ['OUTPUT', 'CLOCK', 'COUNTER_4BIT'],
    testCases: [
      { inputs: {}, expectedOutputs: {}, description: 'Counter increments on each clock edge' },
    ],
    hints: [
      { step: 1, text: 'Connect a Clock to the counter\'s CLK input.' },
      { step: 2, text: 'Add an INPUT for Reset. Connect OUTPUTs to see the count.' },
      { step: 3, text: 'Step through several ticks and watch the binary count increase.' },
    ],
    challenges: [],
    xpReward: 250,
    conceptTaught: 'Counter: sequential circuit that counts clock pulses. Used as the program counter in CPUs.',
  },
  {
    id: 'ch3_04',
    chapter: 2,
    index: 3,
    title: 'The Register',
    subtitle: 'Storing a Byte',
    type: 'puzzle',
    description: 'Use an 8-bit register to store and recall data.',
    briefing: `A register is a group of flip-flops that stores multiple bits at once. An 8-bit register stores one byte (8 bits).

Registers have a Write Enable (WE) signal. Data is only captured when WE is high AND a clock edge occurs. This prevents accidental writes.

CPU registers (like R0, R1, R2...) are the processor's fastest storage - tiny, expensive, but incredibly fast. Every computation passes through registers.`,
    objective: 'Wire an 8-bit register with write enable and observe data storage.',
    availableComponents: ['INPUT', 'OUTPUT', 'REGISTER_8BIT', 'CLOCK'],
    testCases: [
      { inputs: {}, expectedOutputs: {}, description: 'Register stores data on WE + clock edge' },
    ],
    hints: [
      { step: 1, text: 'Connect Clock to CLK, add an INPUT for WE.' },
      { step: 2, text: 'Set the data inputs, enable WE, and step the clock to store.' },
    ],
    challenges: [],
    xpReward: 250,
    conceptTaught: '8-bit register: stores one byte of data, controlled by clock and write enable.',
  },
];

// =============================================================================
// CHAPTER 4: MEMORY - "The Storage Vault"
// =============================================================================

const chapter4Levels: Level[] = [
  {
    id: 'ch4_01',
    chapter: 3,
    index: 0,
    title: 'RAM: Read and Write',
    subtitle: 'Random Access Memory',
    type: 'puzzle',
    description: 'Learn how RAM stores and retrieves data at arbitrary addresses.',
    briefing: `You've made it to the Memory Engineering Lab!

RAM (Random Access Memory) is like a grid of registers. Each one has an address. You can read from or write to ANY address at any time (hence "random access").

Our 16x8 RAM has 16 locations, each storing 8 bits. You provide an address (0-15), and either read the data there or write new data.

This is the working memory of every computer - where programs and data live while being used.`,
    objective: 'Write values to RAM addresses and read them back correctly.',
    availableComponents: ['INPUT', 'OUTPUT', 'RAM_16x8', 'CLOCK'],
    testCases: [
      { inputs: {}, expectedOutputs: {}, description: 'Write value to address, read it back' },
    ],
    hints: [
      { step: 1, text: 'Set address, set data input, enable WE, tick the clock to write.' },
      { step: 2, text: 'Change the address with WE=0 to read from a different location.' },
    ],
    challenges: [],
    xpReward: 350,
    conceptTaught: 'RAM: addressable read/write memory. The computer\'s workspace.',
  },
  {
    id: 'ch4_02',
    chapter: 3,
    index: 1,
    title: 'ROM: Permanent Programs',
    subtitle: 'Read-Only Memory',
    type: 'puzzle',
    description: 'Program a ROM with instruction data.',
    briefing: `ROM (Read-Only Memory) is pre-programmed and keeps its data even without power. Think of it like a book - you can read any page, but you can't change what's written.

In computers, ROM stores the boot firmware, lookup tables, and sometimes program code for embedded systems.

Program this ROM with a simple sequence of values that we'll later use as CPU instructions!`,
    objective: 'Program a ROM with specified values and verify reads at each address.',
    availableComponents: ['INPUT', 'OUTPUT', 'ROM_16x8'],
    testCases: [
      { inputs: {}, expectedOutputs: {}, description: 'ROM outputs pre-programmed values at each address' },
    ],
    hints: [
      { step: 1, text: 'Click the ROM component to open its programming interface.' },
      { step: 2, text: 'Enter the specified values at each address.' },
    ],
    challenges: [],
    xpReward: 300,
    conceptTaught: 'ROM: permanent read-only storage for programs and fixed data.',
  },
  {
    id: 'ch4_03',
    chapter: 3,
    index: 2,
    title: 'Memory-Mapped I/O',
    subtitle: 'Talking to the World',
    type: 'sandbox',
    description: 'Use memory addresses to control external devices.',
    briefing: `Here's an elegant trick: what if certain RAM addresses didn't go to memory, but instead controlled output devices?

Address 0-13 = normal RAM. Address 14 = LED display. Address 15 = speaker.

Writing to address 14 changes the display. Writing to address 15 produces a tone. This is called Memory-Mapped I/O, and it's how real computers talk to hardware - your keyboard, screen, and network card all appear as memory addresses to the CPU!

Experiment in this sandbox to see how it works.`,
    objective: 'Write to special addresses and observe I/O effects.',
    availableComponents: ['INPUT', 'OUTPUT', 'RAM_16x8', 'CLOCK', 'REGISTER_8BIT'],
    testCases: [],
    hints: [
      { step: 1, text: 'Write different values to address 14 and 15 to see the effects.' },
    ],
    challenges: [],
    xpReward: 250,
    conceptTaught: 'Memory-mapped I/O: hardware devices appear as memory addresses.',
  },
  {
    id: 'ch4_04',
    chapter: 3,
    index: 3,
    title: 'Address Decoding',
    subtitle: 'Memory Map',
    type: 'puzzle',
    description: 'Build an address decoder for a memory system.',
    briefing: `A real computer has multiple memory chips and I/O devices, all sharing the same address bus. The address decoder determines which device should respond to each address.

It's like a postal sorting system: look at the zip code (high address bits) and route the letter (data) to the right neighborhood (device).

Build a decoder that enables RAM for addresses 0-7 and ROM for addresses 8-15.`,
    objective: 'Build address decoding logic for RAM/ROM selection.',
    availableComponents: ['INPUT', 'OUTPUT', 'AND', 'OR', 'NOT', 'DECODER_3TO8'],
    testCases: [
      { inputs: { 'A3': 0 }, expectedOutputs: { 'RAM_EN': 1, 'ROM_EN': 0 }, description: 'Addr 0-7: RAM enabled' },
      { inputs: { 'A3': 1 }, expectedOutputs: { 'RAM_EN': 0, 'ROM_EN': 1 }, description: 'Addr 8-15: ROM enabled' },
    ],
    hints: [
      { step: 1, text: 'Use the high-order address bit (A3) to select between RAM and ROM.' },
      { step: 2, text: 'A3=0 means lower addresses (RAM). A3=1 means upper addresses (ROM).' },
    ],
    challenges: [],
    xpReward: 300,
    conceptTaught: 'Address decoding: routing data to the correct memory or device.',
  },
];

// =============================================================================
// CHAPTER 5: ALU - "The Brain's Calculator"
// =============================================================================

const chapter5Levels: Level[] = [
  {
    id: 'ch5_01',
    chapter: 4,
    index: 0,
    title: 'The ALU',
    subtitle: 'Arithmetic Logic Unit',
    type: 'puzzle',
    description: 'Connect and test the 8-bit ALU with different operations.',
    briefing: `Welcome to the core of every processor: the ALU (Arithmetic Logic Unit).

The ALU is the calculator of the CPU. It takes two numbers and an operation code, then produces a result. Our 8-bit ALU supports:
- ADD (000), SUB (001)
- AND (010), OR (011), XOR (100)
- NOT (101), SHL (110), SHR (111)

It also produces flags: Zero (result is 0), Carry (overflow), and Negative (high bit set).

Wire up the ALU and test each operation!`,
    objective: 'Connect the ALU inputs/outputs and verify all operations.',
    availableComponents: ['INPUT', 'OUTPUT', 'ALU_8BIT'],
    testCases: [
      { inputs: {}, expectedOutputs: {}, description: 'ALU performs correct operations for each opcode' },
    ],
    hints: [
      { step: 1, text: 'Connect 8-bit inputs A and B, and the 3-bit operation selector.' },
      { step: 2, text: 'Test ADD with A=5, B=3. Expected result: 8.' },
      { step: 3, text: 'Test SUB with A=10, B=3. Expected result: 7.' },
    ],
    challenges: [
      { id: 'ch5_01_all', name: 'Full Coverage', description: 'Test all 8 ALU operations', metric: 'ticks', target: 8, reward: 200 },
    ],
    xpReward: 400,
    conceptTaught: 'ALU: the central computation unit of any processor.',
  },
  {
    id: 'ch5_02',
    chapter: 4,
    index: 1,
    title: 'ALU + Registers',
    subtitle: 'Accumulator Architecture',
    type: 'puzzle',
    description: 'Connect ALU output to a register to accumulate results.',
    briefing: `An ALU by itself just produces results that vanish. We need to store them! By connecting the ALU output back through a register, we create an accumulator.

Each clock cycle: Register -> ALU -> Result -> Register. The result feeds back as the next input.

This is the fundamental compute loop: fetch a value, compute on it, store the result. Every program you've ever run is just this loop, billions of times per second.`,
    objective: 'Build an accumulator circuit: ALU + Register with feedback.',
    availableComponents: ['INPUT', 'OUTPUT', 'ALU_8BIT', 'REGISTER_8BIT', 'CLOCK', 'MUX2'],
    testCases: [
      { inputs: {}, expectedOutputs: {}, description: 'Accumulator adds values across clock cycles' },
    ],
    hints: [
      { step: 1, text: 'Connect register Q output to ALU input A.' },
      { step: 2, text: 'Connect ALU result back to register D input.' },
      { step: 3, text: 'Use Input B for the value to add each cycle.' },
    ],
    challenges: [],
    xpReward: 400,
    conceptTaught: 'Accumulator: ALU + register feedback loop. The basic compute cycle.',
  },
  {
    id: 'ch5_03',
    chapter: 4,
    index: 2,
    title: 'Flags and Branching',
    subtitle: 'Conditional Logic',
    type: 'puzzle',
    description: 'Use ALU flags to control program flow.',
    briefing: `The ALU doesn't just produce results - it produces FLAGS that describe the result:
- Zero flag: the result was 0
- Carry flag: the result overflowed (> 255 for 8-bit)
- Negative flag: the high bit is 1 (negative in 2's complement)

These flags are how a CPU makes decisions. "Jump to this instruction IF the zero flag is set" is how an if-statement works at the hardware level.

Wire the flags to a multiplexer to create conditional data routing.`,
    objective: 'Use ALU flags to conditionally select between two data paths.',
    availableComponents: ['INPUT', 'OUTPUT', 'ALU_8BIT', 'MUX2', 'REGISTER_8BIT', 'CLOCK'],
    testCases: [
      { inputs: {}, expectedOutputs: {}, description: 'MUX selects path based on ALU zero flag' },
    ],
    hints: [
      { step: 1, text: 'Connect the ALU\'s Zero flag output to the MUX\'s select input.' },
      { step: 2, text: 'When the result is zero, MUX routes one path; otherwise, the other.' },
    ],
    challenges: [],
    xpReward: 350,
    conceptTaught: 'ALU flags enable conditional execution - the basis of all branching logic.',
  },
  {
    id: 'ch5_04',
    chapter: 4,
    index: 3,
    title: 'The Register File',
    subtitle: 'Multiple Registers',
    type: 'sandbox',
    description: 'Build a set of registers with read/write select.',
    briefing: `A CPU needs multiple registers to hold intermediate values. A register file is a small, fast memory unit with multiple registers that can be individually read from and written to.

Our register file has 4 registers (R0-R3). Two can be read simultaneously (for ALU inputs), and one can be written to (ALU output).

This is a sandbox level - experiment with connecting the register file to the ALU to see how data flows in a real datapath!`,
    objective: 'Explore the register file and connect it to the ALU.',
    availableComponents: ['INPUT', 'OUTPUT', 'ALU_8BIT', 'REGISTER_8BIT', 'MUX2', 'DECODER_3TO8', 'CLOCK'],
    testCases: [],
    hints: [
      { step: 1, text: 'Use a decoder to select which register to write.' },
      { step: 2, text: 'Use multiplexers to select which registers to read.' },
    ],
    challenges: [],
    xpReward: 300,
    conceptTaught: 'Register file: multiple named registers for fast data access.',
  },
];

// =============================================================================
// CHAPTER 6: CPU HARDWARE - "Building the Brain"
// =============================================================================

const chapter6Levels: Level[] = [
  {
    id: 'ch6_01',
    chapter: 5,
    index: 0,
    title: 'The Program Counter',
    subtitle: 'Instruction Address',
    type: 'puzzle',
    description: 'Wire a program counter that sequences through addresses.',
    briefing: `It's time to build a CPU! The first piece: the Program Counter (PC).

The PC holds the address of the current instruction. After each instruction, it increments to point to the next one. Jump instructions can load a new value to change the flow.

The PC is why programs execute in order - it's the "reading finger" moving through your code, line by line.`,
    objective: 'Wire a program counter with increment, load, and reset.',
    availableComponents: ['INPUT', 'OUTPUT', 'PROGRAM_COUNTER', 'CLOCK'],
    testCases: [
      { inputs: {}, expectedOutputs: {}, description: 'PC increments each cycle and can be loaded with a new address' },
    ],
    hints: [
      { step: 1, text: 'Connect Clock to CLK, tie Inc high to auto-increment.' },
      { step: 2, text: 'To test jumping, set Load high and provide an address on Din.' },
    ],
    challenges: [],
    xpReward: 400,
    conceptTaught: 'Program counter: tracks which instruction to execute next.',
  },
  {
    id: 'ch6_02',
    chapter: 5,
    index: 1,
    title: 'Fetch-Decode-Execute',
    subtitle: 'The CPU Cycle',
    type: 'puzzle',
    description: 'Build the fetch-decode-execute pipeline.',
    briefing: `Every CPU repeats three steps forever:

1. FETCH: Read the instruction from memory at the address in the PC
2. DECODE: Figure out what the instruction means (which operation, which registers)
3. EXECUTE: Perform the operation (ALU computation, memory access, etc.)

Then increment PC and repeat. This is THE fundamental loop of all computing.

Connect the PC to ROM (instruction memory), the ROM output to the Control Unit, and the Control Unit to the ALU. You're building a computer!`,
    objective: 'Wire the fetch-decode-execute cycle: PC -> ROM -> Control Unit -> ALU.',
    availableComponents: ['OUTPUT', 'PROGRAM_COUNTER', 'ROM_16x8', 'CONTROL_UNIT', 'ALU_8BIT', 'REGISTER_8BIT', 'CLOCK'],
    testCases: [
      { inputs: {}, expectedOutputs: {}, description: 'CPU fetches and executes instructions from ROM' },
    ],
    hints: [
      { step: 1, text: 'PC address -> ROM address input. ROM data output -> Control Unit opcode.' },
      { step: 2, text: 'Control Unit signals -> ALU operation, register write enable, etc.' },
      { step: 3, text: 'Connect everything to the same Clock signal for synchronization.' },
    ],
    challenges: [],
    xpReward: 500,
    conceptTaught: 'Fetch-Decode-Execute: the eternal cycle that drives all computation.',
  },
  {
    id: 'ch6_03',
    chapter: 5,
    index: 2,
    title: 'The Datapath',
    subtitle: 'Connecting Everything',
    type: 'sandbox',
    description: 'Complete the CPU datapath with all components connected.',
    briefing: `The datapath is the highway system of the CPU - it's all the paths data can travel:

PC -> Instruction Memory -> Control Unit -> Register File -> ALU -> back to Register File

With branches going to: Data Memory, I/O, and back to the PC for jumps.

This sandbox gives you all the components. Wire them together into a complete working datapath. This is the culmination of everything you've built!`,
    objective: 'Create a complete CPU datapath in sandbox mode.',
    availableComponents: ['INPUT', 'OUTPUT', 'PROGRAM_COUNTER', 'ROM_16x8', 'RAM_16x8', 'CONTROL_UNIT', 'ALU_8BIT', 'REGISTER_8BIT', 'MUX2', 'CLOCK'],
    testCases: [],
    hints: [
      { step: 1, text: 'Start with the PC -> ROM fetch path.' },
      { step: 2, text: 'Add the Control Unit to decode instructions.' },
      { step: 3, text: 'Connect registers to ALU for execution.' },
      { step: 4, text: 'Add MUX to select between ALU result and memory data for register write-back.' },
    ],
    challenges: [
      { id: 'ch6_03_min', name: 'Clean Design', description: 'Use 15 or fewer wires', metric: 'wires', target: 15, reward: 500 },
    ],
    xpReward: 600,
    conceptTaught: 'CPU datapath: the complete data routing network of a processor.',
  },
  {
    id: 'ch6_04',
    chapter: 5,
    index: 3,
    title: 'Your First CPU',
    subtitle: 'It Lives!',
    type: 'puzzle',
    description: 'Program the ROM and watch your CPU execute instructions.',
    briefing: `This is the moment. Your CPU hardware is complete. Now let's bring it to life!

Program the ROM with these instructions:
- MOV R0, 5  (load 5 into R0)
- MOV R1, 3  (load 3 into R1)
- ADD R0, R1 (R0 = R0 + R1 = 8)
- HALT

Watch the CPU fetch each instruction, decode it, execute it, and produce the result: 8 in register R0.

You just built a computer. From scratch. From logic gates.`,
    objective: 'Program and run a simple addition program on your CPU.',
    availableComponents: ['OUTPUT', 'PROGRAM_COUNTER', 'ROM_16x8', 'CONTROL_UNIT', 'ALU_8BIT', 'REGISTER_8BIT', 'MUX2', 'CLOCK'],
    testCases: [
      { inputs: {}, expectedOutputs: {}, description: 'CPU executes MOV R0,5; MOV R1,3; ADD R0,R1; HALT correctly' },
    ],
    hints: [
      { step: 1, text: 'Program ROM: addr 0 = MOV R0,5; addr 2 = MOV R1,3; addr 4 = ADD R0,R1; addr 5 = HALT' },
    ],
    challenges: [],
    xpReward: 800,
    conceptTaught: 'A working CPU executing real instructions. Hardware meets software.',
  },
];

// =============================================================================
// CHAPTER 7: SOFTWARE - "The Language of Machines"
// =============================================================================

const chapter7Levels: Level[] = [
  {
    id: 'ch7_01',
    chapter: 6,
    index: 0,
    title: 'Machine Code',
    subtitle: 'Raw Binary',
    type: 'programming',
    description: 'Write a program in raw machine code bytes.',
    briefing: `Now you cross the hardware-software boundary. You ARE the programmer now.

Machine code is the raw binary that the CPU executes. Each byte encodes an instruction: the high 4 bits are the opcode, the low 4 bits are operands.

For example: 0xE4 means MOV (1110) to register R1 (01 in bits 3-2), with the next byte as the immediate value.

Write a program that loads two numbers and computes their sum. Pure binary. The way the first programmers did it.`,
    objective: 'Write a machine code program that adds 7 + 12 and stores the result.',
    availableComponents: [],
    programTemplate: `; Write machine code bytes (hex)
; Format: Each line is one byte
; MOV R0, 7
E0
07
; MOV R1, 12
E4
0C
; ADD R0, R1
34
; HALT
F0`,
    expectedProgram: [0xE0, 0x07, 0xE4, 0x0C, 0x34, 0xF0],
    testCases: [
      { inputs: {}, expectedOutputs: { 'R0': 19 }, description: 'R0 should contain 7 + 12 = 19' },
    ],
    hints: [
      { step: 1, text: 'MOV R0 = opcode E (1110), register 0 (00), so byte is E0. Next byte is the value.' },
      { step: 2, text: 'ADD R0,R1 = opcode 3 (0011), R0=00, R1=01, so byte is 31. Wait: 0011 00 01 = 0x31.' },
    ],
    challenges: [],
    xpReward: 400,
    conceptTaught: 'Machine code: the raw binary instructions that hardware executes.',
  },
  {
    id: 'ch7_02',
    chapter: 6,
    index: 1,
    title: 'Assembly Language',
    subtitle: 'Human-Readable Code',
    type: 'programming',
    description: 'Write your first assembly program.',
    briefing: `Writing raw hex is painful. Assembly language uses human-readable mnemonics that map 1:1 to machine code:

MOV R0, 5    ; Load 5 into R0
ADD R0, R1   ; Add R1 to R0
JZ done      ; Jump to 'done' label if zero flag set
HALT         ; Stop execution

An assembler converts this text into binary. Same instructions, just easier to read and write.

Write an assembly program that counts down from 10 to 0!`,
    objective: 'Write an assembly program that counts from 10 down to 0.',
    availableComponents: [],
    programTemplate: `; Count down from 10 to 0
; R0 = counter, R1 = decrement value
MOV R0, 10     ; Start at 10
MOV R1, 1      ; Decrement by 1
LOOP:
  SUB R0, R1   ; R0 = R0 - 1
  JNZ LOOP     ; If not zero, keep going
HALT           ; Done!`,
    testCases: [
      { inputs: {}, expectedOutputs: { 'R0': 0 }, description: 'R0 should be 0 after counting down' },
    ],
    hints: [
      { step: 1, text: 'Use labels (like LOOP:) to mark jump targets.' },
      { step: 2, text: 'JNZ jumps back to LOOP as long as R0 is not zero.' },
    ],
    challenges: [
      { id: 'ch7_02_fast', name: 'Efficient', description: 'Use 6 or fewer instructions', metric: 'gates', target: 6, reward: 200 },
    ],
    xpReward: 400,
    conceptTaught: 'Assembly language: human-readable mnemonics that map directly to machine code.',
  },
  {
    id: 'ch7_03',
    chapter: 6,
    index: 2,
    title: 'Fibonacci',
    subtitle: 'Your First Algorithm',
    type: 'programming',
    description: 'Implement the Fibonacci sequence in assembly.',
    briefing: `Time for a real algorithm! Compute the Fibonacci sequence: each number is the sum of the two before it.

0, 1, 1, 2, 3, 5, 8, 13, 21, ...

Use R0 and R1 as the two most recent values, and R2 as a temporary register. Store results to memory so we can see the sequence.

This is a classic test for any computer architecture. If your CPU can compute Fibonacci, it can compute anything!`,
    objective: 'Write an assembly program that computes the first 8 Fibonacci numbers.',
    availableComponents: [],
    programTemplate: `; Fibonacci sequence
; Compute F(0) through F(7), store to memory
MOV R0, 0     ; F(0) = 0
MOV R1, 1     ; F(1) = 1
STORE R0, [32] ; Store F(0)
STORE R1, [33] ; Store F(1)
; Now compute F(2) through F(7)
; Hint: ADD, STORE, swap registers, loop
; Your code here...
HALT`,
    testCases: [
      { inputs: {}, expectedOutputs: {}, description: 'Memory[32-39] should contain: 0,1,1,2,3,5,8,13' },
    ],
    hints: [
      { step: 1, text: 'After each addition, store the result and shift values: old R1 becomes new R0, sum becomes new R1.' },
      { step: 2, text: 'Use R2 as a temp register for the swap.' },
      { step: 3, text: 'Use a counter in R3 to loop 6 times (for F(2) through F(7)).' },
    ],
    challenges: [],
    xpReward: 500,
    conceptTaught: 'Algorithm implementation: translating mathematical sequences into assembly.',
  },
  {
    id: 'ch7_04',
    chapter: 6,
    index: 3,
    title: 'Hardware Meets Software',
    subtitle: 'Seeing the Connection',
    type: 'programming',
    description: 'Step through code and watch the hardware respond.',
    briefing: `This is the capstone level. Here, you'll write a program and then watch it execute on the circuit view simultaneously.

Every MOV instruction: watch the control unit activate register write enable, the MUX route the immediate value, the register capture it.

Every ADD: watch the ALU receive two operands, compute, and write back through the register file.

Every JMP: watch the program counter load a new address instead of incrementing.

This is the complete picture: software driving hardware, hardware enabling software. They are inseparable.`,
    objective: 'Write a program and step through it watching both code and circuit.',
    availableComponents: [],
    programTemplate: `; Watch me execute on hardware!
MOV R0, 15    ; Load 15
MOV R1, 7     ; Load 7
ADD R0, R1    ; 15 + 7 = 22
SUB R0, R1    ; 22 - 7 = 15
AND R0, R1    ; 15 AND 7 = 7
OR  R0, R1    ; 7 OR 7 = 7
XOR R0, R1    ; 7 XOR 7 = 0
NOT R0        ; NOT 0 = 255
HALT`,
    testCases: [
      { inputs: {}, expectedOutputs: { 'R0': 255 }, description: 'R0 should be 255 after all operations' },
    ],
    hints: [
      { step: 1, text: 'Use the Step button to advance one instruction at a time.' },
      { step: 2, text: 'Watch the circuit view light up as each instruction executes.' },
    ],
    challenges: [],
    xpReward: 600,
    conceptTaught: 'The complete hardware-software connection: instructions driving circuits.',
  },
];

// =============================================================================
// CHAPTER 8: MASTERY - "The Chip Architect"
// =============================================================================

const chapter8Levels: Level[] = [
  {
    id: 'ch8_01',
    chapter: 7,
    index: 0,
    title: 'Pipelining',
    subtitle: 'Faster Execution',
    type: 'puzzle',
    description: 'Understand instruction pipelining for faster throughput.',
    briefing: `Congratulations, Senior Engineer! Time for advanced concepts.

Pipelining is like a factory assembly line. Instead of completing one instruction before starting the next, we overlap them:

Clock 1: FETCH instr1 | ---          | ---
Clock 2: FETCH instr2 | DECODE instr1 | ---
Clock 3: FETCH instr3 | DECODE instr2 | EXECUTE instr1

Three instructions in flight at once! This triples throughput without making any single instruction faster.

But beware: data hazards (one instruction needs the result of the previous) and branch hazards (jumps invalidate prefetched instructions) must be handled.`,
    objective: 'Observe pipelined execution and identify hazards.',
    availableComponents: [],
    programTemplate: `; Pipeline-friendly code
MOV R0, 5
MOV R1, 3
NOP           ; This NOP prevents a data hazard
ADD R0, R1
STORE R0, [32]
HALT`,
    testCases: [],
    hints: [
      { step: 1, text: 'Watch the pipeline stages fill up as instructions progress.' },
      { step: 2, text: 'Try removing the NOP - notice the data hazard warning.' },
    ],
    challenges: [],
    xpReward: 500,
    conceptTaught: 'Pipelining: overlapping instruction stages for higher throughput.',
  },
  {
    id: 'ch8_02',
    chapter: 7,
    index: 1,
    title: 'Cache Memory',
    subtitle: 'Speed vs. Size',
    type: 'puzzle',
    description: 'Understand the memory hierarchy and cache behavior.',
    briefing: `Here's the fundamental problem: fast memory is expensive and small, while large memory is slow and cheap.

The solution: a memory hierarchy.
- Registers: fastest, smallest (4 bytes in our CPU)
- Cache: fast, small (64 bytes typically)
- RAM: moderate speed, larger (our 256 bytes)
- Disk: slow, huge (gigabytes)

Cache automatically stores recently used data. When the CPU requests data that's in cache (a "hit"), it's fast. When it's not (a "miss"), it must be fetched from slower RAM.

Write a program that demonstrates cache-friendly vs. cache-unfriendly access patterns.`,
    objective: 'Write two programs: one with good locality and one with poor locality.',
    availableComponents: [],
    programTemplate: `; Cache-friendly: sequential access
MOV R0, 0     ; Start address
MOV R1, 1     ; Increment
LOOP:
  LOAD R2, [R0]
  ADD R0, R1
  ; ... continue sequential access
HALT`,
    testCases: [],
    hints: [
      { step: 1, text: 'Sequential access (addr 0, 1, 2, 3...) is cache-friendly.' },
      { step: 2, text: 'Random access (addr 5, 72, 13, 200...) causes cache misses.' },
    ],
    challenges: [],
    xpReward: 500,
    conceptTaught: 'Memory hierarchy and cache: bridging the speed gap between CPU and memory.',
  },
  {
    id: 'ch8_03',
    chapter: 7,
    index: 2,
    title: 'Instruction Set Design',
    subtitle: 'RISC vs CISC',
    type: 'sandbox',
    description: 'Compare different instruction set philosophies.',
    briefing: `The final frontier: designing the instruction set itself.

RISC (Reduced Instruction Set): Simple instructions, each does one thing, all same length. Fast clock, easy pipelining. (ARM, RISC-V)

CISC (Complex Instruction Set): Complex instructions that do more per instruction, variable length. Fewer instructions needed. (x86)

Our CPU is RISC-style. In this sandbox, experiment with how different instruction designs affect program size and execution speed.

Trade-off: more powerful instructions = fewer instructions needed, but each takes longer and hardware is more complex.`,
    objective: 'Write the same algorithm with minimal vs. maximal instruction use.',
    availableComponents: [],
    programTemplate: `; Compare: multiply 4 * 3
; RISC approach (many simple instructions):
MOV R0, 0     ; accumulator
MOV R1, 4     ; value to add
MOV R2, 3     ; counter
MOV R3, 1     ; decrement
LOOP:
  ADD R0, R1
  SUB R2, R3
  JNZ LOOP
HALT`,
    testCases: [],
    hints: [
      { step: 1, text: 'A CISC CPU might have a single MUL instruction that does this in one step.' },
      { step: 2, text: 'Our RISC CPU needs a loop. More instructions, but each is simple and fast.' },
    ],
    challenges: [],
    xpReward: 500,
    conceptTaught: 'ISA design trade-offs: simplicity vs. power in instruction sets.',
  },
  {
    id: 'ch8_04',
    chapter: 7,
    index: 3,
    title: 'The Final Project',
    subtitle: 'Build Your Own Computer',
    type: 'sandbox',
    description: 'Free-build: design a complete computer system.',
    briefing: `You've done it. You understand every layer of a computer, from transistors to programs.

This is your sandbox. Build anything:
- A calculator that adds user inputs
- A pattern generator for the LED display
- A sorting algorithm
- A simple game

Every component you've unlocked is available. Every concept you've learned applies.

You started as a junior engineer placing AND gates. Now you're a chip architect designing complete systems.

The entire digital world runs on what you now understand. Welcome to the club.`,
    objective: 'Build anything you want! Express your understanding freely.',
    availableComponents: [
      'INPUT', 'OUTPUT', 'CLOCK',
      'AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR', 'BUFFER',
      'MUX2', 'DEMUX2', 'DECODER_3TO8',
      'HALF_ADDER', 'FULL_ADDER', 'ADDER_8BIT',
      'SR_LATCH', 'D_FLIPFLOP',
      'REGISTER_8BIT', 'COUNTER_4BIT',
      'RAM_16x8', 'ROM_16x8',
      'ALU_8BIT', 'CONTROL_UNIT', 'PROGRAM_COUNTER',
    ],
    testCases: [],
    hints: [],
    challenges: [
      { id: 'ch8_04_calc', name: 'Calculator', description: 'Build a working 8-bit calculator', metric: 'gates', target: 20, reward: 1000 },
      { id: 'ch8_04_prog', name: 'Programmer', description: 'Write a program with 20+ instructions', metric: 'ticks', target: 20, reward: 1000 },
    ],
    xpReward: 1000,
    conceptTaught: 'You are now a chip architect. The entire digital world is built on these foundations.',
  },
];

// =============================================================================
// CHAPTER DEFINITIONS
// =============================================================================

export const CHAPTERS: Chapter[] = [
  {
    id: 0,
    title: 'The Spark of Logic',
    theme: 'gates',
    description: 'Learn the fundamental building blocks: logic gates that process 0s and 1s.',
    narrativeIntro: `Day 1 at ChipCorp. The fluorescent lights hum overhead as you badge into the Logic Design Lab. Rows of workbenches stretch before you, each equipped with a digital circuit simulator.
    
Your mentor, Dr. Ada Chen, greets you with a warm smile. "Every computer ever built started right here," she says, gesturing to the workbench. "With gates. Simple rules that turn electrical signals into computation. Ready to learn the language of machines?"`,
    icon: 'Zap',
    color: 'amber',
    levels: chapter1Levels,
  },
  {
    id: 1,
    title: 'The Art of Combination',
    theme: 'combinational',
    description: 'Combine gates into useful circuits: adders, multiplexers, and decoders.',
    narrativeIntro: `Week 2. You've been promoted to the Arithmetic Division. The circuits are more complex here - dozens of gates working in concert.

"A gate alone is like a single word," Dr. Chen explains. "But combine them, and you get sentences. Paragraphs. Books. A half adder is your first sentence - two gates that can add numbers."`,
    icon: 'GitBranch',
    color: 'blue',
    levels: chapter2Levels,
  },
  {
    id: 2,
    title: 'Memory Takes Hold',
    theme: 'sequential',
    description: 'Discover circuits that remember: latches, flip-flops, and registers.',
    narrativeIntro: `Month 2. You enter the Sequential Logic Lab, where circuits glow with a rhythmic pulse - the clock signal that synchronizes everything.

"Until now, your circuits were stateless," Dr. Chen says. "Output depended only on current input. But today, you learn the magic of memory. A circuit that remembers."

She points to an oscilloscope showing a steady square wave. "That's the heartbeat of every computer. The clock."`,
    icon: 'Clock',
    color: 'purple',
    levels: chapter3Levels,
  },
  {
    id: 3,
    title: 'The Storage Vault',
    theme: 'memory',
    description: 'Build memory systems: RAM, ROM, and address decoding.',
    narrativeIntro: `Month 3. The Memory Engineering Lab is vast - walls of blinking LEDs represent data stored across thousands of memory cells.

"A register stores one value. But a computer needs thousands - millions - of values," Dr. Chen explains. "RAM and ROM are how we scale up. Each location has an address, like houses on a street."`,
    icon: 'Database',
    color: 'green',
    levels: chapter4Levels,
  },
  {
    id: 4,
    title: "The Brain's Calculator",
    theme: 'alu',
    description: 'Build the ALU: the arithmetic and logic powerhouse of the CPU.',
    narrativeIntro: `Month 4. The ALU Testing Chamber. This is where raw computation lives.

"The ALU is the beating heart of every processor," Dr. Chen says, her eyes bright. "Every calculation, every comparison, every decision - it all passes through here. Add, subtract, AND, OR, XOR, shift - eight operations that make everything possible."`,
    icon: 'Calculator',
    color: 'red',
    levels: chapter5Levels,
  },
  {
    id: 5,
    title: 'Building the Brain',
    theme: 'cpu_hw',
    description: 'Assemble the complete CPU: program counter, control unit, and datapath.',
    narrativeIntro: `Month 6. The CPU Integration Lab. This is what everything has been building toward.

Dr. Chen stands before a large whiteboard covered in block diagrams. "Program Counter. Instruction Memory. Control Unit. Register File. ALU. Data Memory. Today, you connect them all."

She draws an arrow from PC to ROM to Control to ALU and back. "Fetch. Decode. Execute. The eternal cycle. The heartbeat of computation."`,
    icon: 'Cpu',
    color: 'indigo',
    levels: chapter6Levels,
  },
  {
    id: 6,
    title: 'The Language of Machines',
    theme: 'software',
    description: 'Cross the hardware-software boundary: machine code, assembly, and algorithms.',
    narrativeIntro: `Month 9. You sit down at a terminal connected to YOUR CPU - the one you built.

"The hardware is complete," Dr. Chen says. "Now you speak to it. First in its native tongue: binary. Then in assembly. Then you'll write real programs."

The cursor blinks, waiting for your first instruction. The CPU you built from logic gates waits to execute it.`,
    icon: 'Code',
    color: 'teal',
    levels: chapter7Levels,
  },
  {
    id: 7,
    title: 'The Chip Architect',
    theme: 'mastery',
    description: 'Master advanced concepts: pipelining, caching, ISA design, and build freely.',
    narrativeIntro: `Year 1. Dr. Chen pins a badge on your lab coat: "Senior Engineer."

"You've learned what took the industry decades to discover," she says. "From the first transistor to pipelined processors, from binary to assembly, from gates to architecture."

She gestures to the empty workbench. "This is yours now. Build what you imagine. The only limit is your understanding - and that has no bounds."`,
    icon: 'Award',
    color: 'yellow',
    levels: chapter8Levels,
  },
];

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

export function getAllLevels(): Level[] {
  return CHAPTERS.flatMap(ch => ch.levels);
}

export function getLevelById(id: string): Level | undefined {
  return getAllLevels().find(l => l.id === id);
}

export function getChapterForLevel(levelId: string): Chapter | undefined {
  return CHAPTERS.find(ch => ch.levels.some(l => l.id === levelId));
}

export function getNextLevel(currentId: string): Level | undefined {
  const all = getAllLevels();
  const idx = all.findIndex(l => l.id === currentId);
  if (idx < 0 || idx >= all.length - 1) return undefined;
  return all[idx + 1];
}

export function isLevelUnlocked(levelId: string, completedLevels: Set<string>): boolean {
  const level = getLevelById(levelId);
  if (!level) return false;
  if (level.chapter === 0 && level.index === 0) return true; // First level always unlocked
  
  // Previous level in same chapter must be completed
  const chapter = CHAPTERS[level.chapter];
  if (level.index > 0) {
    const prevLevel = chapter.levels[level.index - 1];
    return completedLevels.has(prevLevel.id);
  }
  
  // First level of a new chapter: last level of previous chapter must be completed
  if (level.chapter > 0) {
    const prevChapter = CHAPTERS[level.chapter - 1];
    const lastLevel = prevChapter.levels[prevChapter.levels.length - 1];
    return completedLevels.has(lastLevel.id);
  }
  
  return true;
}

// =============================================================================
// NARRATIVE RANKS
// =============================================================================

export const ENGINEER_RANKS = [
  { title: 'Intern', minXP: 0, description: 'Just starting out' },
  { title: 'Junior Engineer', minXP: 500, description: 'Learning the basics' },
  { title: 'Engineer', minXP: 1500, description: 'Building real circuits' },
  { title: 'Senior Engineer', minXP: 3500, description: 'Designing subsystems' },
  { title: 'Lead Engineer', minXP: 6000, description: 'Architecting processors' },
  { title: 'Principal Engineer', minXP: 9000, description: 'Master of the craft' },
  { title: 'Chip Architect', minXP: 12000, description: 'You see the matrix' },
];

export function getRank(xp: number): typeof ENGINEER_RANKS[0] {
  let rank = ENGINEER_RANKS[0];
  for (const r of ENGINEER_RANKS) {
    if (xp >= r.minXP) rank = r;
  }
  return rank;
}
