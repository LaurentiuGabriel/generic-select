'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Trophy, Flame, Star, ChevronRight } from 'lucide-react';
import { QUESTION_DATABASE, Question, MemoryChallenge, generateMemoryChallenge, MEMORY_SYMBOLS, MEMORY_SYMBOL_ICONS, MEMORY_COLORS } from './questions';

// =============================================================================
// CHARACTER SYMBOLS - Images for character representation
// =============================================================================

const CHARACTER_ASSETS_PATH = '/images/game/mindmaze/characters/';
const DECOR_ASSETS_PATH = '/images/game/mindmaze/decor/';
const ROOM_ASSETS_PATH = '/images/game/mindmaze/rooms/';

const ROOM_BACKGROUNDS: Record<number, string[]> = {
  0: ['dungeon_1.jpg', 'dungeon_2.jpg', 'dungeon_3.jpg'],
  1: ['library_1.jpg', 'library_2.jpg', 'library_3.jpg'],
  2: ['throne-room_1.jpg', 'throne-room_2.jpg', 'throne-room_3.jpg'],
  3: ['garden_1.jpg', 'garden_2.jpg', 'garden_3.jpg'],
  4: ['armory_1.jpg', 'armory_2.jpg', 'armory_3.jpg'],
  5: ['chapel_1.jpg', 'chapel_2.jpg', 'chapel_3.jpg']
};

interface CharacterSymbol {
  name: string;
  imagePath: string;       // Image path for room view
  largeImagePath: string;  // Image path for dialogue modal
  color: string;           // Background color class
  glowColor: string;       // Glow/shadow color for effects
  description: string;     // Character description
}

const CHARACTER_SYMBOLS: Record<string, CharacterSymbol> = {
  'Jester': {
    name: 'Jester',
    imagePath: `${CHARACTER_ASSETS_PATH}jester.jpg`,
    largeImagePath: `${CHARACTER_ASSETS_PATH}jester-large.jpg`,
    color: 'bg-purple-600',
    glowColor: 'shadow-purple-500/50',
    description: 'The court fool who speaks truth in riddles'
  },
  'Noblewoman': {
    name: 'Noblewoman',
    imagePath: `${CHARACTER_ASSETS_PATH}noblewoman.jpg`,
    largeImagePath: `${CHARACTER_ASSETS_PATH}noblewoman-large.jpg`,
    color: 'bg-pink-600',
    glowColor: 'shadow-pink-500/50',
    description: 'A lady of high birth with courtly secrets'
  },
  'Knight': {
    name: 'Knight',
    imagePath: `${CHARACTER_ASSETS_PATH}knight.jpg`,
    largeImagePath: `${CHARACTER_ASSETS_PATH}knight-large.jpg`,
    color: 'bg-slate-600',
    glowColor: 'shadow-slate-500/50',
    description: 'A sworn protector of the castle'
  },
  'Alchemist': {
    name: 'Alchemist',
    imagePath: `${CHARACTER_ASSETS_PATH}alchemist.jpg`,
    largeImagePath: `${CHARACTER_ASSETS_PATH}alchemist-large.jpg`,
    color: 'bg-green-600',
    glowColor: 'shadow-green-500/50',
    description: 'A seeker of forbidden knowledge and gold'
  },
  'Wizard': {
    name: 'Wizard',
    imagePath: `${CHARACTER_ASSETS_PATH}wizard.jpg`,
    largeImagePath: `${CHARACTER_ASSETS_PATH}wizard-large.jpg`,
    color: 'bg-blue-600',
    glowColor: 'shadow-blue-500/50',
    description: 'Master of arcane arts and ancient wisdom'
  },
  'Merchant': {
    name: 'Merchant',
    imagePath: `${CHARACTER_ASSETS_PATH}merchant.jpg`,
    largeImagePath: `${CHARACTER_ASSETS_PATH}merchant-large.jpg`,
    color: 'bg-amber-600',
    glowColor: 'shadow-amber-500/50',
    description: 'A trader of exotic goods and information'
  },
  'Ghost': {
    name: 'Ghost',
    imagePath: `${CHARACTER_ASSETS_PATH}ghost.jpg`,
    largeImagePath: `${CHARACTER_ASSETS_PATH}ghost-large.jpg`,
    color: 'bg-indigo-400',
    glowColor: 'shadow-indigo-400/50',
    description: 'A restless spirit bound to the castle'
  },
  'Prisoner': {
    name: 'Prisoner',
    imagePath: `${CHARACTER_ASSETS_PATH}prisoner.jpg`,
    largeImagePath: `${CHARACTER_ASSETS_PATH}prisoner-large.jpg`,
    color: 'bg-gray-600',
    glowColor: 'shadow-gray-500/50',
    description: 'A captive with desperate knowledge to share'
  },
  'Servant': {
    name: 'Servant',
    imagePath: `${CHARACTER_ASSETS_PATH}servant.jpg`,
    largeImagePath: `${CHARACTER_ASSETS_PATH}servant-large.jpg`,
    color: 'bg-teal-600',
    glowColor: 'shadow-teal-500/50',
    description: 'A keeper of keys and hidden passages'
  },
  'Cat': {
    name: 'Cat',
    imagePath: `${CHARACTER_ASSETS_PATH}cat.jpg`,
    largeImagePath: `${CHARACTER_ASSETS_PATH}cat-large.jpg`,
    color: 'bg-orange-600',
    glowColor: 'shadow-orange-500/50',
    description: 'A mystical feline with knowing eyes'
  }
};

// =============================================================================
// TYPES AND INTERFACES (Question interface imported from questions.ts)
// =============================================================================

interface Room {
  id: string;
  x: number;
  y: number;
  north?: string;
  south?: string;
  east?: string;
  west?: string;
  hasStairs: boolean;
  template: number;
  backgroundVariant: number;
  characters: string[];
}

interface Floor {
  id: number;
  rooms: Map<string, Room>;
  stairsRoom: string;
  width: number;
  height: number;
}

interface GameState {
  playerName: string;
  currentFloor: number;
  currentRoom: string;
  score: number;
  hintsRemaining: number;
  categories: string[];
  difficulty: number;
  gameComplete: boolean;
  usedQuestions: Set<string>;
}

type GamePhase = 'menu' | 'setup' | 'playing' | 'question' | 'memory' | 'map' | 'ending' | 'gameover';

// =============================================================================
// GAME CONFIGURATION
// =============================================================================

const CATEGORIES = [
  'Life Science',
  'Geography',
  'History',
  'Physical Science',
  'Social Science',
  'Religion & Philosophy',
  'Art, Language & Literature',
  'Performing Arts',
  'Sports, Hobbies & Pets'
];

const DIFFICULTY_LEVELS = [
  { label: 'Easy', value: 1, basePoints: 100 },
  { label: 'Medium', value: 2, basePoints: 200 },
  { label: 'Hard', value: 3, basePoints: 400 },
  { label: 'Expert', value: 4, basePoints: 800 }
];

const MAZE_SIZE = 10;
const MAX_HINTS = 5;
const ENDING_THRESHOLD = 20000;
const QUESTION_TIME_LIMIT = 30;
const MAX_FLOORS = 5;

// =============================================================================
// MAZE GENERATION
// =============================================================================

function generateMaze(floorNumber: number): Floor {
  const rooms = new Map<string, Room>();
  const width = MAZE_SIZE;
  const height = MAZE_SIZE;
  
  // Create all rooms
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const roomId = `${x},${y}`;
      rooms.set(roomId, {
        id: roomId,
        x,
        y,
        hasStairs: false,
        template: Math.floor(Math.random() * 6),
        backgroundVariant: Math.floor(Math.random() * 3),
        characters: getRandomCharacters()
      });
    }
  }
  
  // Connect rooms with random doors
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const room = rooms.get(`${x},${y}`)!;
      
      // North
      if (y > 0 && Math.random() > 0.3) {
        room.north = `${x},${y - 1}`;
        const northRoom = rooms.get(`${x},${y - 1}`)!;
        northRoom.south = room.id;
      }
      
      // East
      if (x < width - 1 && Math.random() > 0.3) {
        room.east = `${x + 1},${y}`;
        const eastRoom = rooms.get(`${x + 1},${y}`)!;
        eastRoom.west = room.id;
      }
      
      // South
      if (y < height - 1 && Math.random() > 0.3) {
        room.south = `${x},${y + 1}`;
        const southRoom = rooms.get(`${x},${y + 1}`)!;
        southRoom.north = room.id;
      }
      
      // West
      if (x > 0 && Math.random() > 0.3) {
        room.west = `${x - 1},${y}`;
        const westRoom = rooms.get(`${x - 1},${y}`)!;
        westRoom.east = room.id;
      }
    }
  }
  
  // Ensure all rooms are reachable from start (0,0)
  ensureConnectivity(rooms, '0,0', width, height);
  
  // Place stairs in a random room (not the starting room)
  let stairsX, stairsY;
  do {
    stairsX = Math.floor(Math.random() * width);
    stairsY = Math.floor(Math.random() * height);
  } while (stairsX === 0 && stairsY === 0);
  
  const stairsRoom = rooms.get(`${stairsX},${stairsY}`)!;
  stairsRoom.hasStairs = true;
  
  return {
    id: floorNumber,
    rooms,
    stairsRoom: stairsRoom.id,
    width,
    height
  };
}

function ensureConnectivity(rooms: Map<string, Room>, startId: string, width: number, height: number) {
  const visited = new Set<string>();
  const queue = [startId];
  visited.add(startId);
  
  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const room = rooms.get(currentId)!;
    
    const neighbors = [room.north, room.south, room.east, room.west].filter(Boolean);
    for (const neighborId of neighbors) {
      if (!visited.has(neighborId!)) {
        visited.add(neighborId!);
        queue.push(neighborId!);
      }
    }
  }
  
  // Add connections to unvisited rooms
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const roomId = `${x},${y}`;
      if (!visited.has(roomId)) {
        // Connect to nearest visited room
        const room = rooms.get(roomId)!;
        if (y > 0 && visited.has(`${x},${y - 1}`)) {
          room.north = `${x},${y - 1}`;
          rooms.get(`${x},${y - 1}`)!.south = roomId;
        } else if (x > 0 && visited.has(`${x - 1},${y}`)) {
          room.west = `${x - 1},${y}`;
          rooms.get(`${x - 1},${y}`)!.east = roomId;
        }
      }
    }
  }
}

function getRandomCharacters(): string[] {
  const characters = [
    'Jester', 'Noblewoman', 'Knight', 'Alchemist', 'Wizard', 
    'Merchant', 'Ghost', 'Prisoner', 'Servant', 'Cat'
  ];
  const count = Math.floor(Math.random() * 3);
  const shuffled = [...characters].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

function getRandomQuestion(categories: string[], difficulty: number, usedQuestions: Set<string>): Question | null {
  const available = QUESTION_DATABASE.filter(q => 
    categories.includes(q.category) &&
    q.difficulty === difficulty &&
    !usedQuestions.has(q.id)
  );
  
  if (available.length === 0) {
    // If no unused questions, reset used questions for this difficulty
    const allForDifficulty = QUESTION_DATABASE.filter(q => 
      categories.includes(q.category) && q.difficulty === difficulty
    );
    if (allForDifficulty.length === 0) return null;
    return allForDifficulty[Math.floor(Math.random() * allForDifficulty.length)];
  }
  
  return available[Math.floor(Math.random() * available.length)];
}

function calculateScore(basePoints: number, timeRemaining: number, timeLimit: number, isSecondAttempt: boolean): number {
  const timeFactor = Math.max(0, 1 - (timeLimit - timeRemaining) / timeLimit);
  let points = Math.floor(basePoints * timeFactor);
  if (isSecondAttempt) points = Math.floor(points * 0.5);
  return points;
}

function findShortestPath(rooms: Map<string, Room>, start: string, end: string): string[] {
  const queue: [string, string[]][] = [[start, [start]]];
  const visited = new Set<string>([start]);
  
  while (queue.length > 0) {
    const [current, path] = queue.shift()!;
    if (current === end) return path;
    
    const room = rooms.get(current)!;
    const neighbors = [room.north, room.south, room.east, room.west].filter(Boolean);
    
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor!)) {
        visited.add(neighbor!);
        queue.push([neighbor!, [...path, neighbor!]]);
      }
    }
  }
  
  return [];
}

// =============================================================================
// COMPONENT
// =============================================================================

export default function MindMazeGame() {
  // Game State
  const [gamePhase, setGamePhase] = useState<GamePhase>('menu');
  const [gameState, setGameState] = useState<GameState>({
    playerName: '',
    currentFloor: 0,
    currentRoom: '0,0',
    score: 0,
    hintsRemaining: MAX_HINTS,
    categories: [],
    difficulty: 1,
    gameComplete: false,
    usedQuestions: new Set()
  });
  const [floors, setFloors] = useState<Floor[]>([]);
  
  // Question State
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [questionTimeRemaining, setQuestionTimeRemaining] = useState(QUESTION_TIME_LIMIT);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [pendingDirection, setPendingDirection] = useState<string | null>(null);
  const [answerFeedback, setAnswerFeedback] = useState<'correct' | 'incorrect' | null>(null);
  
  // Map State
  const [showMap, setShowMap] = useState(false);
  const [hintPath, setHintPath] = useState<string[]>([]);
  
  // Setup State
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['Geography', 'History']);
  const [selectedDifficulty, setSelectedDifficulty] = useState(1);
  const [playerNameInput, setPlayerNameInput] = useState('');
  
  // Character Dialog
  const [activeCharacter, setActiveCharacter] = useState<string | null>(null);
  const [characterDialogue, setCharacterDialogue] = useState<string>('');
  const dialogueIndexRef = React.useRef(0);
  
  // Memory Challenge State
  const [currentMemoryChallenge, setCurrentMemoryChallenge] = useState<MemoryChallenge | null>(null);
  const [memoryPhase, setMemoryPhase] = useState<'showing' | 'input' | 'feedback'>('showing');
  const [memoryPlayerInput, setMemoryPlayerInput] = useState<number[]>([]);
  const [memoryTimeRemaining, setMemoryTimeRemaining] = useState(QUESTION_TIME_LIMIT);
  const [memoryShowTimer, setMemoryShowTimer] = useState(0);
  const [memoryFeedback, setMemoryFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [memoryGridPlayerSelection, setMemoryGridPlayerSelection] = useState<Set<string>>(new Set());
  
  // Use refs to avoid effect dependency issues
  const gamePhaseRef = React.useRef(gamePhase);
  const attemptsRef = React.useRef(attempts);
  const answerFeedbackRef = React.useRef(answerFeedback);
  
  // Sync refs in effect to avoid render-phase updates
  useEffect(() => {
    gamePhaseRef.current = gamePhase;
    attemptsRef.current = attempts;
    answerFeedbackRef.current = answerFeedback;
  });
  
  // Timer Effect - handles countdown and time-up logic
  useEffect(() => {
    if (gamePhase === 'question' && questionTimeRemaining > 0) {
      const timer = setTimeout(() => {
        setQuestionTimeRemaining(prev => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [gamePhase, questionTimeRemaining]);
  
  // Handle time-up logic in separate effect
  useEffect(() => {
    if (gamePhase === 'question' && questionTimeRemaining === 0 && answerFeedback === null) {
      // Use setTimeout to defer state updates
      const timeoutId = setTimeout(() => {
        if (attempts === 0) {
          setAttempts(1);
          setAnswerFeedback('incorrect');
        } else {
          setAnswerFeedback('incorrect');
        }
      }, 0);
      return () => clearTimeout(timeoutId);
    }
  }, [gamePhase, questionTimeRemaining, attempts, answerFeedback]);
  
  // Handle feedback reset
  useEffect(() => {
    if (answerFeedback === 'incorrect') {
      const timer = setTimeout(() => {
        // Check refs inside timeout for fresh values
        if (answerFeedbackRef.current === 'incorrect') {
          if (attemptsRef.current === 1 && gamePhaseRef.current === 'question') {
            setAnswerFeedback(null);
          } else if (attemptsRef.current >= 2) {
            setGamePhase('playing');
            setCurrentQuestion(null);
            setPendingDirection(null);
            setSelectedAnswer(null);
            setAttempts(0);
            setAnswerFeedback(null);
          }
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [answerFeedback]);
  
  // Memory Challenge - Show Timer (countdown during pattern display)
  useEffect(() => {
    if (gamePhase === 'memory' && memoryPhase === 'showing' && memoryShowTimer > 0) {
      const timer = setTimeout(() => {
        setMemoryShowTimer(prev => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
    if (gamePhase === 'memory' && memoryPhase === 'showing' && memoryShowTimer === 0) {
      // Transition to input phase
      const t = setTimeout(() => {
        setMemoryPhase('input');
        setMemoryTimeRemaining(QUESTION_TIME_LIMIT);
      }, 0);
      return () => clearTimeout(t);
    }
  }, [gamePhase, memoryPhase, memoryShowTimer]);
  
  // Memory Challenge - Input Timer (countdown while player inputs answer)
  useEffect(() => {
    if (gamePhase === 'memory' && memoryPhase === 'input' && memoryTimeRemaining > 0) {
      const timer = setTimeout(() => {
        setMemoryTimeRemaining(prev => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
    if (gamePhase === 'memory' && memoryPhase === 'input' && memoryTimeRemaining === 0 && memoryFeedback === null) {
      // Time ran out - treat as incorrect
      const t = setTimeout(() => {
        setMemoryFeedback('incorrect');
      }, 0);
      return () => clearTimeout(t);
    }
  }, [gamePhase, memoryPhase, memoryTimeRemaining, memoryFeedback]);
  
  // Memory Challenge - Feedback auto-close
  useEffect(() => {
    if (gamePhase === 'memory' && memoryFeedback !== null) {
      const timer = setTimeout(() => {
        if (memoryFeedback === 'correct') {
          // Move to next room (same logic as trivia correct answer)
          const currentFloorData = floors[gameState.currentFloor];
          const currentRoomData = currentFloorData.rooms.get(gameState.currentRoom)!;
          const nextRoomId = currentRoomData[pendingDirection as keyof Room] as string;
          
          setGameState(prev => ({ ...prev, currentRoom: nextRoomId }));
          
          const nextRoom = currentFloorData.rooms.get(nextRoomId)!;
          if (nextRoom.hasStairs) {
            handleStairs();
          }
        }
        closeMemoryChallenge();
      }, 1500);
      return () => clearTimeout(timer);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gamePhase, memoryFeedback]);
  
  const handleCharacterClick = (character: string) => {
    setActiveCharacter(character);
    // Select dialogue when character is clicked using a cycling index
    const dialogues: Record<string, string[]> = {
      'Jester': ['The stairs are closer than you think!', 'Knowledge is the key to escape!'],
      'Noblewoman': ['I have seen many adventurers pass through here.', 'The castle holds many secrets.'],
      'Knight': ['Stay vigilant! The maze shifts with each visit.', 'Only the wise may find the exit.'],
      'Alchemist': ['Science and magic are but two sides of the same coin.', 'I could use some more specimens...'],
      'Wizard': ['The curse can only be lifted with wisdom!', 'Seek the stairs to ascend!'],
      'Merchant': ['I would sell you a map, but I seem to have misplaced them.', 'Knowledge is the true currency here.'],
      'Ghost': ['Boooo! Just kidding, I am actually quite friendly.', 'I have been here for centuries...'],
      'Prisoner': ['Help me escape and I will share my secrets!', 'The walls whisper at night.'],
      'Servant': ['The master awaits at the throne room.', 'Mind the stairs, they are tricky!'],
      'Cat': ['Meow.', '*purrs*']
    };
    const options = dialogues[character] || ['Hello there!'];
    dialogueIndexRef.current = (dialogueIndexRef.current + 1) % options.length;
    const selectedDialogue = options[dialogueIndexRef.current];
    setCharacterDialogue(selectedDialogue);
  };
  
  // Initialize Game
  const startNewGame = () => {
    const newFloors = Array.from({ length: MAX_FLOORS }, (_, i) => generateMaze(i));
    setFloors(newFloors);
    setGameState({
      playerName: playerNameInput || 'Player',
      currentFloor: 0,
      currentRoom: '0,0',
      score: 0,
      hintsRemaining: MAX_HINTS,
      categories: selectedCategories,
      difficulty: selectedDifficulty,
      gameComplete: false,
      usedQuestions: new Set()
    });
    setGamePhase('playing');
  };
  
  // Door Selection - randomly picks trivia or memory challenge
  const handleDoorClick = (direction: string) => {
    const currentFloorData = floors[gameState.currentFloor];
    const currentRoomData = currentFloorData.rooms.get(gameState.currentRoom)!;
    
    const nextRoomId = currentRoomData[direction as keyof Room] as string | undefined;
    if (!nextRoomId) return;
    
    // ~30% chance of memory challenge instead of trivia
    const useMemoryChallenge = Math.random() < 0.3;
    
    if (useMemoryChallenge) {
      const challenge = generateMemoryChallenge(gameState.difficulty);
      setCurrentMemoryChallenge(challenge);
      setPendingDirection(direction);
      setMemoryPhase('showing');
      setMemoryPlayerInput([]);
      setMemoryGridPlayerSelection(new Set());
      setMemoryShowTimer(challenge.displayTime);
      setMemoryTimeRemaining(QUESTION_TIME_LIMIT);
      setMemoryFeedback(null);
      setGamePhase('memory');
    } else {
      // Get a question
      const question = getRandomQuestion(
        gameState.categories,
        gameState.difficulty,
        gameState.usedQuestions
      );
      
      if (question) {
        setCurrentQuestion(question);
        setPendingDirection(direction);
        setQuestionTimeRemaining(QUESTION_TIME_LIMIT);
        setSelectedAnswer(null);
        setAttempts(0);
        setAnswerFeedback(null);
        setGamePhase('question');
      }
    }
  };
  
  // Answer Question
  const handleAnswer = (answerIndex: number) => {
    if (!currentQuestion || answerFeedback) return;
    
    setSelectedAnswer(answerIndex);
    
    if (answerIndex === currentQuestion.correctIndex) {
      // Correct answer
      const isSecondAttempt = attempts === 1;
      const basePoints = DIFFICULTY_LEVELS[gameState.difficulty - 1].basePoints;
      const points = calculateScore(basePoints, questionTimeRemaining, QUESTION_TIME_LIMIT, isSecondAttempt);
      
      setAnswerFeedback('correct');
      
      setTimeout(() => {
        setGameState(prev => ({
          ...prev,
          score: prev.score + points,
          usedQuestions: new Set([...prev.usedQuestions, currentQuestion.id])
        }));
        
        // Move to next room
        const currentFloorData = floors[gameState.currentFloor];
        const currentRoomData = currentFloorData.rooms.get(gameState.currentRoom)!;
        const nextRoomId = currentRoomData[pendingDirection as keyof Room] as string;
        
        setGameState(prev => ({ ...prev, currentRoom: nextRoomId }));
        
        // Check for stairs
        const nextRoom = currentFloorData.rooms.get(nextRoomId)!;
        if (nextRoom.hasStairs) {
          handleStairs();
        }
        
        closeQuestion();
      }, 1500);
    } else {
      // Wrong answer
      setAnswerFeedback('incorrect');
      
      setTimeout(() => {
        if (attempts === 0) {
          // Allow one more attempt
          setAttempts(1);
          setAnswerFeedback(null);
          setSelectedAnswer(null);
        } else {
          // Second attempt failed
          closeQuestion();
        }
      }, 1500);
    }
  };
  
  const closeQuestion = () => {
    setGamePhase('playing');
    setCurrentQuestion(null);
    setPendingDirection(null);
    setSelectedAnswer(null);
    setAttempts(0);
    setAnswerFeedback(null);
  };
  
  // Memory Challenge - Close / Reset
  const closeMemoryChallenge = () => {
    setGamePhase('playing');
    setCurrentMemoryChallenge(null);
    setPendingDirection(null);
    setMemoryPhase('showing');
    setMemoryPlayerInput([]);
    setMemoryTimeRemaining(QUESTION_TIME_LIMIT);
    setMemoryShowTimer(0);
    setMemoryFeedback(null);
    setMemoryGridPlayerSelection(new Set());
  };
  
  // Memory Challenge - Check answer
  const checkMemoryAnswer = () => {
    if (!currentMemoryChallenge || memoryFeedback) return;
    
    let isCorrect = false;
    
    switch (currentMemoryChallenge.type) {
      case 'symbol-sequence': {
        const expected = currentMemoryChallenge.symbolSequence!;
        isCorrect = expected.length === memoryPlayerInput.length &&
          expected.every((v, i) => v === memoryPlayerInput[i]);
        break;
      }
      case 'grid-pattern': {
        const expectedSet = new Set(
          currentMemoryChallenge.gridPattern!.map(([r, c]) => `${r},${c}`)
        );
        isCorrect = expectedSet.size === memoryGridPlayerSelection.size &&
          [...expectedSet].every(cell => memoryGridPlayerSelection.has(cell));
        break;
      }
      case 'color-sequence': {
        const expected = currentMemoryChallenge.colorSequence!;
        isCorrect = expected.length === memoryPlayerInput.length &&
          expected.every((v, i) => v === memoryPlayerInput[i]);
        break;
      }
    }
    
    if (isCorrect) {
      const basePoints = DIFFICULTY_LEVELS[gameState.difficulty - 1].basePoints;
      const points = calculateScore(basePoints, memoryTimeRemaining, QUESTION_TIME_LIMIT, false);
      setGameState(prev => ({
        ...prev,
        score: prev.score + points
      }));
      setMemoryFeedback('correct');
    } else {
      setMemoryFeedback('incorrect');
    }
  };
  
  // Memory Challenge - Add symbol/color to player input
  const addMemoryInput = (index: number) => {
    if (!currentMemoryChallenge || memoryFeedback) return;
    
    const expectedLength = currentMemoryChallenge.type === 'symbol-sequence'
      ? currentMemoryChallenge.symbolSequence!.length
      : currentMemoryChallenge.colorSequence!.length;
    
    if (memoryPlayerInput.length < expectedLength) {
      const newInput = [...memoryPlayerInput, index];
      setMemoryPlayerInput(newInput);
      
      // Auto-submit when full length reached
      if (newInput.length === expectedLength) {
        // Defer check to next tick so state updates
        setTimeout(() => {
          // We need to check inline since state won't be updated yet
          const expected = currentMemoryChallenge.type === 'symbol-sequence'
            ? currentMemoryChallenge.symbolSequence!
            : currentMemoryChallenge.colorSequence!;
          const isCorrect = expected.length === newInput.length &&
            expected.every((v, i) => v === newInput[i]);
          
          if (isCorrect) {
            const basePoints = DIFFICULTY_LEVELS[gameState.difficulty - 1].basePoints;
            const points = calculateScore(basePoints, memoryTimeRemaining, QUESTION_TIME_LIMIT, false);
            setGameState(prev => ({
              ...prev,
              score: prev.score + points
            }));
            setMemoryFeedback('correct');
          } else {
            setMemoryFeedback('incorrect');
          }
        }, 100);
      }
    }
  };
  
  // Memory Challenge - Toggle grid cell
  const toggleMemoryGridCell = (row: number, col: number) => {
    if (!currentMemoryChallenge || memoryFeedback) return;
    
    const key = `${row},${col}`;
    setMemoryGridPlayerSelection(prev => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };
  
  // Memory Challenge - Undo last symbol/color input
  const undoMemoryInput = () => {
    if (memoryPlayerInput.length > 0 && !memoryFeedback) {
      setMemoryPlayerInput(prev => prev.slice(0, -1));
    }
  };
  
  // Handle Stairs
  const handleStairs = () => {
    if (gameState.score >= ENDING_THRESHOLD && gameState.currentFloor === MAX_FLOORS - 1) {
      setGamePhase('ending');
    } else if (gameState.currentFloor < MAX_FLOORS - 1) {
      setGameState(prev => ({
        ...prev,
        currentFloor: prev.currentFloor + 1,
        currentRoom: '0,0'
      }));
    }
  };
  
  // Hint/Torch System
  const activateHint = () => {
    if (gameState.hintsRemaining <= 0 || showMap) return;
    
    const currentFloorData = floors[gameState.currentFloor];
    const path = findShortestPath(
      currentFloorData.rooms,
      gameState.currentRoom,
      currentFloorData.stairsRoom
    );
    
    setHintPath(path);
    setShowMap(true);
    setGameState(prev => ({ ...prev, hintsRemaining: prev.hintsRemaining - 1 }));
    
    // Close map after 5 seconds
    setTimeout(() => {
      setShowMap(false);
      setHintPath([]);
    }, 5000);
  };
  
  // Get current room data
  const getCurrentRoom = () => {
    if (floors.length === 0) return null;
    return floors[gameState.currentFloor].rooms.get(gameState.currentRoom)!;
  };
  
  // =============================================================================
  // RENDER FUNCTIONS
  // =============================================================================
  
  const renderMenu = () => (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center p-8"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <h1 className="text-6xl font-black text-zinc-900 mb-4 tracking-tighter">
          MINDMAZE
        </h1>
        <p className="text-xl text-zinc-500 mb-8 font-medium">
          The Cursed Castle of Knowledge
        </p>
      </motion.div>
      
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setGamePhase('setup')}
        className="px-12 py-4 bg-zinc-900 hover:bg-zinc-800 text-white font-bold rounded-full shadow-lg text-xl transition-all"
      >
        Enter the Castle
      </motion.button>
      
      <div className="mt-12 text-zinc-400 text-sm max-w-md text-center font-medium">
        <p>Navigate the cursed castle by answering trivia questions.</p>
        <p className="mt-2">Find the stairs on each floor to ascend.</p>
        <p className="mt-2">Collect 20,000 points to lift the curse!</p>
      </div>
    </motion.div>
  );
  
  const renderSetup = () => (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      className="min-h-screen bg-zinc-50 p-8"
    >
      <div className="max-w-2xl mx-auto">
        <h2 className="text-4xl font-black text-zinc-900 mb-8 text-center tracking-tight">Game Setup</h2>
        
        {/* Player Name */}
        <div className="mb-8">
          <label className="block text-zinc-700 mb-2 text-lg font-semibold">Your Name</label>
          <input
            type="text"
            value={playerNameInput}
            onChange={(e) => setPlayerNameInput(e.target.value)}
            placeholder="Enter your name"
            className="w-full px-4 py-3 rounded-xl bg-white text-zinc-900 border border-zinc-200 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:outline-none transition-all shadow-sm"
          />
        </div>
        
        {/* Categories */}
        <div className="mb-8">
          <label className="block text-zinc-700 mb-4 text-lg font-semibold">Select Categories</label>
          <div className="grid grid-cols-2 gap-3">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategories(prev => 
                    prev.includes(cat) 
                      ? prev.filter(c => c !== cat)
                      : [...prev, cat]
                  );
                }}
                className={`p-3 rounded-xl border-2 transition-all font-medium ${
                  selectedCategories.includes(cat)
                    ? 'border-zinc-900 bg-zinc-900 text-white'
                    : 'border-zinc-200 bg-white text-zinc-500 hover:border-zinc-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        
        {/* Difficulty */}
        <div className="mb-8">
          <label className="block text-zinc-700 mb-4 text-lg font-semibold">Difficulty Level</label>
          <div className="grid grid-cols-4 gap-3">
            {DIFFICULTY_LEVELS.map(level => (
              <button
                key={level.value}
                onClick={() => setSelectedDifficulty(level.value)}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedDifficulty === level.value
                    ? 'border-zinc-900 bg-zinc-900 text-white'
                    : 'border-zinc-200 bg-white text-zinc-500 hover:border-zinc-300'
                }`}
              >
                <div className="font-bold">{level.label}</div>
                <div className="text-xs mt-1 opacity-70">{level.basePoints} pts</div>
              </button>
            ))}
          </div>
        </div>
        
        {/* Start Button */}
        <div className="flex gap-4">
          <button
            onClick={() => setGamePhase('menu')}
            className="flex-1 px-6 py-4 bg-zinc-200 hover:bg-zinc-300 text-zinc-700 font-bold rounded-xl transition-colors"
          >
            Back
          </button>
          <button
            onClick={startNewGame}
            disabled={selectedCategories.length === 0}
            className="flex-1 px-6 py-4 bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-400 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-colors shadow-lg"
          >
            Start Game
          </button>
        </div>
      </div>
    </motion.div>
  );
  
  const renderGame = () => {
    const currentRoom = getCurrentRoom();
    if (!currentRoom) return null;
    
    return (
      <div className="min-h-screen bg-zinc-50 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-zinc-200 p-4 shadow-sm">
          <div className="max-w-6xl mx-auto flex justify-between items-center">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-black text-zinc-900 tracking-tighter">MINDMAZE</h1>
              <span className="text-zinc-300">|</span>
              <span className="text-zinc-500 font-medium text-sm uppercase tracking-wider">Floor {gameState.currentFloor + 1}/{MAX_FLOORS}</span>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 text-zinc-900">
                <Star size={20} className="text-zinc-400" />
                <span className="font-black text-xl">{gameState.score.toLocaleString()}</span>
                <span className="text-xs text-zinc-400 font-bold">/ {ENDING_THRESHOLD.toLocaleString()}</span>
              </div>
              
              <button
                onClick={activateHint}
                disabled={gameState.hintsRemaining <= 0 || showMap}
                className="flex items-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed text-white rounded-full transition-all text-sm font-bold shadow-md"
              >
                <Flame size={18} />
                <span>Torch ({gameState.hintsRemaining})</span>
              </button>
            </div>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="bg-white border-b border-zinc-200 px-4 py-2">
          <div className="max-w-6xl mx-auto">
            <div className="flex justify-between text-[10px] text-zinc-400 mb-1 font-bold uppercase tracking-widest">
              <span>Progress to Goal</span>
              <span>{Math.min(100, Math.round((gameState.score / ENDING_THRESHOLD) * 100))}%</span>
            </div>
            <div className="h-1.5 bg-zinc-100 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-zinc-900"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (gameState.score / ENDING_THRESHOLD) * 100)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </div>
        
        {/* Main Game Area */}
        <div className="flex-1 flex flex-col items-center justify-center p-8 relative">
          {/* Room View */}
          <div className="relative w-full max-w-6xl h-[75vh] bg-white rounded-3xl overflow-hidden shadow-2xl border border-zinc-200">
            {/* Room Background */}
            <img
              src={`${ROOM_ASSETS_PATH}${ROOM_BACKGROUNDS[currentRoom.template][currentRoom.backgroundVariant]}`}
              alt="Room background"
              className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none"
            />
            <div className="absolute inset-0 bg-black/30 z-0 pointer-events-none" />


            
            {/* Stairs Indicator */}
            {currentRoom.hasStairs && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute bottom-1/3 left-1/2 -translate-x-1/2 z-20"
              >
                <div className="bg-zinc-900 text-white px-6 py-3 rounded-full shadow-xl flex items-center gap-2 border border-zinc-800">
                  <ChevronRight className="rotate-[-90deg]" />
                  <span className="font-bold tracking-tight">STAIRS TO NEXT FLOOR</span>
                </div>
              </motion.div>
            )}
            
            {/* Characters */}
            {currentRoom.characters.map((char, idx) => {
              const symbol = CHARACTER_SYMBOLS[char];
              return (
                <motion.button
                  key={char}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.15, y: -5 }}
                  onClick={() => handleCharacterClick(char)}
                  className="absolute bottom-16 flex flex-col items-center gap-3 group z-30"
                  style={{ left: `${15 + idx * 20}%` }}
                >
                  {/* Character Symbol Badge */}
                  <div className="w-24 h-24 rounded-full border-4 border-white shadow-xl flex items-center justify-center overflow-hidden animate-pulse-slow hover:shadow-2xl transition-shadow">
                    <img src={symbol?.imagePath || 'https://placehold.co/100x100'} alt={char} className="w-full h-full object-cover" />
                  </div>
                  <span className="px-4 py-2 bg-white/95 text-zinc-900 rounded-full text-sm border-2 border-zinc-200 group-hover:bg-zinc-900 group-hover:text-white transition-all font-bold tracking-tight shadow-lg">
                    {char}
                  </span>
                </motion.button>
              );
            })}
            
            {/* Navigation Controls - Grouped in one place */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border border-zinc-200 p-3 flex items-center gap-2">
              {currentRoom.north && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleDoorClick('north')}
                  className="flex flex-col items-center gap-1 px-4 py-2 bg-zinc-50 hover:bg-zinc-900 hover:text-white text-zinc-900 border border-zinc-200 rounded-xl transition-all"
                >
                  <ArrowUp size={20} />
                  <span className="text-[10px] font-black tracking-widest uppercase">North</span>
                </motion.button>
              )}
              <div className="flex gap-2">
                {currentRoom.west && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleDoorClick('west')}
                    className="flex flex-col items-center gap-1 px-4 py-2 bg-zinc-50 hover:bg-zinc-900 hover:text-white text-zinc-900 border border-zinc-200 rounded-xl transition-all"
                  >
                    <ArrowLeft size={20} />
                    <span className="text-[10px] font-black tracking-widest uppercase">West</span>
                  </motion.button>
                )}
                {currentRoom.east && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleDoorClick('east')}
                    className="flex flex-col items-center gap-1 px-4 py-2 bg-zinc-50 hover:bg-zinc-900 hover:text-white text-zinc-900 border border-zinc-200 rounded-xl transition-all"
                  >
                    <ArrowRight size={20} />
                    <span className="text-[10px] font-black tracking-widest uppercase">East</span>
                  </motion.button>
                )}
              </div>
              {currentRoom.south && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleDoorClick('south')}
                  className="flex flex-col items-center gap-1 px-4 py-2 bg-zinc-50 hover:bg-zinc-900 hover:text-white text-zinc-900 border border-zinc-200 rounded-xl transition-all"
                >
                  <ArrowDown size={20} />
                  <span className="text-[10px] font-black tracking-widest uppercase">South</span>
                </motion.button>
              )}
            </div>
            
            {/* Position Indicator */}
            <div className="absolute top-4 right-4 bg-zinc-100/80 px-3 py-1 rounded-full text-[10px] font-bold text-zinc-400 uppercase tracking-widest border border-zinc-200">
              Room: {currentRoom.x}, {currentRoom.y}
            </div>
          </div>
          
          {/* Character Dialogue Modal - Large centered overlay */}
          <AnimatePresence>
            {activeCharacter && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
                onClick={() => setActiveCharacter(null)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.8, y: 50 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, y: 50 }}
                  transition={{ type: "spring", damping: 25, stiffness: 300 }}
                  className="bg-white border-2 border-zinc-200 rounded-3xl p-8 max-w-2xl shadow-2xl mx-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex flex-col items-center gap-6">
                    {/* Large Character Image */}
                    <div className="relative">
                      <div 
                        className={`w-48 h-48 rounded-3xl ${CHARACTER_SYMBOLS[activeCharacter]?.color || 'bg-zinc-100'} 
                        border-4 border-white shadow-2xl flex items-center justify-center overflow-hidden`}
                      >
                        <img 
                          src={CHARACTER_SYMBOLS[activeCharacter]?.largeImagePath || 'https://placehold.co/400x400'} 
                          alt={activeCharacter}
                          className="w-full h-full object-cover"
                          onError={(e) => { e.currentTarget.src = 'https://placehold.co/400x400'; }}
                        />
                      </div>
                      {/* Glow effect */}
                      <div className={`absolute inset-0 rounded-3xl ${CHARACTER_SYMBOLS[activeCharacter]?.color || 'bg-zinc-100'} opacity-20 blur-xl -z-10 scale-110`} />
                    </div>
                    
                    {/* Character Info */}
                    <div className="text-center">
                      <h3 className="text-2xl font-black text-zinc-900 uppercase tracking-tight mb-2">{activeCharacter}</h3>
                      <p className="text-sm text-zinc-500 font-medium italic">
                        {CHARACTER_SYMBOLS[activeCharacter]?.description}
                      </p>
                    </div>
                    
                    {/* Dialogue Bubble */}
                    <div className="bg-zinc-50 rounded-2xl p-6 border-2 border-zinc-100 w-full">
                      <p className="text-zinc-800 text-xl leading-relaxed italic font-medium text-center">
                        &ldquo;{characterDialogue}&rdquo;
                      </p>
                    </div>
                    
                    {/* Close Button */}
                    <button
                      onClick={() => setActiveCharacter(null)}
                      className="px-8 py-3 bg-zinc-900 hover:bg-zinc-800 text-white rounded-full font-bold transition-all shadow-lg hover:shadow-xl"
                    >
                      Close
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* Map Overlay */}
          <AnimatePresence>
            {showMap && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute inset-0 bg-white/95 flex items-center justify-center z-50"
              >
                <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-2xl max-w-md w-full">
                  <h3 className="text-2xl font-black text-zinc-900 mb-6 text-center tracking-tighter">FLOOR MAP</h3>
                  <div 
                    className="grid gap-1.5 mx-auto"
                    style={{ 
                      gridTemplateColumns: `repeat(${MAZE_SIZE}, 1fr)`,
                      width: '320px',
                      height: '320px'
                    }}
                  >
                    {Array.from({ length: MAZE_SIZE * MAZE_SIZE }, (_, i) => {
                      const x = i % MAZE_SIZE;
                      const y = Math.floor(i / MAZE_SIZE);
                      const roomId = `${x},${y}`;
                      const room = floors[gameState.currentFloor].rooms.get(roomId)!;
                      const isCurrentRoom = roomId === gameState.currentRoom;
                      const isStairs = room.hasStairs;
                      const isPath = hintPath.includes(roomId);
                      
                      return (
                        <div
                          key={roomId}
                          className={`relative rounded-md transition-all duration-300 ${
                            isCurrentRoom 
                              ? 'bg-zinc-900 shadow-lg' 
                              : isStairs 
                                ? 'bg-zinc-400' 
                                : isPath 
                                  ? 'bg-zinc-200'
                                  : 'bg-zinc-100'
                          }`}
                        >
                          {isCurrentRoom && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="w-2 h-2 bg-white rounded-full animate-ping" />
                            </div>
                          )}
                          {isStairs && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <ChevronRight size={14} className="rotate-[-90deg] text-white" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-center text-zinc-400 mt-8 text-[10px] font-black uppercase tracking-widest">
                    Dark path shows the way to stairs!
                  </p>
                </div>
              </motion.div>
            )}
           </AnimatePresence>
         </div>
       </div>
     );
  };
  
  const renderQuestion = () => {
    if (!currentQuestion) return null;
    
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-zinc-50 flex items-center justify-center p-8"
      >
        <div className="max-w-2xl w-full">
          {/* Timer */}
          <div className="mb-6">
            <div className="flex justify-between text-zinc-400 mb-2 text-[10px] font-black uppercase tracking-widest">
              <span>Time Remaining</span>
              <span className={questionTimeRemaining < 10 ? 'text-red-500 font-bold' : ''}>
                {questionTimeRemaining}s
              </span>
            </div>
            <div className="h-1.5 bg-zinc-200 rounded-full overflow-hidden">
              <motion.div
                className={`h-full ${questionTimeRemaining < 10 ? 'bg-red-500' : 'bg-zinc-900'}`}
                initial={{ width: '100%' }}
                animate={{ width: `${(questionTimeRemaining / QUESTION_TIME_LIMIT) * 100}%` }}
                transition={{ duration: 1, ease: 'linear' }}
              />
            </div>
          </div>
          
          {/* Question */}
          <div className="bg-white rounded-3xl p-8 border border-zinc-200 shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <span className="px-3 py-1 bg-zinc-100 text-zinc-900 rounded-full text-[10px] font-black uppercase tracking-widest">
                {currentQuestion.category}
              </span>
              <span className="px-3 py-1 bg-zinc-50 text-zinc-400 rounded-full text-[10px] font-black uppercase tracking-widest">
                Attempt {attempts + 1}/2
              </span>
            </div>
            
            <h2 className="text-3xl font-black text-zinc-900 mb-8 tracking-tight">
              {currentQuestion.question}
            </h2>
            
            {/* Answers */}
            <div className="grid grid-cols-1 gap-4">
              {currentQuestion.answers.map((answer, idx) => (
                <motion.button
                  key={idx}
                  whileHover={{ scale: answerFeedback ? 1 : 1.01 }}
                  whileTap={{ scale: answerFeedback ? 1 : 0.99 }}
                  onClick={() => handleAnswer(idx)}
                  disabled={answerFeedback !== null}
                  className={`p-4 rounded-2xl border-2 text-left transition-all font-medium ${
                    selectedAnswer === idx
                      ? answerFeedback === 'correct'
                        ? 'border-green-500 bg-green-50 text-green-700'
                        : answerFeedback === 'incorrect'
                          ? 'border-red-500 bg-red-50 text-red-700'
                          : 'border-zinc-900 bg-zinc-900 text-white'
                      : answerFeedback === 'correct' && idx === currentQuestion.correctIndex
                        ? 'border-green-500 bg-green-50 text-green-700'
                        : 'border-zinc-100 bg-zinc-50 text-zinc-600 hover:border-zinc-200 hover:bg-zinc-100'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs ${
                      selectedAnswer === idx && !answerFeedback ? 'bg-zinc-800 text-white' : 'bg-zinc-200 text-zinc-500'
                    }`}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="text-lg">{answer}</span>
                  </div>
                </motion.button>
              ))}
            </div>
            
            {/* Feedback */}
            <AnimatePresence>
              {answerFeedback && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`mt-6 p-4 rounded-2xl text-center font-bold uppercase tracking-widest text-[10px] ${
                    answerFeedback === 'correct'
                      ? 'bg-green-50 text-green-700 border border-green-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}
                >
                  {answerFeedback === 'correct' 
                    ? attempts === 0 
                      ? 'Correct! Full points awarded!' 
                      : 'Correct! Half points awarded!'
                    : attempts === 0 
                      ? 'Incorrect! One more try...' 
                      : 'Incorrect! The door remains locked.'
                  }
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    );
  };
  
  const renderMemoryChallenge = () => {
    if (!currentMemoryChallenge) return null;
    
    const challengeLabel = currentMemoryChallenge.type === 'symbol-sequence'
      ? 'Symbol Sequence'
      : currentMemoryChallenge.type === 'grid-pattern'
        ? 'Grid Pattern'
        : 'Color Sequence';
    
    const expectedLength = currentMemoryChallenge.type === 'symbol-sequence'
      ? currentMemoryChallenge.symbolSequence!.length
      : currentMemoryChallenge.type === 'color-sequence'
        ? currentMemoryChallenge.colorSequence!.length
        : currentMemoryChallenge.gridPattern!.length;
    
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-zinc-50 flex items-center justify-center p-8"
      >
        <div className="max-w-2xl w-full">
          {/* Timer - only shown during input phase */}
          {memoryPhase === 'input' && (
            <div className="mb-6">
              <div className="flex justify-between text-zinc-400 mb-2 text-[10px] font-black uppercase tracking-widest">
                <span>Time Remaining</span>
                <span className={memoryTimeRemaining < 10 ? 'text-red-500 font-bold' : ''}>
                  {memoryTimeRemaining}s
                </span>
              </div>
              <div className="h-1.5 bg-zinc-200 rounded-full overflow-hidden">
                <motion.div
                  className={`h-full ${memoryTimeRemaining < 10 ? 'bg-red-500' : 'bg-zinc-900'}`}
                  initial={{ width: '100%' }}
                  animate={{ width: `${(memoryTimeRemaining / QUESTION_TIME_LIMIT) * 100}%` }}
                  transition={{ duration: 1, ease: 'linear' }}
                />
              </div>
            </div>
          )}
          
          {/* Show timer during display phase */}
          {memoryPhase === 'showing' && (
            <div className="mb-6">
              <div className="flex justify-between text-zinc-400 mb-2 text-[10px] font-black uppercase tracking-widest">
                <span>Memorize the Pattern</span>
                <span>{memoryShowTimer}s</span>
              </div>
              <div className="h-1.5 bg-zinc-200 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-zinc-400"
                  initial={{ width: '100%' }}
                  animate={{ width: `${(memoryShowTimer / currentMemoryChallenge.displayTime) * 100}%` }}
                  transition={{ duration: 1, ease: 'linear' }}
                />
              </div>
            </div>
          )}
          
          <div className="bg-white rounded-3xl p-8 border border-zinc-200 shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <span className="px-3 py-1 bg-zinc-100 text-zinc-900 rounded-full text-[10px] font-black uppercase tracking-widest">
                Memory Challenge
              </span>
              <span className="px-3 py-1 bg-zinc-50 text-zinc-400 rounded-full text-[10px] font-black uppercase tracking-widest">
                {challengeLabel}
              </span>
            </div>
            
            {/* SYMBOL SEQUENCE */}
            {currentMemoryChallenge.type === 'symbol-sequence' && (
              <>
                <h2 className="text-2xl font-black text-zinc-900 mb-6 tracking-tight">
                  {memoryPhase === 'showing' 
                    ? 'Remember this sequence of symbols!' 
                    : 'Reproduce the sequence in order'}
                </h2>
                
                {/* Display the sequence during showing phase */}
                {memoryPhase === 'showing' && (
                  <div className="flex justify-center gap-4 mb-8">
                    {currentMemoryChallenge.symbolSequence!.map((symbolIdx, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.2 }}
                        className="w-16 h-16 bg-zinc-100 rounded-2xl border-2 border-zinc-200 flex items-center justify-center text-3xl"
                      >
                        {MEMORY_SYMBOL_ICONS[MEMORY_SYMBOLS[symbolIdx]]}
                      </motion.div>
                    ))}
                  </div>
                )}
                
                {/* Input phase: show player's current selection */}
                {memoryPhase === 'input' && (
                  <>
                    {/* Player's input slots */}
                    <div className="flex justify-center gap-3 mb-6">
                      {Array.from({ length: currentMemoryChallenge.symbolSequence!.length }, (_, i) => (
                        <div
                          key={i}
                          className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center text-2xl transition-all ${
                            i < memoryPlayerInput.length
                              ? 'border-zinc-900 bg-zinc-50'
                              : 'border-zinc-200 bg-zinc-50 border-dashed'
                          }`}
                        >
                          {i < memoryPlayerInput.length 
                            ? MEMORY_SYMBOL_ICONS[MEMORY_SYMBOLS[memoryPlayerInput[i]]]
                            : ''
                          }
                        </div>
                      ))}
                    </div>
                    
                    {/* Symbol buttons to choose from */}
                    <div className="grid grid-cols-5 gap-3 mb-4">
                      {MEMORY_SYMBOLS.map((symbol, idx) => (
                        <motion.button
                          key={symbol}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => addMemoryInput(idx)}
                          disabled={memoryFeedback !== null || memoryPlayerInput.length >= currentMemoryChallenge.symbolSequence!.length}
                          className="p-3 rounded-2xl border-2 border-zinc-100 bg-zinc-50 hover:border-zinc-300 hover:bg-zinc-100 transition-all flex flex-col items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <span className="text-2xl">{MEMORY_SYMBOL_ICONS[symbol]}</span>
                          <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider">{symbol}</span>
                        </motion.button>
                      ))}
                    </div>
                    
                    {/* Undo button */}
                    <div className="flex justify-center">
                      <button
                        onClick={undoMemoryInput}
                        disabled={memoryPlayerInput.length === 0 || memoryFeedback !== null}
                        className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-500 rounded-full text-xs font-bold uppercase tracking-widest transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        Undo Last
                      </button>
                    </div>
                  </>
                )}
              </>
            )}
            
            {/* GRID PATTERN */}
            {currentMemoryChallenge.type === 'grid-pattern' && (
              <>
                <h2 className="text-2xl font-black text-zinc-900 mb-6 tracking-tight">
                  {memoryPhase === 'showing' 
                    ? 'Remember which cells are lit!' 
                    : 'Select the cells that were lit'}
                </h2>
                
                <div className="flex justify-center mb-6">
                  <div
                    className="grid gap-2"
                    style={{
                      gridTemplateColumns: `repeat(${currentMemoryChallenge.gridSize}, 1fr)`,
                      width: '280px',
                      height: '280px'
                    }}
                  >
                    {Array.from({ length: currentMemoryChallenge.gridSize! * currentMemoryChallenge.gridSize! }, (_, i) => {
                      const row = Math.floor(i / currentMemoryChallenge.gridSize!);
                      const col = i % currentMemoryChallenge.gridSize!;
                      const cellKey = `${row},${col}`;
                      const isLit = currentMemoryChallenge.gridPattern!.some(([r, c]) => r === row && c === col);
                      const isSelected = memoryGridPlayerSelection.has(cellKey);
                      
                      if (memoryPhase === 'showing') {
                        return (
                          <motion.div
                            key={cellKey}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: i * 0.02 }}
                            className={`rounded-xl transition-all ${
                              isLit 
                                ? 'bg-zinc-900 shadow-lg' 
                                : 'bg-zinc-100 border border-zinc-200'
                            }`}
                          />
                        );
                      }
                      
                      return (
                        <motion.button
                          key={cellKey}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => toggleMemoryGridCell(row, col)}
                          disabled={memoryFeedback !== null}
                          className={`rounded-xl transition-all border-2 ${
                            isSelected
                              ? 'bg-zinc-900 border-zinc-700 shadow-lg'
                              : 'bg-zinc-50 border-zinc-200 hover:border-zinc-300'
                          } disabled:cursor-not-allowed`}
                        />
                      );
                    })}
                  </div>
                </div>
                
                {/* Submit button for grid (no auto-submit since cell count varies) */}
                {memoryPhase === 'input' && !memoryFeedback && (
                  <div className="flex justify-center gap-3">
                    <span className="text-zinc-400 text-xs font-bold self-center">
                      {memoryGridPlayerSelection.size} cells selected
                    </span>
                    <button
                      onClick={checkMemoryAnswer}
                      disabled={memoryGridPlayerSelection.size === 0}
                      className="px-6 py-3 bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-400 disabled:cursor-not-allowed text-white rounded-full font-bold transition-all shadow-lg text-sm uppercase tracking-widest"
                    >
                      Submit
                    </button>
                  </div>
                )}
              </>
            )}
            
            {/* COLOR SEQUENCE */}
            {currentMemoryChallenge.type === 'color-sequence' && (
              <>
                <h2 className="text-2xl font-black text-zinc-900 mb-6 tracking-tight">
                  {memoryPhase === 'showing' 
                    ? 'Remember this sequence of colors!' 
                    : 'Reproduce the color sequence'}
                </h2>
                
                {/* Display the color sequence during showing phase */}
                {memoryPhase === 'showing' && (
                  <div className="flex justify-center gap-4 mb-8">
                    {currentMemoryChallenge.colorSequence!.map((colorIdx, i) => {
                      const color = MEMORY_COLORS[colorIdx];
                      return (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, scale: 0.5 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: i * 0.2 }}
                          className={`w-14 h-14 ${color.bg} rounded-2xl shadow-md border-2 ${color.border}`}
                        />
                      );
                    })}
                  </div>
                )}
                
                {/* Input phase */}
                {memoryPhase === 'input' && (
                  <>
                    {/* Player's input slots */}
                    <div className="flex justify-center gap-3 mb-6">
                      {Array.from({ length: currentMemoryChallenge.colorSequence!.length }, (_, i) => {
                        const filled = i < memoryPlayerInput.length;
                        const color = filled ? MEMORY_COLORS[memoryPlayerInput[i]] : null;
                        return (
                          <div
                            key={i}
                            className={`w-12 h-12 rounded-2xl border-2 transition-all ${
                              filled
                                ? `${color!.bg} ${color!.border}`
                                : 'border-zinc-200 bg-zinc-50 border-dashed'
                            }`}
                          />
                        );
                      })}
                    </div>
                    
                    {/* Color buttons */}
                    <div className="grid grid-cols-4 gap-3 mb-4">
                      {MEMORY_COLORS.map((color, idx) => (
                        <motion.button
                          key={color.name}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => addMemoryInput(idx)}
                          disabled={memoryFeedback !== null || memoryPlayerInput.length >= currentMemoryChallenge.colorSequence!.length}
                          className={`p-4 rounded-2xl border-2 ${color.border} ${color.bg} transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-md`}
                        >
                          <span className="text-white font-bold text-sm drop-shadow">{color.name}</span>
                        </motion.button>
                      ))}
                    </div>
                    
                    {/* Undo button */}
                    <div className="flex justify-center">
                      <button
                        onClick={undoMemoryInput}
                        disabled={memoryPlayerInput.length === 0 || memoryFeedback !== null}
                        className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-500 rounded-full text-xs font-bold uppercase tracking-widest transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        Undo Last
                      </button>
                    </div>
                  </>
                )}
              </>
            )}
            
            {/* Feedback */}
            <AnimatePresence>
              {memoryFeedback && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`mt-6 p-4 rounded-2xl text-center font-bold uppercase tracking-widest text-[10px] ${
                    memoryFeedback === 'correct'
                      ? 'bg-green-50 text-green-700 border border-green-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}
                >
                  {memoryFeedback === 'correct' 
                    ? 'Correct! You remembered the pattern!'
                    : 'Incorrect! The door remains locked.'
                  }
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    );
  };
  
  const renderEnding = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-zinc-50 flex items-center justify-center p-8"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="max-w-2xl w-full bg-white rounded-[2.5rem] p-12 border border-zinc-200 text-center shadow-2xl"
      >
        <Trophy size={80} className="mx-auto text-zinc-900 mb-6" />
        
        <h2 className="text-5xl font-black text-zinc-900 mb-4 tracking-tighter">
          The Curse is Lifted!
        </h2>
        
        <p className="text-xl text-zinc-500 mb-8 font-medium">
          Congratulations, {gameState.playerName}! You have navigated the cursed castle, 
          answered wisely, and accumulated {gameState.score.toLocaleString()} points.
        </p>
        
        <div className="bg-zinc-50 rounded-3xl p-8 mb-8 text-left border border-zinc-100">
          <p className="text-zinc-600 leading-relaxed italic font-medium">
            As you ascend the final staircase, golden light floods the throne room. 
            The spectral figures that once haunted these halls bow before you in gratitude. 
            The King of the castle appears from the shadows and announces a grand feast 
            in your honor.
          </p>
          <p className="text-zinc-600 leading-relaxed mt-4 italic font-medium">
            &ldquo;You have broken the curse with your knowledge and wisdom,&rdquo; he proclaims. 
            &ldquo;The castle is free, and you shall always be welcome here.&rdquo;
          </p>
        </div>
        
        <div className="grid grid-cols-3 gap-4 mb-10">
          <div className="bg-zinc-50 rounded-2xl p-6 border border-zinc-100">
            <div className="text-3xl font-black text-zinc-900">{gameState.score.toLocaleString()}</div>
            <div className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mt-1">Final Score</div>
          </div>
          <div className="bg-zinc-50 rounded-2xl p-6 border border-zinc-100">
            <div className="text-3xl font-black text-zinc-900">{MAX_FLOORS}</div>
            <div className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mt-1">Floors Climbed</div>
          </div>
          <div className="bg-zinc-50 rounded-2xl p-6 border border-zinc-100">
            <div className="text-3xl font-black text-zinc-900">{MAX_HINTS - gameState.hintsRemaining}</div>
            <div className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mt-1">Torches Used</div>
          </div>
        </div>
        
        <button
          onClick={() => {
            setGamePhase('menu');
            setFloors([]);
          }}
          className="px-12 py-5 bg-zinc-900 hover:bg-zinc-800 text-white font-black rounded-full shadow-xl text-xl transition-all hover:scale-105 active:scale-95 uppercase tracking-widest"
        >
          Play Again
        </button>
      </motion.div>
    </motion.div>
  );
  
  // =============================================================================
  // MAIN RENDER
  // =============================================================================
  
  return (
    <>
      {/* Custom Animations */}
      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.8; }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        .animate-pulse-slow {
          animation: pulse-slow 4s ease-in-out infinite;
        }
      `}</style>
      
      <div className="font-sans">
        <AnimatePresence mode="wait">
          {gamePhase === 'menu' && renderMenu()}
          {gamePhase === 'setup' && renderSetup()}
          {gamePhase === 'playing' && renderGame()}
          {gamePhase === 'question' && renderQuestion()}
          {gamePhase === 'memory' && renderMemoryChallenge()}
          {gamePhase === 'ending' && renderEnding()}
        </AnimatePresence>
      </div>
    </>
  );
}
