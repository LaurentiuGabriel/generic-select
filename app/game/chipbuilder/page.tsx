'use client';

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, Play, Pause, SkipForward, RotateCcw, Check, X, ChevronRight,
  ChevronLeft, Lock, Star, Award, Code, Cpu, GitBranch, Clock,
  Database, Calculator, BookOpen, Lightbulb, Monitor, Terminal,
  Trash2, Eye, Maximize2, Minimize2, Menu, Settings,
  Volume2, VolumeX, HelpCircle,
} from 'lucide-react';
import {
  Signal, GateType, PlacedComponent, Wire, Circuit, COMPONENT_DEFS, ComponentDef,
  createCircuit, addComponent, removeComponent, addWire, removeWire,
  simulateTick, simulateMultiple, zeroBus, sig, sigToNum,
  CPUState, createCPU, loadProgram, cpuStep, cpuRun, assemble, disassemble,
  OPCODES, OPCODE_NAMES, TestCase,
} from './engine';
import {
  CHAPTERS, Chapter, Level, LevelType,
  getAllLevels, getLevelById, getChapterForLevel, getNextLevel,
  isLevelUnlocked, getRank, ENGINEER_RANKS,
} from './levels';

// =============================================================================
// TYPES
// =============================================================================

type GamePhase = 'menu' | 'chapter_select' | 'level_briefing' | 'circuit_lab' | 'code_lab' | 'test_results' | 'level_complete';
type ToolMode = 'select' | 'wire' | 'delete' | 'probe';

interface PlayerProgress {
  completedLevels: Set<string>;
  xp: number;
  currentChapter: number;
  currentLevel: string | null;
  challengesCompleted: Set<string>;
  bestScores: Map<string, number>;
}

interface CanvasState {
  offsetX: number;
  offsetY: number;
  zoom: number;
}

interface WiringState {
  active: boolean;
  fromComponent: string | null;
  fromPin: string | null;
  mouseX: number;
  mouseY: number;
}

// =============================================================================
// HELPERS
// =============================================================================

/** Deep clone a circuit so test runner doesn't mutate the live circuit */
function deepCloneCircuit(c: Circuit): Circuit {
  const components = new Map<string, PlacedComponent>();
  c.components.forEach((comp, id) => {
    components.set(id, {
      ...comp,
      state: JSON.parse(JSON.stringify(comp.state)),
    });
  });
  const wires = new Map<string, Wire>();
  c.wires.forEach((wire, id) => {
    wires.set(id, { ...wire, signal: [...wire.signal] });
  });
  return { ...c, components, wires, tick: 0 };
}

/** Extract expected labels from a level's test cases for smart auto-labeling */
function getExpectedLabels(level: Level | null): { inputs: string[]; outputs: string[] } {
  if (!level || level.testCases.length === 0) return { inputs: [], outputs: [] };
  const inputs = new Set<string>();
  const outputs = new Set<string>();
  for (const tc of level.testCases) {
    for (const key of Object.keys(tc.inputs)) inputs.add(key);
    for (const key of Object.keys(tc.expectedOutputs)) outputs.add(key);
  }
  return { inputs: Array.from(inputs), outputs: Array.from(outputs) };
}

// =============================================================================
// CONSTANTS
// =============================================================================

const GRID_SIZE = 20;
const COMPONENT_WIDTH = 120;
const COMPONENT_HEIGHT = 80;
const PIN_RADIUS = 6;

const CHAPTER_ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  'Zap': Zap, 'GitBranch': GitBranch, 'Clock': Clock, 'Database': Database,
  'Calculator': Calculator, 'Cpu': Cpu, 'Code': Code, 'Award': Award,
};

const CHAPTER_COLORS: Record<string, string> = {
  amber: 'from-amber-500 to-amber-600',
  blue: 'from-blue-500 to-blue-600',
  purple: 'from-purple-500 to-purple-600',
  green: 'from-green-500 to-green-600',
  red: 'from-red-500 to-red-600',
  indigo: 'from-indigo-500 to-indigo-600',
  teal: 'from-teal-500 to-teal-600',
  yellow: 'from-yellow-500 to-yellow-600',
};

const CHAPTER_BG: Record<string, string> = {
  amber: 'bg-amber-50 border-amber-200',
  blue: 'bg-blue-50 border-blue-200',
  purple: 'bg-purple-50 border-purple-200',
  green: 'bg-green-50 border-green-200',
  red: 'bg-red-50 border-red-200',
  indigo: 'bg-indigo-50 border-indigo-200',
  teal: 'bg-teal-50 border-teal-200',
  yellow: 'bg-yellow-50 border-yellow-200',
};

const GATE_SHAPES: Record<string, string> = {
  AND: 'M0,0 L60,0 Q90,0 90,40 Q90,80 60,80 L0,80 Z',
  OR: 'M0,0 Q30,0 60,40 Q30,80 0,80 Q20,40 0,0 Z',
  NOT: 'M0,0 L70,40 L0,80 Z',
  NAND: 'M0,0 L50,0 Q80,0 80,40 Q80,80 50,80 L0,80 Z',
  NOR: 'M0,0 Q30,0 60,40 Q30,80 0,80 Q20,40 0,0 Z',
  XOR: 'M10,0 Q40,0 70,40 Q40,80 10,80 Q30,40 10,0 Z',
  XNOR: 'M10,0 Q40,0 70,40 Q40,80 10,80 Q30,40 10,0 Z',
};

// =============================================================================
// GATE SHAPE SVG COMPONENT
// =============================================================================

function GateShape({ type, width, height, active }: { type: GateType; width: number; height: number; active: boolean }) {
  const fill = active ? '#10b981' : '#374151';
  const stroke = active ? '#059669' : '#1f2937';
  const textColor = '#fff';

  const isIO = type === 'INPUT' || type === 'OUTPUT' || type === 'CLOCK';
  const isComplex = !isIO && !GATE_SHAPES[type];

  if (isIO) {
    return (
      <g>
        <rect x={2} y={2} width={width - 4} height={height - 4} rx={8}
          fill={type === 'INPUT' ? (active ? '#3b82f6' : '#64748b') : type === 'CLOCK' ? (active ? '#f59e0b' : '#64748b') : (active ? '#10b981' : '#64748b')}
          stroke={stroke} strokeWidth={2} />
        <text x={width / 2} y={height / 2 + 1} textAnchor="middle" dominantBaseline="middle"
          fill={textColor} fontSize={10} fontWeight="bold" fontFamily="monospace">
          {type === 'INPUT' ? 'IN' : type === 'OUTPUT' ? 'OUT' : 'CLK'}
        </text>
      </g>
    );
  }

  if (isComplex) {
    return (
      <g>
        <rect x={2} y={2} width={width - 4} height={height - 4} rx={6}
          fill={fill} stroke={stroke} strokeWidth={2} />
        <text x={width / 2} y={height / 2 - 6} textAnchor="middle" dominantBaseline="middle"
          fill={textColor} fontSize={8} fontWeight="bold" fontFamily="monospace">
          {COMPONENT_DEFS[type]?.label?.split(' ')[0] ?? type}
        </text>
        <text x={width / 2} y={height / 2 + 8} textAnchor="middle" dominantBaseline="middle"
          fill={textColor} fontSize={7} fontFamily="monospace" opacity={0.7}>
          {COMPONENT_DEFS[type]?.label?.split(' ').slice(1).join(' ') ?? ''}
        </text>
      </g>
    );
  }

  // Basic gate shapes
  const scaleX = width / 90;
  const scaleY = height / 80;

  return (
    <g>
      <g transform={`scale(${scaleX}, ${scaleY})`}>
        <path d={GATE_SHAPES[type] ?? `M0,0 L90,0 L90,80 L0,80 Z`}
          fill={fill} stroke={stroke} strokeWidth={2 / scaleX} />
        {/* Bubble for NAND, NOR, XNOR, NOT */}
        {(type === 'NAND' || type === 'NOR' || type === 'XNOR' || type === 'NOT') && (
          <circle cx={type === 'NOT' ? 75 : 85} cy={40} r={5}
            fill="none" stroke={stroke} strokeWidth={2 / scaleX} />
        )}
        {/* Extra curve for XOR/XNOR */}
        {(type === 'XOR' || type === 'XNOR') && (
          <path d="M5,0 Q25,40 5,80" fill="none" stroke={stroke} strokeWidth={2 / scaleX} />
        )}
      </g>
      <text x={width / 2} y={height / 2 + 1} textAnchor="middle" dominantBaseline="middle"
        fill={textColor} fontSize={10} fontWeight="bold" fontFamily="monospace">
        {type}
      </text>
    </g>
  );
}

// =============================================================================
// HELPER: snap to grid
// =============================================================================
function snapToGrid(val: number): number {
  return Math.round(val / GRID_SIZE) * GRID_SIZE;
}

// =============================================================================
// MAIN GAME COMPONENT
// =============================================================================

export default function ChipBuilderGame() {
  // --- Game State ---
  const [gamePhase, setGamePhase] = useState<GamePhase>('menu');
  const [progress, setProgress] = useState<PlayerProgress>({
    completedLevels: new Set(),
    xp: 0,
    currentChapter: 0,
    currentLevel: null,
    challengesCompleted: new Set(),
    bestScores: new Map(),
  });

  // --- Level State ---
  const [currentLevel, setCurrentLevel] = useState<Level | null>(null);
  const [currentChapter, setCurrentChapter] = useState<Chapter | null>(null);

  // --- Circuit Lab State ---
  const [circuit, setCircuit] = useState<Circuit>(createCircuit('untitled'));
  const [toolMode, setToolMode] = useState<ToolMode>('select');
  const [selectedComponent, setSelectedComponent] = useState<string | null>(null);
  const [wiringState, setWiringState] = useState<WiringState>({ active: false, fromComponent: null, fromPin: null, mouseX: 0, mouseY: 0 });
  const [isSimulating, setIsSimulating] = useState(false);
  const [simSpeed, setSimSpeed] = useState(500); // ms per tick
  const [canvas, setCanvas] = useState<CanvasState>({ offsetX: 0, offsetY: 0, zoom: 1 });
  const [dragState, setDragState] = useState<{ isDragging: boolean; componentId: string | null; startX: number; startY: number } | null>(null);
  const [showComponentPalette, setShowComponentPalette] = useState(true);
  const [testResults, setTestResults] = useState<Array<{ passed: boolean; description: string; details?: string }>>([]);
  const [showTutorial, setShowTutorial] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [hintIndex, setHintIndex] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [editingLabel, setEditingLabel] = useState<string | null>(null); // component id being edited
  const [editingLabelText, setEditingLabelText] = useState('');

  // --- Code Lab State ---
  const [codeText, setCodeText] = useState('');
  const [cpuState, setCpuState] = useState<CPUState>(createCPU());
  const [assemblyErrors, setAssemblyErrors] = useState<string[]>([]);
  const [isRunningCode, setIsRunningCode] = useState(false);
  const [executionHistory, setExecutionHistory] = useState<CPUState[]>([]);
  const [currentPCHighlight, setCurrentPCHighlight] = useState<number>(-1);

  // --- UI State ---
  const [showNarrative, setShowNarrative] = useState(false);
  const [muted, setMuted] = useState(true);
  const [sidePanel, setSidePanel] = useState<'components' | 'info' | 'tests' | 'code'>('components');

  const canvasRef = useRef<SVGSVGElement>(null);
  const simIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ==========================================================================
  // SIMULATION LOOP
  // ==========================================================================

  useEffect(() => {
    if (isSimulating) {
      simIntervalRef.current = setInterval(() => {
        setCircuit(prev => {
          const newCircuit = { ...prev, components: new Map(prev.components), wires: new Map(prev.wires) };
          simulateTick(newCircuit);
          return newCircuit;
        });
      }, simSpeed);
    } else if (simIntervalRef.current) {
      clearInterval(simIntervalRef.current);
      simIntervalRef.current = null;
    }
    return () => { if (simIntervalRef.current) clearInterval(simIntervalRef.current); };
  }, [isSimulating, simSpeed]);

  // ==========================================================================
  // LEVEL MANAGEMENT
  // ==========================================================================

  const startLevel = useCallback((level: Level) => {
    const chapter = getChapterForLevel(level.id);
    setCurrentLevel(level);
    setCurrentChapter(chapter ?? null);
    setCircuit(createCircuit(level.title));
    setTestResults([]);
    setHintIndex(0);
    setShowHint(false);
    setCodeText(level.programTemplate ?? '');
    setCpuState(createCPU());
    setAssemblyErrors([]);
    setExecutionHistory([]);
    setCurrentPCHighlight(-1);
    setIsSimulating(false);
    setIsRunningCode(false);
    setSelectedComponent(null);
    setToolMode('select');

    if (level.tutorialSteps && level.tutorialSteps.length > 0) {
      setShowTutorial(true);
      setTutorialStep(0);
    }

    if (level.type === 'programming') {
      setGamePhase('code_lab');
      setSidePanel('code');
    } else {
      setGamePhase('circuit_lab');
      setSidePanel('info');
    }
  }, []);

  const completeLevel = useCallback((level: Level) => {
    setProgress(prev => {
      const newCompleted = new Set(prev.completedLevels);
      newCompleted.add(level.id);
      return {
        ...prev,
        completedLevels: newCompleted,
        xp: prev.xp + level.xpReward,
      };
    });
    setGamePhase('level_complete');
  }, []);

  // ==========================================================================
  // CIRCUIT OPERATIONS
  // ==========================================================================

  const handleAddComponent = useCallback((type: GateType) => {
    setCircuit(prev => {
      const newCircuit = { ...prev, components: new Map(prev.components), wires: new Map(prev.wires) };
      const x = snapToGrid(200 + Math.random() * 300);
      const y = snapToGrid(100 + Math.random() * 200);
      const comp = addComponent(newCircuit, type, x, y);

      // Smart auto-labeling: use test case labels when available
      const existingLabels = new Set(
        Array.from(newCircuit.components.values()).filter(c => c.id !== comp.id).map(c => c.label)
      );
      const expected = getExpectedLabels(currentLevel);

      if (type === 'INPUT') {
        // Assign first unused expected input label
        const nextLabel = expected.inputs.find(l => !existingLabels.has(l));
        comp.label = nextLabel ?? `In${Array.from(newCircuit.components.values()).filter(c => c.type === 'INPUT').length}`;
      } else if (type === 'OUTPUT') {
        // Assign first unused expected output label
        const nextLabel = expected.outputs.find(l => !existingLabels.has(l));
        comp.label = nextLabel ?? `Out${Array.from(newCircuit.components.values()).filter(c => c.type === 'OUTPUT').length}`;
      } else {
        const def = COMPONENT_DEFS[type];
        if (def) {
          const count = Array.from(newCircuit.components.values()).filter(c => c.type === type).length;
          comp.label = `${type}${count > 1 ? count : ''}`;
        }
      }
      return newCircuit;
    });
  }, [currentLevel]);

  const handleDeleteComponent = useCallback((compId: string) => {
    setCircuit(prev => {
      const newCircuit = { ...prev, components: new Map(prev.components), wires: new Map(prev.wires) };
      removeComponent(newCircuit, compId);
      return newCircuit;
    });
    if (selectedComponent === compId) setSelectedComponent(null);
  }, [selectedComponent]);

  const handleDeleteWire = useCallback((wireId: string) => {
    setCircuit(prev => {
      const newCircuit = { ...prev, components: new Map(prev.components), wires: new Map(prev.wires) };
      removeWire(newCircuit, wireId);
      return newCircuit;
    });
  }, []);

  const handleRenameComponent = useCallback((compId: string, newLabel: string) => {
    setCircuit(prev => {
      const newCircuit = { ...prev, components: new Map(prev.components), wires: new Map(prev.wires) };
      const comp = newCircuit.components.get(compId);
      if (comp) comp.label = newLabel.trim() || comp.label;
      return newCircuit;
    });
    setEditingLabel(null);
    setEditingLabelText('');
  }, []);

  const handleToggleInput = useCallback((compId: string) => {
    setCircuit(prev => {
      const newCircuit = { ...prev, components: new Map(prev.components), wires: new Map(prev.wires) };
      const comp = newCircuit.components.get(compId);
      if (comp && comp.type === 'INPUT') {
        const current = (comp.state.value ?? 0) as Signal;
        comp.state = { value: (current === 0 ? 1 : 0) as Signal };
        // Run one tick to propagate
        simulateTick(newCircuit);
      }
      return newCircuit;
    });
  }, []);

  const handleStepSim = useCallback(() => {
    setCircuit(prev => {
      const newCircuit = { ...prev, components: new Map(prev.components), wires: new Map(prev.wires) };
      simulateTick(newCircuit);
      return newCircuit;
    });
  }, []);

  const handleResetCircuit = useCallback(() => {
    setCircuit(prev => {
      const newCircuit = { ...prev, components: new Map(prev.components), wires: new Map(prev.wires), tick: 0 };
      newCircuit.components.forEach(comp => {
        if (comp.type !== 'ROM_16x8') comp.state = {};
      });
      return newCircuit;
    });
  }, []);

  // ==========================================================================
  // WIRING
  // ==========================================================================

  const handlePinClick = useCallback((compId: string, pinId: string, isOutput: boolean) => {
    if (toolMode !== 'wire') return;

    if (!wiringState.active) {
      if (isOutput) {
        setWiringState({ active: true, fromComponent: compId, fromPin: pinId, mouseX: 0, mouseY: 0 });
      }
    } else {
      if (!isOutput && wiringState.fromComponent && wiringState.fromPin) {
        setCircuit(prev => {
          const newCircuit = { ...prev, components: new Map(prev.components), wires: new Map(prev.wires) };
          addWire(newCircuit, wiringState.fromComponent!, wiringState.fromPin!, compId, pinId);
          return newCircuit;
        });
      }
      setWiringState({ active: false, fromComponent: null, fromPin: null, mouseX: 0, mouseY: 0 });
    }
  }, [toolMode, wiringState]);

  // ==========================================================================
  // TEST RUNNER
  // ==========================================================================

  const runTests = useCallback(() => {
    if (!currentLevel) return;
    const results: Array<{ passed: boolean; description: string; details?: string }> = [];

    for (const test of currentLevel.testCases) {
      // Deep-clone the circuit so simulation doesn't mutate the live circuit
      const testCircuit = deepCloneCircuit(circuit);

      // Reset all component states (except ROM which holds pre-programmed data)
      testCircuit.components.forEach(comp => {
        if (comp.type !== 'ROM_16x8') comp.state = {};
      });

      // Set inputs by matching component label exactly
      for (const [label, value] of Object.entries(test.inputs)) {
        for (const comp of testCircuit.components.values()) {
          if (comp.label === label) {
            comp.state = { value: value as Signal };
          }
        }
      }

      // Run simulation for enough ticks to propagate through any depth of circuit
      simulateMultiple(testCircuit, 10);

      // Check outputs by matching component label exactly
      let passed = true;
      let details = '';
      let outputsChecked = 0;
      for (const [label, expected] of Object.entries(test.expectedOutputs)) {
        let found = false;
        for (const comp of testCircuit.components.values()) {
          if (comp.label === label) {
            found = true;
            outputsChecked++;
            const actual = (comp.state.value ?? 0) as number;
            if (actual !== expected) {
              passed = false;
              details += `${label}: expected ${expected}, got ${actual}. `;
            }
          }
        }
        if (!found) {
          passed = false;
          details += `No component labeled "${label}" found. `;
        }
      }

      // If there are expected outputs but none were checked, the test fails
      if (Object.keys(test.expectedOutputs).length > 0 && outputsChecked === 0) {
        passed = false;
        details += 'No matching labeled components found for output checks. ';
      }

      results.push({
        passed,
        description: test.description ?? `Test: ${JSON.stringify(test.inputs)} -> ${JSON.stringify(test.expectedOutputs)}`,
        details: details || undefined,
      });
    }

    setTestResults(results);

    // Auto-switch to tests panel so the user can see results
    setSidePanel('tests');

    if (currentLevel.testCases.length > 0 && results.every(r => r.passed)) {
      setTimeout(() => completeLevel(currentLevel), 1500);
    }
  }, [circuit, currentLevel, completeLevel]);

  // ==========================================================================
  // CODE EXECUTION
  // ==========================================================================

  const handleAssembleAndRun = useCallback(() => {
    const result = assemble(codeText);
    setAssemblyErrors(result.errors);

    if (result.errors.length === 0) {
      const cpu = createCPU();
      loadProgram(cpu, result.program);
      setCpuState(cpu);
      setExecutionHistory([{ ...cpu }]);
      setCurrentPCHighlight(0);
      setIsRunningCode(false);
    }
  }, [codeText]);

  const handleStepCode = useCallback(() => {
    if (cpuState.halted) return;
    const next = cpuStep(cpuState);
    setCpuState(next);
    setExecutionHistory(prev => [...prev, { ...next }]);
    setCurrentPCHighlight(next.pc);
  }, [cpuState]);

  const handleRunCode = useCallback(() => {
    const result = cpuRun(cpuState, 1000);
    setCpuState(result);
    setExecutionHistory(prev => [...prev, { ...result }]);
    setCurrentPCHighlight(result.pc);

    // Check if we should complete the level
    if (currentLevel && currentLevel.testCases.length > 0) {
      let allPassed = true;
      for (const test of currentLevel.testCases) {
        for (const [label, expected] of Object.entries(test.expectedOutputs)) {
          if (label.startsWith('R')) {
            const regIdx = parseInt(label[1]);
            if (result.registers[regIdx] !== expected) allPassed = false;
          }
        }
      }
      if (allPassed) {
        setTestResults(currentLevel.testCases.map(t => ({ passed: true, description: t.description ?? 'Test passed' })));
        setTimeout(() => completeLevel(currentLevel), 1000);
      }
    }
  }, [cpuState, currentLevel, completeLevel]);

  const handleResetCode = useCallback(() => {
    const result = assemble(codeText);
    if (result.errors.length === 0) {
      const cpu = createCPU();
      loadProgram(cpu, result.program);
      setCpuState(cpu);
      setExecutionHistory([{ ...cpu }]);
      setCurrentPCHighlight(0);
    }
  }, [codeText]);

  // ==========================================================================
  // COMPONENT PALETTE DATA
  // ==========================================================================

  const availableComponents = useMemo(() => {
    if (!currentLevel) return [];
    return currentLevel.availableComponents
      .map(type => COMPONENT_DEFS[type])
      .filter(Boolean) as ComponentDef[];
  }, [currentLevel]);

  const componentsByCategory = useMemo(() => {
    const cats = new Map<string, ComponentDef[]>();
    for (const def of availableComponents) {
      const list = cats.get(def.category) || [];
      list.push(def);
      cats.set(def.category, list);
    }
    return cats;
  }, [availableComponents]);

  const rank = useMemo(() => getRank(progress.xp), [progress.xp]);

  // ==========================================================================
  // CANVAS MOUSE HANDLERS
  // ==========================================================================

  const handleCanvasMouseDown = useCallback((e: React.MouseEvent) => {
    if (toolMode === 'select') {
      // Check if clicking on a component
      const svg = canvasRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const x = (e.clientX - rect.left - canvas.offsetX) / canvas.zoom;
      const y = (e.clientY - rect.top - canvas.offsetY) / canvas.zoom;

      for (const [id, comp] of circuit.components) {
        if (x >= comp.x && x <= comp.x + COMPONENT_WIDTH && y >= comp.y && y <= comp.y + COMPONENT_HEIGHT) {
          setSelectedComponent(id);
          setDragState({ isDragging: true, componentId: id, startX: x - comp.x, startY: y - comp.y });
          return;
        }
      }
      setSelectedComponent(null);
    }
  }, [toolMode, canvas, circuit.components]);

  const handleCanvasMouseMove = useCallback((e: React.MouseEvent) => {
    if (dragState?.isDragging && dragState.componentId) {
      const svg = canvasRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const x = (e.clientX - rect.left - canvas.offsetX) / canvas.zoom;
      const y = (e.clientY - rect.top - canvas.offsetY) / canvas.zoom;
      const newX = snapToGrid(x - dragState.startX);
      const newY = snapToGrid(y - dragState.startY);

      setCircuit(prev => {
        const newCircuit = { ...prev, components: new Map(prev.components), wires: new Map(prev.wires) };
        const comp = newCircuit.components.get(dragState.componentId!);
        if (comp) {
          comp.x = Math.max(0, newX);
          comp.y = Math.max(0, newY);
        }
        return newCircuit;
      });
    }

    if (wiringState.active) {
      const svg = canvasRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      setWiringState(prev => ({
        ...prev,
        mouseX: (e.clientX - rect.left - canvas.offsetX) / canvas.zoom,
        mouseY: (e.clientY - rect.top - canvas.offsetY) / canvas.zoom,
      }));
    }
  }, [dragState, canvas, wiringState.active]);

  const handleCanvasMouseUp = useCallback(() => {
    if (dragState?.isDragging) {
      setDragState(null);
    }
  }, [dragState]);

  // ==========================================================================
  // RENDER: MAIN MENU
  // ==========================================================================

  const renderMenu = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="min-h-screen bg-zinc-100 flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* Background circuit pattern */}
      <div className="absolute inset-0 opacity-[0.03]">
        <svg width="100%" height="100%">
          <pattern id="circuit" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
            <circle cx="30" cy="30" r="2" fill="#18181b" />
            <line x1="0" y1="30" x2="28" y2="30" stroke="#18181b" strokeWidth="1" />
            <line x1="32" y1="30" x2="60" y2="30" stroke="#18181b" strokeWidth="1" />
            <line x1="30" y1="0" x2="30" y2="28" stroke="#18181b" strokeWidth="1" />
            <line x1="30" y1="32" x2="30" y2="60" stroke="#18181b" strokeWidth="1" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#circuit)" />
        </svg>
      </div>

      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }} className="text-center z-10">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Cpu size={48} className="text-zinc-900" />
        </div>
        <h1 className="text-7xl font-extrabold text-zinc-900 mb-2 tracking-tighter">
          CHIP<span className="text-zinc-400">BUILDER</span>
        </h1>
        <p className="text-xl text-zinc-500 font-medium mb-2">From Gates to CPUs</p>
        <p className="text-sm text-zinc-500 max-w-md mx-auto">
          Build a computer from scratch. Start with logic gates, design circuits,
          construct a CPU, and write programs that run on your creation.
        </p>
      </motion.div>

      <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }} className="mt-10 z-10 flex flex-col items-center gap-4">
        <button onClick={() => setGamePhase('chapter_select')}
          className="rounded-md bg-zinc-900 px-12 py-4 text-xl font-semibold text-white shadow-sm hover:bg-zinc-800 transition-colors duration-200 active:scale-95">
          Start Building
        </button>

        {progress.xp > 0 && (
          <div className="text-center mt-4">
            <div className="text-zinc-900 font-bold text-sm">{rank.title}</div>
            <div className="text-zinc-500 text-xs">{progress.xp} XP - {progress.completedLevels.size} levels completed</div>
          </div>
        )}
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
        className="mt-16 z-10 grid grid-cols-4 gap-8 max-w-2xl">
        {[
          { icon: Zap, label: 'Logic Gates', desc: 'AND, OR, NOT' },
          { icon: GitBranch, label: 'Circuits', desc: 'Adders, MUX' },
          { icon: Cpu, label: 'CPU Design', desc: 'ALU, Registers' },
          { icon: Code, label: 'Programming', desc: 'Assembly, Machine Code' },
        ].map((item, i) => (
          <div key={i} className="text-center">
            <item.icon size={28} className="mx-auto text-zinc-400 mb-2" />
            <div className="text-xs text-zinc-700 font-bold uppercase tracking-wider">{item.label}</div>
            <div className="text-[10px] text-zinc-500">{item.desc}</div>
          </div>
        ))}
      </motion.div>
    </motion.div>
  );

  // ==========================================================================
  // RENDER: CHAPTER SELECT
  // ==========================================================================

  const renderChapterSelect = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="min-h-screen bg-zinc-50 p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button onClick={() => setGamePhase('menu')}
            className="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 transition-colors">
            <ChevronLeft size={20} /> Back
          </button>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-zinc-900 font-bold text-sm">{rank.title}</div>
              <div className="text-zinc-500 text-xs">{progress.xp} XP</div>
            </div>
            <div className="w-10 h-10 rounded-full bg-zinc-200 flex items-center justify-center">
              <Star size={20} className="text-zinc-500" />
            </div>
          </div>
        </div>

        <h2 className="text-4xl font-extrabold text-zinc-900 mb-2 tracking-tight">Chapters</h2>
        <p className="text-zinc-500 mb-8">Your journey from logic gates to a working CPU</p>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-xs text-zinc-500 mb-1 font-bold">
            <span>Overall Progress</span>
            <span>{progress.completedLevels.size} / {getAllLevels().length} levels</span>
          </div>
          <div className="h-2 bg-zinc-200 rounded-full overflow-hidden">
            <motion.div className="h-full bg-zinc-900"
              initial={{ width: 0 }}
              animate={{ width: `${(progress.completedLevels.size / getAllLevels().length) * 100}%` }}
              transition={{ duration: 0.8 }} />
          </div>
        </div>

        {/* Chapter Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CHAPTERS.map((chapter, idx) => {
            const Icon = CHAPTER_ICONS[chapter.icon] ?? Zap;
            const isUnlocked = idx === 0 || chapter.levels.some(l => isLevelUnlocked(l.id, progress.completedLevels));
            const completedInChapter = chapter.levels.filter(l => progress.completedLevels.has(l.id)).length;
            const allComplete = completedInChapter === chapter.levels.length;

            return (
              <motion.button key={chapter.id}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                onClick={() => {
                  if (isUnlocked) {
                    setCurrentChapter(chapter);
                    setShowNarrative(true);
                  }
                }}
                disabled={!isUnlocked}
                className={`text-left p-6 rounded-xl border transition-all duration-300 ${
                  isUnlocked
                    ? allComplete
                      ? 'border-zinc-300 bg-zinc-100 hover:bg-zinc-200 hover:shadow-lg'
                      : 'border-zinc-100 bg-white hover:bg-zinc-50 hover:shadow-lg hover:-translate-y-1'
                    : 'border-zinc-100 bg-zinc-50 opacity-40 cursor-not-allowed'
                } shadow-sm`}>
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    isUnlocked
                      ? `bg-gradient-to-br ${CHAPTER_COLORS[chapter.color] ?? CHAPTER_COLORS.amber}`
                      : 'bg-zinc-200'
                  }`}>
                    {isUnlocked ? <Icon size={24} className="text-white" /> : <Lock size={24} className="text-zinc-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-zinc-400 text-xs font-bold">CH {idx + 1}</span>
                      {allComplete && <Check size={14} className="text-zinc-900" />}
                    </div>
                    <h3 className="text-lg font-bold text-zinc-900 tracking-tight truncate">{chapter.title}</h3>
                    <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{chapter.description}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <div className="flex-1 h-1 bg-zinc-200 rounded-full overflow-hidden">
                        <div className="h-full bg-zinc-900 transition-all"
                          style={{ width: `${(completedInChapter / chapter.levels.length) * 100}%` }} />
                      </div>
                      <span className="text-[10px] text-zinc-500 font-bold">{completedInChapter}/{chapter.levels.length}</span>
                    </div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Chapter Narrative Modal */}
      <AnimatePresence>
        {showNarrative && currentChapter && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowNarrative(false)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-8 max-w-2xl w-full border border-zinc-200 shadow-2xl max-h-[80vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}>
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br ${CHAPTER_COLORS[currentChapter.color]} mb-6`}>
                {React.createElement(CHAPTER_ICONS[currentChapter.icon] ?? Zap, { size: 32, className: 'text-white' })}
              </div>
              <h3 className="text-3xl font-bold text-zinc-900 tracking-tight mb-2">{currentChapter.title}</h3>
              <p className="text-zinc-500 text-sm mb-6">{currentChapter.description}</p>
              <div className="bg-zinc-50 rounded-xl p-6 mb-6 border border-zinc-200">
                <p className="text-zinc-600 text-sm leading-relaxed whitespace-pre-line">{currentChapter.narrativeIntro}</p>
              </div>

              {/* Level List */}
              <div className="space-y-2 mb-6">
                {currentChapter.levels.map((level, idx) => {
                  const unlocked = isLevelUnlocked(level.id, progress.completedLevels);
                  const completed = progress.completedLevels.has(level.id);
                  return (
                    <button key={level.id}
                      onClick={() => {
                        if (unlocked) {
                          setShowNarrative(false);
                          setGamePhase('level_briefing');
                          setCurrentLevel(level);
                        }
                      }}
                      disabled={!unlocked}
                      className={`w-full text-left p-4 rounded-xl flex items-center gap-3 transition-all ${
                        completed
                          ? 'bg-zinc-100 border border-zinc-300'
                          : unlocked
                            ? 'bg-zinc-50 hover:bg-zinc-100 border border-zinc-200'
                            : 'bg-zinc-50 border border-zinc-100 opacity-40 cursor-not-allowed'
                      }`}>
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                        completed ? 'bg-zinc-900 text-white' : unlocked ? 'bg-zinc-200 text-zinc-700' : 'bg-zinc-100 text-zinc-400'
                      }`}>
                        {completed ? <Check size={16} /> : unlocked ? idx + 1 : <Lock size={14} />}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-semibold text-zinc-900">{level.title}</div>
                        <div className="text-xs text-zinc-500">{level.subtitle}</div>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-zinc-400">
                        <Star size={12} />
                        <span>{level.xpReward} XP</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <button onClick={() => setShowNarrative(false)}
                className="w-full py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 rounded-xl font-semibold transition-colors">
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );

  // ==========================================================================
  // RENDER: LEVEL BRIEFING
  // ==========================================================================

  const renderLevelBriefing = () => {
    if (!currentLevel) return null;
    const chapter = getChapterForLevel(currentLevel.id);
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className="min-h-screen bg-zinc-50 flex items-center justify-center p-8">
        <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          className="max-w-2xl w-full">
          <button onClick={() => setGamePhase('chapter_select')}
            className="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 transition-colors mb-6">
            <ChevronLeft size={20} /> Back to Chapters
          </button>

          <div className="bg-white rounded-xl p-8 border border-zinc-100 shadow-lg">
            {chapter && (
              <div className="flex items-center gap-2 mb-4">
                <span className={`px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r ${CHAPTER_COLORS[chapter.color]} text-white`}>
                  CH {chapter.id + 1}
                </span>
                <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">
                  {currentLevel.type === 'puzzle' ? 'Puzzle' : currentLevel.type === 'sandbox' ? 'Sandbox' : currentLevel.type === 'programming' ? 'Programming' : 'Challenge'}
                </span>
              </div>
            )}

            <h2 className="text-4xl font-extrabold text-zinc-900 tracking-tight mb-1">{currentLevel.title}</h2>
            <p className="text-lg text-zinc-500 font-medium mb-6">{currentLevel.subtitle}</p>

            <div className="bg-zinc-50 rounded-xl p-6 mb-6 border border-zinc-200">
              <div className="flex items-center gap-2 mb-3">
                <BookOpen size={16} className="text-zinc-700" />
                <span className="text-xs font-bold text-zinc-700 uppercase tracking-wider">Briefing</span>
              </div>
              <p className="text-zinc-600 text-sm leading-relaxed whitespace-pre-line">{currentLevel.briefing}</p>
            </div>

            <div className="bg-zinc-50 rounded-xl p-6 mb-6 border border-zinc-200">
              <div className="flex items-center gap-2 mb-3">
                <Monitor size={16} className="text-zinc-700" />
                <span className="text-xs font-bold text-zinc-700 uppercase tracking-wider">Objective</span>
              </div>
              <p className="text-zinc-900 font-medium">{currentLevel.objective}</p>
            </div>

            <div className="bg-zinc-50 rounded-xl p-6 mb-6 border border-zinc-200">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb size={16} className="text-zinc-700" />
                <span className="text-xs font-bold text-zinc-700 uppercase tracking-wider">Key Concept</span>
              </div>
              <p className="text-zinc-600 text-sm">{currentLevel.conceptTaught}</p>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star size={16} className="text-zinc-400" />
                <span className="text-zinc-500 text-sm font-bold">{currentLevel.xpReward} XP Reward</span>
              </div>
              <button onClick={() => startLevel(currentLevel)}
                className="rounded-md bg-zinc-900 px-8 py-3 text-lg font-semibold text-white shadow-sm hover:bg-zinc-800 transition-colors duration-200 active:scale-95">
                Start Level
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    );
  };

  // ==========================================================================
  // RENDER: CIRCUIT LAB (Main circuit editor)
  // ==========================================================================

  const renderCircuitLab = () => {
    if (!currentLevel) return null;
    const components = Array.from(circuit.components.values());
    const wires = Array.from(circuit.wires.values());

    return (
      <div className="h-screen bg-zinc-100 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="bg-white border-b border-zinc-200 px-4 py-2 flex items-center justify-between shrink-0 shadow-sm">
          <div className="flex items-center gap-3">
            <button onClick={() => setGamePhase('chapter_select')}
              className="text-zinc-400 hover:text-zinc-900 transition-colors p-1">
              <ChevronLeft size={20} />
            </button>
            <div>
              <h1 className="text-sm font-bold text-zinc-900 tracking-tight">{currentLevel.title}</h1>
              <p className="text-[10px] text-zinc-500">{currentLevel.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Tool Buttons */}
            {(['select', 'wire', 'delete'] as ToolMode[]).map(mode => (
              <button key={mode} onClick={() => { setToolMode(mode); setWiringState({ active: false, fromComponent: null, fromPin: null, mouseX: 0, mouseY: 0 }); }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold uppercase tracking-wider transition-all ${
                  toolMode === mode ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900'
                }`}>
                {mode === 'select' ? 'Select' : mode === 'wire' ? 'Wire' : 'Delete'}
              </button>
            ))}

            <div className="w-px h-6 bg-zinc-200 mx-1" />

            {/* Simulation Controls */}
            <button onClick={handleStepSim} className="p-2 bg-zinc-100 hover:bg-zinc-200 rounded-md text-zinc-500 hover:text-zinc-900 transition-all"
              title="Step one tick">
              <SkipForward size={16} />
            </button>
            <button onClick={() => setIsSimulating(!isSimulating)}
              className={`p-2 rounded-md transition-all ${isSimulating ? 'bg-red-500 text-white' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-500 hover:text-zinc-900'}`}
              title={isSimulating ? 'Stop' : 'Run'}>
              {isSimulating ? <Pause size={16} /> : <Play size={16} />}
            </button>
            <button onClick={handleResetCircuit}
              className="p-2 bg-zinc-100 hover:bg-zinc-200 rounded-md text-zinc-500 hover:text-zinc-900 transition-all"
              title="Reset">
              <RotateCcw size={16} />
            </button>

            <div className="w-px h-6 bg-zinc-200 mx-1" />

            <span className="text-[10px] text-zinc-400 font-mono">TICK: {circuit.tick}</span>

            <div className="w-px h-6 bg-zinc-200 mx-1" />

            {/* Run Tests */}
            {currentLevel.testCases.length > 0 && (
              <button onClick={runTests}
                className="rounded-md bg-zinc-900 px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-zinc-800 transition-colors uppercase tracking-wider">
                Run Tests
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel: Component Palette */}
          {showComponentPalette && (
            <div className="w-56 bg-white border-r border-zinc-200 overflow-y-auto shrink-0">
              <div className="p-3">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Components</span>
                  <button onClick={() => setShowComponentPalette(false)}
                    className="text-zinc-400 hover:text-zinc-900">
                    <X size={14} />
                  </button>
                </div>

                {Array.from(componentsByCategory).map(([cat, defs]) => (
                  <div key={cat} className="mb-4">
                    <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">
                      {cat.replace('_', ' ')}
                    </div>
                    <div className="space-y-1">
                      {defs.map(def => (
                        <button key={def.type}
                          onClick={() => handleAddComponent(def.type)}
                          className="w-full text-left px-3 py-2 bg-zinc-50 hover:bg-zinc-100 rounded-lg transition-all group border border-zinc-100 hover:border-zinc-200">
                          <div className="text-xs font-semibold text-zinc-700 group-hover:text-zinc-900">{def.label}</div>
                          <div className="text-[10px] text-zinc-400 truncate">{def.description}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Canvas */}
          <div className="flex-1 relative">
            {!showComponentPalette && (
              <button onClick={() => setShowComponentPalette(true)}
                className="absolute top-3 left-3 z-20 p-2 bg-white/90 backdrop-blur-sm hover:bg-white rounded-md text-zinc-500 hover:text-zinc-900 shadow-md border border-zinc-200">
                <Menu size={16} />
              </button>
            )}

            <svg ref={canvasRef}
              className="w-full h-full"
              style={{ background: '#0a0a0a', cursor: toolMode === 'wire' ? 'crosshair' : toolMode === 'delete' ? 'not-allowed' : 'default' }}
              onMouseDown={handleCanvasMouseDown}
              onMouseMove={handleCanvasMouseMove}
              onMouseUp={handleCanvasMouseUp}>
              {/* Grid */}
              <defs>
                <pattern id="grid" width={GRID_SIZE} height={GRID_SIZE} patternUnits="userSpaceOnUse">
                  <circle cx={GRID_SIZE / 2} cy={GRID_SIZE / 2} r={0.5} fill="#1f2937" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />

              <g transform={`translate(${canvas.offsetX}, ${canvas.offsetY}) scale(${canvas.zoom})`}>
                {/* Wires */}
                {wires.map(wire => {
                  const fromComp = circuit.components.get(wire.fromComponent);
                  const toComp = circuit.components.get(wire.toComponent);
                  if (!fromComp || !toComp) return null;

                  const fromDef = COMPONENT_DEFS[fromComp.type];
                  const toDef = COMPONENT_DEFS[toComp.type];
                  if (!fromDef || !toDef) return null;

                  const fromPinDef = fromDef.pins.find(p => p.id === wire.fromPin);
                  const toPinDef = toDef.pins.find(p => p.id === wire.toPin);
                  if (!fromPinDef || !toPinDef) return null;

                  const x1 = fromComp.x + fromPinDef.x * COMPONENT_WIDTH;
                  const y1 = fromComp.y + fromPinDef.y * COMPONENT_HEIGHT;
                  const x2 = toComp.x + toPinDef.x * COMPONENT_WIDTH;
                  const y2 = toComp.y + toPinDef.y * COMPONENT_HEIGHT;

                  const midX = (x1 + x2) / 2;

                  return (
                    <g key={wire.id}
                      onClick={() => { if (toolMode === 'delete') handleDeleteWire(wire.id); }}
                      className={toolMode === 'delete' ? 'cursor-pointer' : ''}>
                      {/* Wire glow */}
                      {wire.active && (
                        <path d={`M${x1},${y1} C${midX},${y1} ${midX},${y2} ${x2},${y2}`}
                          fill="none" stroke="#10b981" strokeWidth={4} opacity={0.3} />
                      )}
                      <path d={`M${x1},${y1} C${midX},${y1} ${midX},${y2} ${x2},${y2}`}
                        fill="none" stroke={wire.active ? '#10b981' : '#374151'} strokeWidth={2} />
                      {/* Signal label */}
                      {wire.signal.length <= 1 && (
                        <text x={midX} y={(y1 + y2) / 2 - 8}
                          textAnchor="middle" fill={wire.active ? '#10b981' : '#4b5563'}
                          fontSize={9} fontFamily="monospace" fontWeight="bold">
                          {wire.signal[0] ?? 0}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Wiring in progress */}
                {wiringState.active && wiringState.fromComponent && (
                  (() => {
                    const fromComp = circuit.components.get(wiringState.fromComponent!);
                    if (!fromComp) return null;
                    const fromDef = COMPONENT_DEFS[fromComp.type];
                    if (!fromDef) return null;
                    const fromPinDef = fromDef.pins.find(p => p.id === wiringState.fromPin);
                    if (!fromPinDef) return null;
                    const x1 = fromComp.x + fromPinDef.x * COMPONENT_WIDTH;
                    const y1 = fromComp.y + fromPinDef.y * COMPONENT_HEIGHT;
                    return (
                      <line x1={x1} y1={y1} x2={wiringState.mouseX} y2={wiringState.mouseY}
                        stroke="#10b981" strokeWidth={2} strokeDasharray="5,5" opacity={0.7} />
                    );
                  })()
                )}

                {/* Components */}
                {components.map(comp => {
                  const def = COMPONENT_DEFS[comp.type];
                  if (!def) return null;
                  const isSelected = selectedComponent === comp.id;
                  const isActive = comp.type === 'INPUT' ? (comp.state.value === 1) :
                    comp.type === 'OUTPUT' ? (comp.state.value === 1) :
                      comp.type === 'CLOCK' ? (comp.state.value === 1) : false;

                  return (
                    <g key={comp.id} transform={`translate(${comp.x}, ${comp.y})`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (toolMode === 'delete') {
                          handleDeleteComponent(comp.id);
                        } else if (toolMode === 'select') {
                          setSelectedComponent(comp.id);
                          setSidePanel('info');
                          if (comp.type === 'INPUT') {
                            handleToggleInput(comp.id);
                          }
                        }
                      }}>
                      {/* Selection highlight */}
                      {isSelected && (
                        <rect x={-3} y={-3} width={COMPONENT_WIDTH + 6} height={COMPONENT_HEIGHT + 6}
                          rx={10} fill="none" stroke="#10b981" strokeWidth={2} strokeDasharray="4,4" />
                      )}

                      {/* Component body */}
                      <GateShape type={comp.type} width={COMPONENT_WIDTH} height={COMPONENT_HEIGHT} active={isActive} />

                      {/* Label */}
                      {comp.label && (
                        <text x={COMPONENT_WIDTH / 2} y={-6}
                          textAnchor="middle" fill="#9ca3af" fontSize={9} fontFamily="monospace" fontWeight="bold">
                          {comp.label}
                        </text>
                      )}

                      {/* Pins */}
                      {def.pins.map(pin => {
                        const px = pin.x * COMPONENT_WIDTH;
                        const py = pin.y * COMPONENT_HEIGHT;
                        const isOutput = pin.direction === 'output';
                        return (
                          <g key={pin.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              handlePinClick(comp.id, pin.id, isOutput);
                            }}
                            className="cursor-pointer">
                            <circle cx={px} cy={py} r={PIN_RADIUS}
                              fill={isOutput ? '#10b981' : '#3b82f6'}
                              stroke="#fff" strokeWidth={1.5}
                              opacity={toolMode === 'wire' ? 1 : 0.6} />
                            <text x={px + (isOutput ? -10 : 10)} y={py + 3}
                              textAnchor={isOutput ? 'end' : 'start'}
                              fill="#6b7280" fontSize={7} fontFamily="monospace">
                              {pin.label}
                            </text>
                          </g>
                        );
                      })}

                      {/* State indicator for INPUT */}
                      {comp.type === 'INPUT' && (
                        <text x={COMPONENT_WIDTH / 2} y={COMPONENT_HEIGHT + 14}
                          textAnchor="middle" fill={isActive ? '#10b981' : '#4b5563'}
                          fontSize={12} fontFamily="monospace" fontWeight="bold">
                          {isActive ? '1' : '0'}
                        </text>
                      )}

                      {/* State indicator for OUTPUT */}
                      {comp.type === 'OUTPUT' && (
                        <circle cx={COMPONENT_WIDTH / 2} cy={COMPONENT_HEIGHT + 12} r={6}
                          fill={isActive ? '#10b981' : '#1f2937'} stroke="#374151" strokeWidth={1} />
                      )}
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>

          {/* Right Panel */}
          <div className="w-64 bg-white border-l border-zinc-200 overflow-y-auto shrink-0">
            <div className="p-3">
              {/* Panel Tabs */}
              <div className="flex gap-1 mb-3">
                {(['info', 'tests'] as const).map(tab => (
                  <button key={tab} onClick={() => setSidePanel(tab)}
                    className={`flex-1 px-2 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${
                      sidePanel === tab ? 'bg-zinc-900 text-white' : 'text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100'
                    }`}>
                    {tab}
                  </button>
                ))}
              </div>

              {/* Info Panel */}
              {sidePanel === 'info' && (
                <div className="space-y-4">
                  {/* Selected Component Editor */}
                  {selectedComponent && (() => {
                    const comp = circuit.components.get(selectedComponent);
                    if (!comp) return null;
                    const def = COMPONENT_DEFS[comp.type];
                    return (
                      <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-300">
                        <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider mb-2">Selected Component</h4>
                        <div className="text-sm text-zinc-900 font-semibold mb-1">{def?.label ?? comp.type}</div>
                        <div className="text-[10px] text-zinc-500 mb-3">{def?.description}</div>
                        {/* Label Editor */}
                        <div className="mb-2">
                          <label className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Label</label>
                          {editingLabel === selectedComponent ? (
                            <div className="flex gap-1 mt-1">
                              <input
                                type="text"
                                value={editingLabelText}
                                onChange={e => setEditingLabelText(e.target.value)}
                                onKeyDown={e => { if (e.key === 'Enter') handleRenameComponent(selectedComponent, editingLabelText); if (e.key === 'Escape') setEditingLabel(null); }}
                                autoFocus
                                className="flex-1 px-2 py-1 bg-white text-zinc-900 text-xs rounded-md border border-zinc-300 focus:ring-2 focus:ring-zinc-900 focus:outline-none font-mono"
                              />
                              <button onClick={() => handleRenameComponent(selectedComponent, editingLabelText)}
                                className="px-2 py-1 bg-zinc-900 text-white rounded-md text-xs font-bold">OK</button>
                            </div>
                          ) : (
                            <button
                              onClick={() => { setEditingLabel(selectedComponent); setEditingLabelText(comp.label ?? ''); }}
                              className="mt-1 w-full text-left px-2 py-1 bg-white text-zinc-900 text-xs rounded-md border border-zinc-200 hover:border-zinc-400 font-mono">
                              {comp.label || '(click to set)'} <span className="text-zinc-400 ml-1">edit</span>
                            </button>
                          )}
                        </div>
                        {/* Toggle for INPUT */}
                        {comp.type === 'INPUT' && (
                          <button onClick={() => handleToggleInput(selectedComponent)}
                            className={`w-full mt-2 py-1.5 rounded-md text-xs font-bold transition-all ${
                              comp.state.value === 1 ? 'bg-zinc-900 text-white' : 'bg-zinc-200 text-zinc-600'
                            }`}>
                            Value: {comp.state.value === 1 ? '1 (ON)' : '0 (OFF)'} - Click to toggle
                          </button>
                        )}
                      </div>
                    );
                  })()}

                  {/* Expected Labels Guide */}
                  {(() => {
                    const expected = getExpectedLabels(currentLevel);
                    if (expected.inputs.length === 0 && expected.outputs.length === 0) return null;
                    return (
                      <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-200">
                        <h4 className="text-xs font-bold text-zinc-700 uppercase tracking-wider mb-2">Required Labels</h4>
                        <p className="text-[10px] text-zinc-400 mb-2">Tests look for components with these exact labels:</p>
                        {expected.inputs.length > 0 && (
                          <div className="mb-1">
                            <span className="text-[10px] text-zinc-400 font-bold">Inputs: </span>
                            {expected.inputs.map(l => (
                              <span key={l} className="inline-block px-1.5 py-0.5 bg-zinc-200 text-zinc-700 rounded text-[10px] font-mono font-bold mr-1">{l}</span>
                            ))}
                          </div>
                        )}
                        {expected.outputs.length > 0 && (
                          <div>
                            <span className="text-[10px] text-zinc-400 font-bold">Outputs: </span>
                            {expected.outputs.map(l => (
                              <span key={l} className="inline-block px-1.5 py-0.5 bg-zinc-900 text-white rounded text-[10px] font-mono font-bold mr-1">{l}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-100">
                    <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Objective</h4>
                    <p className="text-sm text-zinc-700">{currentLevel.objective}</p>
                  </div>
                  <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-100">
                    <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Concept</h4>
                    <p className="text-xs text-zinc-500">{currentLevel.conceptTaught}</p>
                  </div>
                  {currentLevel.hints.length > 0 && (
                    <div>
                      <button onClick={() => { setShowHint(true); setHintIndex(Math.min(hintIndex, currentLevel.hints.length - 1)); }}
                        className="w-full px-4 py-2 bg-yellow-300/20 hover:bg-yellow-300/30 text-yellow-800 rounded-xl text-xs font-bold transition-all flex items-center gap-2 justify-center border border-yellow-300/30">
                        <Lightbulb size={14} /> Show Hint
                      </button>
                      {showHint && hintIndex < currentLevel.hints.length && (
                        <div className="mt-2 bg-yellow-50 rounded-xl p-3 border border-yellow-200">
                          <p className="text-xs text-yellow-800">{currentLevel.hints[hintIndex].text}</p>
                          {hintIndex < currentLevel.hints.length - 1 && (
                            <button onClick={() => setHintIndex(hintIndex + 1)}
                              className="mt-2 text-[10px] text-yellow-700 hover:underline">Next hint</button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                  <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-100">
                    <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Circuit Stats</h4>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-400">Components</span>
                        <span className="text-zinc-900 font-mono">{circuit.components.size}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-400">Wires</span>
                        <span className="text-zinc-900 font-mono">{circuit.wires.size}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-400">Ticks</span>
                        <span className="text-zinc-900 font-mono">{circuit.tick}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tests Panel */}
              {sidePanel === 'tests' && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                    Test Cases ({currentLevel.testCases.length})
                  </h4>
                  {currentLevel.testCases.map((test, i) => {
                    const result = testResults[i];
                    return (
                      <div key={i} className={`p-3 rounded-xl border ${
                        result
                          ? result.passed
                            ? 'bg-green-50 border-green-200'
                            : 'bg-red-50 border-red-200'
                          : 'bg-zinc-50 border-zinc-200'
                      }`}>
                        <div className="flex items-center gap-2">
                          {result && (
                            result.passed
                              ? <Check size={14} className="text-green-700" />
                              : <X size={14} className="text-red-700" />
                          )}
                          <span className="text-xs text-zinc-700">{test.description ?? `Test ${i + 1}`}</span>
                        </div>
                        {result?.details && (
                          <p className="text-[10px] text-red-600 mt-1">{result.details}</p>
                        )}
                      </div>
                    );
                  })}

                  {testResults.length > 0 && (
                    <div className={`p-3 rounded-xl text-center text-sm font-bold ${
                      testResults.every(r => r.passed)
                        ? 'bg-green-50 text-green-800 border border-green-200'
                        : 'bg-red-50 text-red-800 border border-red-200'
                    }`}>
                      {testResults.every(r => r.passed)
                        ? `All ${testResults.length} tests passed!`
                        : `${testResults.filter(r => r.passed).length}/${testResults.length} tests passed`
                      }
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tutorial Overlay */}
        <AnimatePresence>
          {showTutorial && currentLevel.tutorialSteps && tutorialStep < currentLevel.tutorialSteps.length && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
              className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-white/95 backdrop-blur-md rounded-2xl p-6 max-w-lg shadow-2xl border border-zinc-200">
              <p className="text-sm text-zinc-700 mb-4">{currentLevel.tutorialSteps[tutorialStep]}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-zinc-400">{tutorialStep + 1} / {currentLevel.tutorialSteps.length}</span>
                <div className="flex gap-2">
                  <button onClick={() => setShowTutorial(false)}
                    className="px-4 py-1.5 text-xs text-zinc-500 hover:text-zinc-900 transition-colors">Skip</button>
                  <button onClick={() => {
                    if (tutorialStep < currentLevel.tutorialSteps!.length - 1) setTutorialStep(tutorialStep + 1);
                    else setShowTutorial(false);
                  }}
                    className="px-4 py-1.5 bg-zinc-900 text-white rounded-md text-xs font-semibold hover:bg-zinc-800 transition-colors">
                    {tutorialStep < currentLevel.tutorialSteps!.length - 1 ? 'Next' : 'Got it!'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  // ==========================================================================
  // RENDER: CODE LAB (Programming levels)
  // ==========================================================================

  const renderCodeLab = () => {
    if (!currentLevel) return null;

    const disassembled = cpuState.memory.slice(0, 32).some(b => b !== 0)
      ? disassemble(cpuState.memory.slice(0, 32).filter((_, i) => i < 32))
      : [];

    return (
      <div className="h-screen bg-zinc-100 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="bg-white border-b border-zinc-200 px-4 py-2 flex items-center justify-between shrink-0 shadow-sm">
          <div className="flex items-center gap-3">
            <button onClick={() => setGamePhase('chapter_select')}
              className="text-zinc-400 hover:text-zinc-900 transition-colors p-1">
              <ChevronLeft size={20} />
            </button>
            <div>
              <h1 className="text-sm font-bold text-zinc-900 tracking-tight">{currentLevel.title}</h1>
              <p className="text-[10px] text-zinc-500">{currentLevel.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={handleAssembleAndRun}
              className="px-4 py-1.5 bg-zinc-200 hover:bg-zinc-300 text-zinc-900 font-semibold rounded-md text-xs transition-all">
              Assemble
            </button>
            <button onClick={handleStepCode}
              className="p-2 bg-zinc-100 hover:bg-zinc-200 rounded-md text-zinc-500 hover:text-zinc-900 transition-all"
              title="Step one instruction" disabled={cpuState.halted}>
              <SkipForward size={16} />
            </button>
            <button onClick={handleRunCode}
              className="rounded-md bg-zinc-900 px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-zinc-800 transition-colors"
              disabled={cpuState.halted}>
              Run All
            </button>
            <button onClick={handleResetCode}
              className="p-2 bg-zinc-100 hover:bg-zinc-200 rounded-md text-zinc-500 hover:text-zinc-900 transition-all">
              <RotateCcw size={16} />
            </button>
            {cpuState.halted && (
              <span className="px-3 py-1 bg-red-50 text-red-700 rounded-md text-xs font-bold border border-red-200">HALTED</span>
            )}
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Code Editor */}
          <div className="flex-1 flex flex-col border-r border-zinc-200">
            <div className="px-4 py-2 bg-white border-b border-zinc-200">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                <Terminal size={12} /> Assembly Editor
              </span>
            </div>
            <div className="flex-1 relative">
              <textarea
                value={codeText}
                onChange={e => setCodeText(e.target.value)}
                className="w-full h-full bg-zinc-50 text-zinc-900 font-mono text-sm p-4 resize-none focus:outline-none leading-6 ring-0 border-0"
                spellCheck={false}
                placeholder={`; Write your assembly code here
; Example:
;   MOV R0, 5
;   MOV R1, 3
;   ADD R0, R1
;   HALT`}
              />
            </div>
            {assemblyErrors.length > 0 && (
              <div className="bg-red-50 border-t border-red-200 p-3 max-h-32 overflow-y-auto">
                {assemblyErrors.map((err, i) => (
                  <div key={i} className="text-xs text-red-700 flex items-center gap-2">
                    <X size={12} /> {err}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Panel: CPU State */}
          <div className="w-72 bg-white overflow-y-auto shrink-0">
            <div className="p-4 space-y-4">
              {/* Registers */}
              <div>
                <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">Registers</h4>
                <div className="grid grid-cols-2 gap-2">
                  {cpuState.registers.map((val, i) => (
                    <div key={i} className="bg-zinc-50 rounded-lg p-2 border border-zinc-100">
                      <div className="text-[10px] text-zinc-400 font-mono">R{i}</div>
                      <div className="text-lg font-bold text-zinc-900 font-mono">{val}</div>
                      <div className="text-[9px] text-zinc-400 font-mono">0x{val.toString(16).padStart(2, '0').toUpperCase()}</div>
                      <div className="text-[9px] text-zinc-300 font-mono">{val.toString(2).padStart(8, '0')}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Flags */}
              <div>
                <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">Flags</h4>
                <div className="flex gap-2">
                  {[
                    { label: 'Z', active: cpuState.flags.zero },
                    { label: 'C', active: cpuState.flags.carry },
                    { label: 'N', active: cpuState.flags.negative },
                  ].map(flag => (
                    <div key={flag.label}
                      className={`flex-1 text-center py-2 rounded-md font-mono text-xs font-bold ${
                        flag.active ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-400'
                      }`}>
                      {flag.label}
                    </div>
                  ))}
                </div>
              </div>

              {/* Program Counter */}
              <div className="bg-zinc-50 rounded-lg p-3 border border-zinc-100">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-zinc-400 font-bold uppercase">PC</span>
                  <span className="text-lg font-bold text-zinc-900 font-mono">{cpuState.pc}</span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[10px] text-zinc-400 font-bold uppercase">Cycles</span>
                  <span className="text-sm font-bold text-zinc-500 font-mono">{cpuState.cycles}</span>
                </div>
              </div>

              {/* Disassembly View */}
              {disassembled.length > 0 && (
                <div>
                  <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">Machine Code</h4>
                  <div className="bg-zinc-50 rounded-lg p-2 max-h-48 overflow-y-auto font-mono text-xs border border-zinc-100">
                    {disassembled.map((line, i) => {
                      const addr = parseInt(line.split(':')[0]);
                      const isCurrentPC = addr === currentPCHighlight;
                      return (
                        <div key={i} className={`px-2 py-0.5 rounded ${isCurrentPC ? 'bg-zinc-200 text-zinc-900 font-bold' : 'text-zinc-500'}`}>
                          {line}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Memory View (first 16 bytes of data section) */}
              <div>
                <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">Memory [32-47]</h4>
                <div className="grid grid-cols-4 gap-1">
                  {cpuState.memory.slice(32, 48).map((val, i) => (
                    <div key={i} className="bg-zinc-50 rounded px-1.5 py-1 text-center border border-zinc-100">
                      <div className="text-[8px] text-zinc-400">{32 + i}</div>
                      <div className="text-xs font-mono text-zinc-700">{val}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Level Info */}
              <div className="bg-zinc-50 rounded-xl p-3 border border-zinc-100">
                <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">Objective</h4>
                <p className="text-xs text-zinc-500">{currentLevel.objective}</p>
              </div>

              {/* Hints */}
              {currentLevel.hints.length > 0 && (
                <button onClick={() => { setShowHint(!showHint); setHintIndex(0); }}
                  className="w-full px-4 py-2 bg-yellow-50 hover:bg-yellow-100 text-yellow-800 rounded-xl text-xs font-bold transition-all flex items-center gap-2 justify-center border border-yellow-200">
                  <Lightbulb size={14} /> {showHint ? 'Hide Hints' : 'Show Hints'}
                </button>
              )}
              {showHint && currentLevel.hints.map((hint, i) => (
                <div key={i} className="bg-yellow-50 rounded-lg p-3 border border-yellow-200">
                  <p className="text-xs text-yellow-800">{hint.text}</p>
                </div>
              ))}

              {/* Test Results */}
              {testResults.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Results</h4>
                  {testResults.map((r, i) => (
                    <div key={i} className={`p-2 rounded-lg text-xs flex items-center gap-2 ${
                      r.passed ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
                    }`}>
                      {r.passed ? <Check size={12} /> : <X size={12} />}
                      {r.description}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ==========================================================================
  // RENDER: LEVEL COMPLETE
  // ==========================================================================

  const renderLevelComplete = () => {
    if (!currentLevel) return null;
    const next = getNextLevel(currentLevel.id);

    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className="min-h-screen bg-zinc-50 flex items-center justify-center p-8">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: 'spring', damping: 20 }}
          className="max-w-lg w-full bg-white rounded-xl p-8 border border-zinc-100 shadow-lg text-center">
          <motion.div initial={{ rotate: -10, scale: 0 }} animate={{ rotate: 0, scale: 1 }}
            transition={{ delay: 0.5, type: 'spring', damping: 10 }}>
            <div className="w-20 h-20 rounded-full bg-zinc-100 flex items-center justify-center mx-auto mb-6">
              <Check size={40} className="text-zinc-900" />
            </div>
          </motion.div>

          <h2 className="text-3xl font-extrabold text-zinc-900 tracking-tight mb-2">Level Complete!</h2>
          <p className="text-zinc-500 mb-6">{currentLevel.title} - {currentLevel.subtitle}</p>

          <div className="bg-zinc-50 rounded-xl p-6 mb-6 border border-zinc-200">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-2xl font-extrabold text-zinc-900">+{currentLevel.xpReward}</div>
                <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">XP Earned</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-zinc-900">{rank.title}</div>
                <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Current Rank</div>
              </div>
            </div>
          </div>

          <div className="bg-zinc-50 rounded-xl p-4 mb-6 border border-zinc-200">
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb size={14} className="text-zinc-500" />
              <span className="text-xs font-bold text-zinc-500 uppercase">What you learned</span>
            </div>
            <p className="text-sm text-zinc-600">{currentLevel.conceptTaught}</p>
          </div>

          <div className="flex gap-3">
            <button onClick={() => setGamePhase('chapter_select')}
              className="flex-1 py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 rounded-md font-semibold transition-colors">
              Back to Chapters
            </button>
            {next && (
              <button onClick={() => {
                setCurrentLevel(next);
                setGamePhase('level_briefing');
              }}
                className="flex-1 py-3 rounded-md bg-zinc-900 text-white font-semibold hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2 shadow-sm">
                Next Level <ChevronRight size={18} />
              </button>
            )}
          </div>
        </motion.div>
      </motion.div>
    );
  };

  // ==========================================================================
  // MAIN RENDER
  // ==========================================================================

  return (
    <div className="font-sans">
      <AnimatePresence mode="wait">
        {gamePhase === 'menu' && <motion.div key="menu">{renderMenu()}</motion.div>}
        {gamePhase === 'chapter_select' && <motion.div key="chapters">{renderChapterSelect()}</motion.div>}
        {gamePhase === 'level_briefing' && <motion.div key="briefing">{renderLevelBriefing()}</motion.div>}
        {gamePhase === 'circuit_lab' && <motion.div key="circuit">{renderCircuitLab()}</motion.div>}
        {gamePhase === 'code_lab' && <motion.div key="code">{renderCodeLab()}</motion.div>}
        {gamePhase === 'level_complete' && <motion.div key="complete">{renderLevelComplete()}</motion.div>}
      </AnimatePresence>
    </div>
  );
}
