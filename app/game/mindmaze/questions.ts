// ============================================================================
// EXPANDED QUESTION DATABASE - 250+ Questions
// All categories, all difficulties (1-4)
// ============================================================================

export interface Question {
  id: string;
  category: string;
  difficulty: number;
  question: string;
  answers: string[];
  correctIndex: number;
  explanation?: string;
}

// ============================================================================
// MEMORY CHALLENGE TYPES
// ============================================================================

export type MemoryChallengeType = 'symbol-sequence' | 'grid-pattern' | 'color-sequence';

export interface MemoryChallenge {
  type: MemoryChallengeType;
  difficulty: number;           // 1-4, matching game difficulty
  displayTime: number;          // Seconds to show the pattern
  /** Symbol Sequence: ordered list of symbol indices to remember */
  symbolSequence?: number[];
  /** Grid Pattern: array of [row, col] pairs that are "lit" */
  gridPattern?: [number, number][];
  gridSize?: number;
  /** Color Sequence: ordered list of color indices to remember */
  colorSequence?: number[];
}

export const MEMORY_SYMBOLS = ['crown', 'shield', 'sword', 'potion', 'scroll', 'key', 'gem', 'chalice', 'ring', 'skull'];

export const MEMORY_SYMBOL_ICONS: Record<string, string> = {
  'crown': '\u{1F451}',
  'shield': '\u{1F6E1}',
  'sword': '\u{2694}',
  'potion': '\u{1F9EA}',
  'scroll': '\u{1F4DC}',
  'key': '\u{1F511}',
  'gem': '\u{1F48E}',
  'chalice': '\u{1F3C6}',
  'ring': '\u{1F48D}',
  'skull': '\u{1F480}',
};

export const MEMORY_COLORS = [
  { name: 'Red', bg: 'bg-red-500', border: 'border-red-600', text: 'text-red-600' },
  { name: 'Blue', bg: 'bg-blue-500', border: 'border-blue-600', text: 'text-blue-600' },
  { name: 'Green', bg: 'bg-green-500', border: 'border-green-600', text: 'text-green-600' },
  { name: 'Yellow', bg: 'bg-yellow-400', border: 'border-yellow-500', text: 'text-yellow-600' },
  { name: 'Purple', bg: 'bg-purple-500', border: 'border-purple-600', text: 'text-purple-600' },
  { name: 'Orange', bg: 'bg-orange-500', border: 'border-orange-600', text: 'text-orange-600' },
  { name: 'Pink', bg: 'bg-pink-500', border: 'border-pink-600', text: 'text-pink-600' },
  { name: 'Teal', bg: 'bg-teal-500', border: 'border-teal-600', text: 'text-teal-600' },
];

/** Generate a random memory challenge based on difficulty (1-4) */
export function generateMemoryChallenge(difficulty: number): MemoryChallenge {
  const types: MemoryChallengeType[] = ['symbol-sequence', 'grid-pattern', 'color-sequence'];
  const type = types[Math.floor(Math.random() * types.length)];

  // Sequence length / pattern complexity scales with difficulty
  const baseLength = 3;
  const length = baseLength + difficulty; // 4, 5, 6, 7

  // Display time inversely scales with difficulty
  const displayTime = Math.max(2, 5 - difficulty + 1); // 5, 4, 3, 2 seconds

  switch (type) {
    case 'symbol-sequence': {
      const sequence: number[] = [];
      for (let i = 0; i < length; i++) {
        sequence.push(Math.floor(Math.random() * MEMORY_SYMBOLS.length));
      }
      return { type, difficulty, displayTime, symbolSequence: sequence };
    }
    case 'grid-pattern': {
      const gridSize = 4; // 4x4 grid
      const cellCount = Math.min(length + 1, 8); // 5-8 cells lit
      const cells = new Set<string>();
      while (cells.size < cellCount) {
        const r = Math.floor(Math.random() * gridSize);
        const c = Math.floor(Math.random() * gridSize);
        cells.add(`${r},${c}`);
      }
      const gridPattern: [number, number][] = [...cells].map(s => {
        const [r, c] = s.split(',').map(Number);
        return [r, c];
      });
      return { type, difficulty, displayTime, gridPattern, gridSize };
    }
    case 'color-sequence': {
      const sequence: number[] = [];
      for (let i = 0; i < length; i++) {
        sequence.push(Math.floor(Math.random() * MEMORY_COLORS.length));
      }
      return { type, difficulty, displayTime, colorSequence: sequence };
    }
  }
}

export const QUESTION_DATABASE: Question[] = [
  // ============================================================================
  // GEOGRAPHY - 32 Questions
  // ============================================================================
  
  // Geography - Difficulty 1 (Basic)
  { id: 'geo-1-1', category: 'Geography', difficulty: 1, question: 'What is the capital of France?', answers: ['London', 'Paris', 'Berlin', 'Madrid'], correctIndex: 1 },
  { id: 'geo-1-2', category: 'Geography', difficulty: 1, question: 'Which ocean is the largest?', answers: ['Atlantic', 'Indian', 'Arctic', 'Pacific'], correctIndex: 3 },
  { id: 'geo-1-3', category: 'Geography', difficulty: 1, question: 'What is the longest river in the world?', answers: ['Amazon', 'Nile', 'Yangtze', 'Mississippi'], correctIndex: 1 },
  { id: 'geo-1-4', category: 'Geography', difficulty: 1, question: 'Which country has the most natural lakes?', answers: ['USA', 'Canada', 'Russia', 'Brazil'], correctIndex: 1 },
  { id: 'geo-1-5', category: 'Geography', difficulty: 1, question: 'What is the capital of Japan?', answers: ['Seoul', 'Beijing', 'Tokyo', 'Bangkok'], correctIndex: 2 },
  { id: 'geo-1-6', category: 'Geography', difficulty: 1, question: 'Which continent is Egypt located on?', answers: ['Asia', 'Africa', 'Europe', 'South America'], correctIndex: 1 },
  { id: 'geo-1-7', category: 'Geography', difficulty: 1, question: 'What is the tallest mountain in the world?', answers: ['K2', 'Mount Everest', 'Kilimanjaro', 'Denali'], correctIndex: 1 },
  { id: 'geo-1-8', category: 'Geography', difficulty: 1, question: 'Which country is shaped like a boot?', answers: ['Spain', 'Greece', 'Italy', 'Portugal'], correctIndex: 2 },
  { id: 'geo-1-9', category: 'Geography', difficulty: 1, question: 'What is the capital of Australia?', answers: ['Sydney', 'Melbourne', 'Canberra', 'Brisbane'], correctIndex: 2 },
  { id: 'geo-1-10', category: 'Geography', difficulty: 1, question: 'Which US state is known as the Sunshine State?', answers: ['California', 'Florida', 'Texas', 'Hawaii'], correctIndex: 1 },
  { id: 'geo-1-11', category: 'Geography', difficulty: 1, question: 'What is the largest country in the world by area?', answers: ['China', 'USA', 'Canada', 'Russia'], correctIndex: 3 },
  { id: 'geo-1-12', category: 'Geography', difficulty: 1, question: 'Which ocean surrounds the North Pole?', answers: ['Pacific Ocean', 'Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean'], correctIndex: 3 },
  { id: 'geo-1-13', category: 'Geography', difficulty: 1, question: 'What is the capital of Brazil?', answers: ['Rio de Janeiro', 'Sao Paulo', 'Brasilia', 'Salvador'], correctIndex: 2 },
  { id: 'geo-1-14', category: 'Geography', difficulty: 1, question: 'Which country is home to the Great Barrier Reef?', answers: ['New Zealand', 'Australia', 'Philippines', 'Indonesia'], correctIndex: 1 },
  { id: 'geo-1-15', category: 'Geography', difficulty: 1, question: 'What river flows through London?', answers: ['Thames', 'Seine', 'Danube', 'Rhine'], correctIndex: 0 },
  { id: 'geo-1-16', category: 'Geography', difficulty: 1, question: 'Which continent is the Amazon rainforest located in?', answers: ['Africa', 'Asia', 'South America', 'North America'], correctIndex: 2 },
  
  // Geography - Difficulty 2 (Intermediate)
  { id: 'geo-2-1', category: 'Geography', difficulty: 2, question: 'What is the smallest country in the world?', answers: ['Monaco', 'San Marino', 'Vatican City', 'Liechtenstein'], correctIndex: 2 },
  { id: 'geo-2-2', category: 'Geography', difficulty: 2, question: 'Which African country has the most pyramids?', answers: ['Egypt', 'Sudan', 'Libya', 'Ethiopia'], correctIndex: 1 },
  { id: 'geo-2-3', category: 'Geography', difficulty: 2, question: 'What is the deepest point in the ocean?', answers: ['Mariana Trench', 'Puerto Rico Trench', 'Tonga Trench', 'Philippine Trench'], correctIndex: 0 },
  { id: 'geo-2-4', category: 'Geography', difficulty: 2, question: 'Which desert is the largest in the world?', answers: ['Sahara', 'Arabian', 'Gobi', 'Antarctica'], correctIndex: 3 },
  { id: 'geo-2-5', category: 'Geography', difficulty: 2, question: 'What is the capital of Canada?', answers: ['Toronto', 'Vancouver', 'Ottawa', 'Montreal'], correctIndex: 2 },
  { id: 'geo-2-6', category: 'Geography', difficulty: 2, question: 'Which country has the most volcanoes?', answers: ['Japan', 'Indonesia', 'USA', 'Iceland'], correctIndex: 1 },
  { id: 'geo-2-7', category: 'Geography', difficulty: 2, question: 'What is the driest place on Earth?', answers: ['Sahara Desert', 'Atacama Desert', 'Death Valley', 'Antarctica'], correctIndex: 1 },
  { id: 'geo-2-8', category: 'Geography', difficulty: 2, question: 'Which European capital stands on the River Danube?', answers: ['Prague', 'Vienna', 'Budapest', 'Both B and C'], correctIndex: 3 },
  { id: 'geo-2-9', category: 'Geography', difficulty: 2, question: 'What is the only sea without any coastlines?', answers: ['Mediterranean Sea', 'Sargasso Sea', 'Red Sea', 'Caspian Sea'], correctIndex: 1 },
  { id: 'geo-2-10', category: 'Geography', difficulty: 2, question: 'Which country has the most time zones?', answers: ['Russia', 'USA', 'China', 'France'], correctIndex: 3 },
  { id: 'geo-2-11', category: 'Geography', difficulty: 2, question: 'What is the largest island in the world?', answers: ['Madagascar', 'Borneo', 'Greenland', 'New Guinea'], correctIndex: 2 },
  { id: 'geo-2-12', category: 'Geography', difficulty: 2, question: 'Which mountain range separates Europe from Asia?', answers: ['Alps', 'Ural Mountains', 'Himalayas', 'Pyrenees'], correctIndex: 1 },
  { id: 'geo-2-13', category: 'Geography', difficulty: 2, question: 'What is the capital of South Korea?', answers: ['Seoul', 'Pyongyang', 'Busan', 'Incheon'], correctIndex: 0 },
  { id: 'geo-2-14', category: 'Geography', difficulty: 2, question: 'Which African country was never colonized by Europeans?', answers: ['Ethiopia', 'Liberia', 'Egypt', 'Both A and B'], correctIndex: 3 },
  { id: 'geo-2-15', category: 'Geography', difficulty: 2, question: 'What lake has the highest salinity level?', answers: ['Dead Sea', 'Great Salt Lake', 'Caspian Sea', 'Lake Baikal'], correctIndex: 0 },
  { id: 'geo-2-16', category: 'Geography', difficulty: 2, question: 'Which strait separates Alaska from Russia?', answers: ['Bering Strait', 'Strait of Gibraltar', 'English Channel', 'Taiwan Strait'], correctIndex: 0 },
  
  // Geography - Difficulty 3 (Advanced)
  { id: 'geo-3-1', category: 'Geography', difficulty: 3, question: 'What is the capital of Bhutan?', answers: ['Thimphu', 'Kathmandu', 'Dhaka', 'Thimpu'], correctIndex: 0 },
  { id: 'geo-3-2', category: 'Geography', difficulty: 3, question: 'Which country has the most UNESCO World Heritage Sites?', answers: ['Italy', 'China', 'Spain', 'France'], correctIndex: 0 },
  { id: 'geo-3-3', category: 'Geography', difficulty: 3, question: 'What is the largest archipelago by area?', answers: ['Indonesia', 'Philippines', 'Japan', 'Maldives'], correctIndex: 0 },
  { id: 'geo-3-4', category: 'Geography', difficulty: 3, question: 'Which river forms part of the border between the USA and Mexico?', answers: ['Colorado River', 'Rio Grande', 'Mississippi River', 'Columbia River'], correctIndex: 1 },
  { id: 'geo-3-5', category: 'Geography', difficulty: 3, question: 'What is the southernmost capital city in the world?', answers: ['Canberra', 'Santiago', 'Wellington', 'Pretoria'], correctIndex: 2 },
  { id: 'geo-3-6', category: 'Geography', difficulty: 3, question: 'Which plateau is known as the Roof of the World?', answers: ['Deccan Plateau', 'Tibetan Plateau', 'Colorado Plateau', 'Ethiopian Highlands'], correctIndex: 1 },
  { id: 'geo-3-7', category: 'Geography', difficulty: 3, question: 'What is the longest mountain range in the world?', answers: ['Himalayas', 'Andes', 'Rocky Mountains', 'Alps'], correctIndex: 1 },
  { id: 'geo-3-8', category: 'Geography', difficulty: 3, question: 'Which country has the most active volcanoes?', answers: ['Japan', 'USA', 'Indonesia', 'Iceland'], correctIndex: 2 },
  
  // Geography - Difficulty 4 (Expert)
  { id: 'geo-4-1', category: 'Geography', difficulty: 4, question: 'What is the deepest lake in the world?', answers: ['Lake Baikal', 'Lake Tanganyika', 'Caspian Sea', 'Lake Superior'], correctIndex: 0 },
  { id: 'geo-4-2', category: 'Geography', difficulty: 4, question: 'Which is the only country to border both the Caspian Sea and Persian Gulf?', answers: ['Turkey', 'Iran', 'Azerbaijan', 'Iraq'], correctIndex: 1 },
  { id: 'geo-4-3', category: 'Geography', difficulty: 4, question: 'What is the largest internal body of water on Earth?', answers: ['Black Sea', 'Caspian Sea', 'Mediterranean Sea', 'Red Sea'], correctIndex: 1 },
  { id: 'geo-4-4', category: 'Geography', difficulty: 4, question: 'Which African country has the most borders with other countries?', answers: ['Nigeria', 'Democratic Republic of Congo', 'Tanzania', 'Zambia'], correctIndex: 1 },
  
  // ============================================================================
  // HISTORY - 36 Questions
  // ============================================================================
  
  // History - Difficulty 1 (Basic)
  { id: 'hist-1-1', category: 'History', difficulty: 1, question: 'In which year did World War II end?', answers: ['1943', '1944', '1945', '1946'], correctIndex: 2 },
  { id: 'hist-1-2', category: 'History', difficulty: 1, question: 'Who was the first President of the United States?', answers: ['Thomas Jefferson', 'John Adams', 'George Washington', 'Benjamin Franklin'], correctIndex: 2 },
  { id: 'hist-1-3', category: 'History', difficulty: 1, question: 'Which ancient wonder of the world still stands today?', answers: ['Colossus of Rhodes', 'Great Pyramid of Giza', 'Hanging Gardens', 'Lighthouse of Alexandria'], correctIndex: 1 },
  { id: 'hist-1-4', category: 'History', difficulty: 1, question: 'When did the Titanic sink?', answers: ['1910', '1911', '1912', '1913'], correctIndex: 2 },
  { id: 'hist-1-5', category: 'History', difficulty: 1, question: 'Who was the first man to walk on the moon?', answers: ['Buzz Aldrin', 'Neil Armstrong', 'Yuri Gagarin', 'Michael Collins'], correctIndex: 1 },
  { id: 'hist-1-6', category: 'History', difficulty: 1, question: 'Which country built the Great Wall?', answers: ['Japan', 'China', 'Korea', 'Mongolia'], correctIndex: 1 },
  { id: 'hist-1-7', category: 'History', difficulty: 1, question: 'Who was the queen of ancient Egypt known for her beauty?', answers: ['Nefertiti', 'Cleopatra', 'Hatshepsut', 'Nefertari'], correctIndex: 1 },
  { id: 'hist-1-8', category: 'History', difficulty: 1, question: 'In which year did Christopher Columbus reach the Americas?', answers: ['1490', '1492', '1494', '1496'], correctIndex: 1 },
  { id: 'hist-1-9', category: 'History', difficulty: 1, question: 'Who was the leader of Nazi Germany during WWII?', answers: ['Stalin', 'Hitler', 'Mussolini', 'Hirohito'], correctIndex: 1 },
  { id: 'hist-1-10', category: 'History', difficulty: 1, question: 'Which ancient civilization built Machu Picchu?', answers: ['Aztec', 'Maya', 'Inca', 'Olmec'], correctIndex: 2 },
  { id: 'hist-1-11', category: 'History', difficulty: 1, question: 'What year did the American Declaration of Independence get signed?', answers: ['1774', '1775', '1776', '1777'], correctIndex: 2 },
  { id: 'hist-1-12', category: 'History', difficulty: 1, question: 'Who invented the telephone?', answers: ['Thomas Edison', 'Alexander Graham Bell', 'Nikola Tesla', 'Guglielmo Marconi'], correctIndex: 1 },
  { id: 'hist-1-13', category: 'History', difficulty: 1, question: 'Which empire built the Colosseum in Rome?', answers: ['Greek Empire', 'Roman Empire', 'Ottoman Empire', 'Byzantine Empire'], correctIndex: 1 },
  { id: 'hist-1-14', category: 'History', difficulty: 1, question: 'Who was the first female Prime Minister of the UK?', answers: ['Queen Victoria', 'Margaret Thatcher', 'Theresa May', 'Elizabeth I'], correctIndex: 1 },
  { id: 'hist-1-15', category: 'History', difficulty: 1, question: 'Which war was fought between the North and South in the USA?', answers: ['World War I', 'World War II', 'Civil War', 'Revolutionary War'], correctIndex: 2 },
  { id: 'hist-1-16', category: 'History', difficulty: 1, question: 'Who wrote the Declaration of Independence?', answers: ['George Washington', 'Benjamin Franklin', 'Thomas Jefferson', 'John Adams'], correctIndex: 2 },
  { id: 'hist-1-17', category: 'History', difficulty: 1, question: 'Which country was Napoleon from?', answers: ['Italy', 'Germany', 'France', 'Spain'], correctIndex: 2 },
  { id: 'hist-1-18', category: 'History', difficulty: 1, question: 'What was the name of the ship that brought the Pilgrims to America?', answers: ['Mayflower', 'Santa Maria', 'Pinta', 'Nina'], correctIndex: 0 },
  
  // History - Difficulty 2 (Intermediate)
  { id: 'hist-2-1', category: 'History', difficulty: 2, question: 'Who painted the Mona Lisa?', answers: ['Michelangelo', 'Leonardo da Vinci', 'Raphael', 'Donatello'], correctIndex: 1 },
  { id: 'hist-2-2', category: 'History', difficulty: 2, question: 'Which empire was ruled by Genghis Khan?', answers: ['Roman Empire', 'Mongol Empire', 'Ottoman Empire', 'British Empire'], correctIndex: 1 },
  { id: 'hist-2-3', category: 'History', difficulty: 2, question: 'In what year did the Berlin Wall fall?', answers: ['1987', '1988', '1989', '1990'], correctIndex: 2 },
  { id: 'hist-2-4', category: 'History', difficulty: 2, question: 'Who wrote "The Communist Manifesto"?', answers: ['Lenin', 'Stalin', 'Marx and Engels', 'Trotsky'], correctIndex: 2 },
  { id: 'hist-2-5', category: 'History', difficulty: 2, question: 'Which US President was assassinated in 1865?', answers: ['Andrew Jackson', 'Abraham Lincoln', 'James Buchanan', 'Ulysses S. Grant'], correctIndex: 1 },
  { id: 'hist-2-6', category: 'History', difficulty: 2, question: 'What was the name of the ship on which Charles Darwin sailed?', answers: ['Beagle', 'Endeavour', 'Discovery', 'Victoria'], correctIndex: 0 },
  { id: 'hist-2-7', category: 'History', difficulty: 2, question: 'Which battle marked the end of Napoleon\'s rule?', answers: ['Battle of Waterloo', 'Battle of Trafalgar', 'Battle of Austerlitz', 'Battle of Leipzig'], correctIndex: 0 },
  { id: 'hist-2-8', category: 'History', difficulty: 2, question: 'Who was the longest-reigning British monarch before Elizabeth II?', answers: ['Victoria', 'George III', 'Henry VIII', 'Elizabeth I'], correctIndex: 0 },
  { id: 'hist-2-9', category: 'History', difficulty: 2, question: 'Which country started the Industrial Revolution?', answers: ['France', 'Germany', 'USA', 'Great Britain'], correctIndex: 3 },
  { id: 'hist-2-10', category: 'History', difficulty: 2, question: 'Who was the first European to reach India by sea?', answers: ['Christopher Columbus', 'Vasco da Gama', 'Ferdinand Magellan', 'Marco Polo'], correctIndex: 1 },
  { id: 'hist-2-11', category: 'History', difficulty: 2, question: 'What year did the French Revolution begin?', answers: ['1787', '1788', '1789', '1790'], correctIndex: 2 },
  { id: 'hist-2-12', category: 'History', difficulty: 2, question: 'Who was the first person to circumnavigate the globe?', answers: ['Christopher Columbus', 'Vasco da Gama', 'Ferdinand Magellan', 'Francis Drake'], correctIndex: 2 },
  { id: 'hist-2-13', category: 'History', difficulty: 2, question: 'Which civilization invented paper?', answers: ['Egyptians', 'Greeks', 'Chinese', 'Romans'], correctIndex: 2 },
  { id: 'hist-2-14', category: 'History', difficulty: 2, question: 'Who was the last Tsar of Russia?', answers: ['Nicholas II', 'Alexander III', 'Peter the Great', 'Ivan the Terrible'], correctIndex: 0 },
  { id: 'hist-2-15', category: 'History', difficulty: 2, question: 'What was the main cause of the US Civil War?', answers: ['Taxation', 'Slavery', 'Trade disputes', 'Territorial expansion'], correctIndex: 1 },
  { id: 'hist-2-16', category: 'History', difficulty: 2, question: 'Which empire was ruled by Suleiman the Magnificent?', answers: ['Roman Empire', 'Mongol Empire', 'Ottoman Empire', 'Persian Empire'], correctIndex: 2 },
  
  // History - Difficulty 3 (Advanced)
  { id: 'hist-3-1', category: 'History', difficulty: 3, question: 'Which treaty ended World War I?', answers: ['Treaty of Paris', 'Treaty of Versailles', 'Treaty of Tordesillas', 'Congress of Vienna'], correctIndex: 1 },
  { id: 'hist-3-2', category: 'History', difficulty: 3, question: 'Who was the first Holy Roman Emperor?', answers: ['Charlemagne', 'Otto I', 'Frederick Barbarossa', 'Henry IV'], correctIndex: 0 },
  { id: 'hist-3-3', category: 'History', difficulty: 3, question: 'Which plague killed approximately one-third of Europe\'s population?', answers: ['Justinian Plague', 'Antonine Plague', 'Black Death', 'Third Pandemic'], correctIndex: 2 },
  { id: 'hist-3-4', category: 'History', difficulty: 3, question: 'Who was the first ruler to unify China?', answers: ['Liu Bang', 'Qin Shi Huang', 'Wu Zetian', 'Kublai Khan'], correctIndex: 1 },
  { id: 'hist-3-5', category: 'History', difficulty: 3, question: 'Which war was triggered by the assassination of Archduke Franz Ferdinand?', answers: ['World War I', 'World War II', 'Franco-Prussian War', 'Balkan Wars'], correctIndex: 0 },
  { id: 'hist-3-6', category: 'History', difficulty: 3, question: 'Who was the first person to reach the South Pole?', answers: ['Robert Falcon Scott', 'Roald Amundsen', 'Ernest Shackleton', 'Richard Byrd'], correctIndex: 1 },
  { id: 'hist-3-7', category: 'History', difficulty: 3, question: 'Which dynasty built the Forbidden City in Beijing?', answers: ['Song Dynasty', 'Yuan Dynasty', 'Ming Dynasty', 'Qing Dynasty'], correctIndex: 2 },
  { id: 'hist-3-8', category: 'History', difficulty: 3, question: 'What was the name of the first successful English colony in America?', answers: ['Plymouth', 'Jamestown', 'Roanoke', 'Massachusetts Bay'], correctIndex: 1 },
  
  // History - Difficulty 4 (Expert)
  { id: 'hist-4-1', category: 'History', difficulty: 4, question: 'Which Byzantine emperor codified Roman laws?', answers: ['Justinian I', 'Constantine I', 'Theodosius I', 'Basil II'], correctIndex: 0 },
  { id: 'hist-4-2', category: 'History', difficulty: 4, question: 'Who was the first person to sail around the Cape of Good Hope?', answers: ['Vasco da Gama', 'Bartholomew Dias', 'Christopher Columbus', 'Ferdinand Magellan'], correctIndex: 1 },
  { id: 'hist-4-3', category: 'History', difficulty: 4, question: 'Which battle is considered the turning point of the Pacific War in WWII?', answers: ['Battle of Midway', 'Battle of Coral Sea', 'Battle of Leyte Gulf', 'Battle of Iwo Jima'], correctIndex: 0 },
  { id: 'hist-4-4', category: 'History', difficulty: 4, question: 'Who was the first Caliph of the Rashidun Caliphate?', answers: ['Umar', 'Uthman', 'Ali', 'Abu Bakr'], correctIndex: 3 },

  // ============================================================================
  // PHYSICAL SCIENCE - 32 Questions
  // ============================================================================
  
  // Physical Science - Difficulty 1 (Basic)
  { id: 'psci-1-1', category: 'Physical Science', difficulty: 1, question: 'What is the chemical symbol for gold?', answers: ['Au', 'Ag', 'Fe', 'Cu'], correctIndex: 0 },
  { id: 'psci-1-2', category: 'Physical Science', difficulty: 1, question: 'What planet is known as the Red Planet?', answers: ['Venus', 'Jupiter', 'Mars', 'Saturn'], correctIndex: 2 },
  { id: 'psci-1-3', category: 'Physical Science', difficulty: 1, question: 'What is H2O commonly known as?', answers: ['Hydrogen', 'Oxygen', 'Water', 'Helium'], correctIndex: 2 },
  { id: 'psci-1-4', category: 'Physical Science', difficulty: 1, question: 'What gas do plants absorb from the atmosphere?', answers: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Hydrogen'], correctIndex: 1 },
  { id: 'psci-1-5', category: 'Physical Science', difficulty: 1, question: 'What is the hardest natural substance on Earth?', answers: ['Iron', 'Diamond', 'Titanium', 'Quartz'], correctIndex: 1 },
  { id: 'psci-1-6', category: 'Physical Science', difficulty: 1, question: 'What is the chemical symbol for oxygen?', answers: ['O', 'Ox', 'Om', 'Oy'], correctIndex: 0 },
  { id: 'psci-1-7', category: 'Physical Science', difficulty: 1, question: 'Which state of matter has a definite volume but no definite shape?', answers: ['Solid', 'Liquid', 'Gas', 'Plasma'], correctIndex: 1 },
  { id: 'psci-1-8', category: 'Physical Science', difficulty: 1, question: 'What is the center of an atom called?', answers: ['Electron', 'Proton', 'Neutron', 'Nucleus'], correctIndex: 3 },
  { id: 'psci-1-9', category: 'Physical Science', difficulty: 1, question: 'What force pulls objects toward the center of Earth?', answers: ['Magnetism', 'Friction', 'Gravity', 'Electricity'], correctIndex: 2 },
  { id: 'psci-1-10', category: 'Physical Science', difficulty: 1, question: 'What is the freezing point of water in Celsius?', answers: ['0', '10', '32', '100'], correctIndex: 0 },
  { id: 'psci-1-11', category: 'Physical Science', difficulty: 1, question: 'What is the boiling point of water in Celsius?', answers: ['50', '90', '100', '212'], correctIndex: 2 },
  { id: 'psci-1-12', category: 'Physical Science', difficulty: 1, question: 'What is the chemical symbol for iron?', answers: ['Ir', 'In', 'Fe', 'I'], correctIndex: 2 },
  { id: 'psci-1-13', category: 'Physical Science', difficulty: 1, question: 'What gas makes up about 78% of Earth\'s atmosphere?', answers: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Hydrogen'], correctIndex: 2 },
  { id: 'psci-1-14', category: 'Physical Science', difficulty: 1, question: 'What type of energy does the sun provide?', answers: ['Nuclear', 'Solar', 'Wind', 'Geothermal'], correctIndex: 1 },
  { id: 'psci-1-15', category: 'Physical Science', difficulty: 1, question: 'What is the chemical symbol for sodium?', answers: ['So', 'Na', 'S', 'Sd'], correctIndex: 1 },
  { id: 'psci-1-16', category: 'Physical Science', difficulty: 1, question: 'Which planet is closest to the Sun?', answers: ['Venus', 'Earth', 'Mercury', 'Mars'], correctIndex: 2 },
  
  // Physical Science - Difficulty 2 (Intermediate)
  { id: 'psci-2-1', category: 'Physical Science', difficulty: 2, question: 'What is the speed of light?', answers: ['299,792 km/s', '150,000 km/s', '400,000 km/s', '250,000 km/s'], correctIndex: 0 },
  { id: 'psci-2-2', category: 'Physical Science', difficulty: 2, question: 'Which element has the atomic number 1?', answers: ['Helium', 'Hydrogen', 'Lithium', 'Carbon'], correctIndex: 1 },
  { id: 'psci-2-3', category: 'Physical Science', difficulty: 2, question: 'What is the most abundant element in the universe?', answers: ['Oxygen', 'Carbon', 'Hydrogen', 'Helium'], correctIndex: 2 },
  { id: 'psci-2-4', category: 'Physical Science', difficulty: 2, question: 'What particle has a negative charge?', answers: ['Proton', 'Neutron', 'Electron', 'Photon'], correctIndex: 2 },
  { id: 'psci-2-5', category: 'Physical Science', difficulty: 2, question: 'What is the main gas found in the sun?', answers: ['Oxygen', 'Nitrogen', 'Hydrogen', 'Helium'], correctIndex: 2 },
  { id: 'psci-2-6', category: 'Physical Science', difficulty: 2, question: 'Which law states that energy cannot be created or destroyed?', answers: ['Newton\'s First Law', 'Law of Conservation of Energy', 'Second Law of Thermodynamics', 'Ohm\'s Law'], correctIndex: 1 },
  { id: 'psci-2-7', category: 'Physical Science', difficulty: 2, question: 'What is the study of matter and energy called?', answers: ['Biology', 'Chemistry', 'Physics', 'Geology'], correctIndex: 2 },
  { id: 'psci-2-8', category: 'Physical Science', difficulty: 2, question: 'What is the chemical formula for table salt?', answers: ['NaCl', 'KCl', 'CaCl2', 'MgCl2'], correctIndex: 0 },
  { id: 'psci-2-9', category: 'Physical Science', difficulty: 2, question: 'Which planet has the most moons?', answers: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'], correctIndex: 1 },
  { id: 'psci-2-10', category: 'Physical Science', difficulty: 2, question: 'What is the unit of electrical resistance?', answers: ['Volt', 'Ampere', 'Ohm', 'Watt'], correctIndex: 2 },
  { id: 'psci-2-11', category: 'Physical Science', difficulty: 2, question: 'What is the lightest element?', answers: ['Helium', 'Hydrogen', 'Lithium', 'Carbon'], correctIndex: 1 },
  { id: 'psci-2-12', category: 'Physical Science', difficulty: 2, question: 'What causes the Earth\'s seasons?', answers: ['Distance from Sun', 'Earth\'s tilt', 'Earth\'s rotation', 'Moon\'s gravity'], correctIndex: 1 },
  { id: 'psci-2-13', category: 'Physical Science', difficulty: 2, question: 'What is the heaviest naturally occurring element?', answers: ['Uranium', 'Plutonium', 'Lead', 'Gold'], correctIndex: 0 },
  { id: 'psci-2-14', category: 'Physical Science', difficulty: 2, question: 'Which metal is liquid at room temperature?', answers: ['Lead', 'Mercury', 'Tin', 'Zinc'], correctIndex: 1 },
  { id: 'psci-2-15', category: 'Physical Science', difficulty: 2, question: 'What is the chemical symbol for silver?', answers: ['Ag', 'Au', 'Si', 'Sv'], correctIndex: 0 },
  { id: 'psci-2-16', category: 'Physical Science', difficulty: 2, question: 'How many planets are in our solar system?', answers: ['7', '8', '9', '10'], correctIndex: 1 },
  
  // Physical Science - Difficulty 3 (Advanced)
  { id: 'psci-3-1', category: 'Physical Science', difficulty: 3, question: 'What is the chemical formula for glucose?', answers: ['C6H12O6', 'C12H22O11', 'C6H6', 'CH4'], correctIndex: 0 },
  { id: 'psci-3-2', category: 'Physical Science', difficulty: 3, question: 'What is the escape velocity from Earth?', answers: ['7.9 km/s', '11.2 km/s', '16.7 km/s', '3 km/s'], correctIndex: 1 },
  { id: 'psci-3-3', category: 'Physical Science', difficulty: 3, question: 'Which subatomic particle is responsible for chemical bonding?', answers: ['Proton', 'Neutron', 'Electron', 'Quark'], correctIndex: 2 },
  { id: 'psci-3-4', category: 'Physical Science', difficulty: 3, question: 'What is the half-life of Carbon-14?', answers: ['1,600 years', '5,730 years', '10,000 years', '50,000 years'], correctIndex: 1 },
  
  // Physical Science - Difficulty 4 (Expert)
  { id: 'psci-4-1', category: 'Physical Science', difficulty: 4, question: 'What is the Schwarzschild radius?', answers: ['Radius of atom', 'Radius of event horizon of black hole', 'Radius of Earth', 'Radius of electron'], correctIndex: 1 },
  { id: 'psci-4-2', category: 'Physical Science', difficulty: 4, question: 'Which particle mediates the electromagnetic force?', answers: ['Gluon', 'W boson', 'Photon', 'Graviton'], correctIndex: 2 },
  { id: 'psci-4-3', category: 'Physical Science', difficulty: 4, question: 'What is the Chandrasekhar limit?', answers: ['1.4 solar masses', '2.5 solar masses', '3 solar masses', '10 solar masses'], correctIndex: 0 },
  { id: 'psci-4-4', category: 'Physical Science', difficulty: 4, question: 'What is the ground state electron configuration of iron?', answers: ['[Ar] 4s2 3d6', '[Ar] 4s1 3d7', '[Ar] 3d8', '[Ar] 4s2 3d4'], correctIndex: 0 },

  // ============================================================================
  // LIFE SCIENCE - 36 Questions
  // ============================================================================
  
  // Life Science - Difficulty 1 (Basic)
  { id: 'lsci-1-1', category: 'Life Science', difficulty: 1, question: 'What is the largest organ in the human body?', answers: ['Heart', 'Brain', 'Liver', 'Skin'], correctIndex: 3 },
  { id: 'lsci-1-2', category: 'Life Science', difficulty: 1, question: 'How many bones are in the adult human body?', answers: ['206', '216', '196', '186'], correctIndex: 0 },
  { id: 'lsci-1-3', category: 'Life Science', difficulty: 1, question: 'What is the basic unit of life?', answers: ['Tissue', 'Organ', 'Cell', 'Molecule'], correctIndex: 2 },
  { id: 'lsci-1-4', category: 'Life Science', difficulty: 1, question: 'What do bees collect from flowers?', answers: ['Leaves', 'Nectar', 'Seeds', 'Soil'], correctIndex: 1 },
  { id: 'lsci-1-5', category: 'Life Science', difficulty: 1, question: 'What is the process of a caterpillar becoming a butterfly called?', answers: ['Evolution', 'Metamorphosis', 'Mutation', 'Transformation'], correctIndex: 1 },
  { id: 'lsci-1-6', category: 'Life Science', difficulty: 1, question: 'Which blood type is known as the universal donor?', answers: ['A+', 'B+', 'AB+', 'O-'], correctIndex: 3 },
  { id: 'lsci-1-7', category: 'Life Science', difficulty: 1, question: 'What part of the plant conducts photosynthesis?', answers: ['Roots', 'Stem', 'Leaves', 'Flowers'], correctIndex: 2 },
  { id: 'lsci-1-8', category: 'Life Science', difficulty: 1, question: 'What is the largest mammal in the world?', answers: ['Elephant', 'Blue Whale', 'Giraffe', 'Hippopotamus'], correctIndex: 1 },
  { id: 'lsci-1-9', category: 'Life Science', difficulty: 1, question: 'How many chambers are in the human heart?', answers: ['2', '3', '4', '5'], correctIndex: 2 },
  { id: 'lsci-1-10', category: 'Life Science', difficulty: 1, question: 'What is the main function of red blood cells?', answers: ['Fight infection', 'Carry oxygen', 'Clot blood', 'Produce antibodies'], correctIndex: 1 },
  { id: 'lsci-1-11', category: 'Life Science', difficulty: 1, question: 'Which animal is known as the King of the Jungle?', answers: ['Tiger', 'Lion', 'Elephant', 'Gorilla'], correctIndex: 1 },
  { id: 'lsci-1-12', category: 'Life Science', difficulty: 1, question: 'What is the process by which plants lose water through their leaves?', answers: ['Photosynthesis', 'Respiration', 'Transpiration', 'Digestion'], correctIndex: 2 },
  { id: 'lsci-1-13', category: 'Life Science', difficulty: 1, question: 'Which vitamin is produced when the skin is exposed to sunlight?', answers: ['Vitamin A', 'Vitamin B', 'Vitamin C', 'Vitamin D'], correctIndex: 3 },
  { id: 'lsci-1-14', category: 'Life Science', difficulty: 1, question: 'What is the fastest land animal?', answers: ['Lion', 'Cheetah', 'Leopard', 'Gazelle'], correctIndex: 1 },
  { id: 'lsci-1-15', category: 'Life Science', difficulty: 1, question: 'Which organ filters blood in the human body?', answers: ['Heart', 'Liver', 'Kidneys', 'Lungs'], correctIndex: 2 },
  { id: 'lsci-1-16', category: 'Life Science', difficulty: 1, question: 'What is the name of the protein that carries oxygen in blood?', answers: ['Insulin', 'Hemoglobin', 'Collagen', 'Keratin'], correctIndex: 1 },
  { id: 'lsci-1-17', category: 'Life Science', difficulty: 1, question: 'How many teeth does an adult human typically have?', answers: ['28', '30', '32', '36'], correctIndex: 2 },
  { id: 'lsci-1-18', category: 'Life Science', difficulty: 1, question: 'Which gas do humans exhale?', answers: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Hydrogen'], correctIndex: 1 },
  
  // Life Science - Difficulty 2 (Intermediate)
  { id: 'lsci-2-1', category: 'Life Science', difficulty: 2, question: 'What is the powerhouse of the cell?', answers: ['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi apparatus'], correctIndex: 1 },
  { id: 'lsci-2-2', category: 'Life Science', difficulty: 2, question: 'What is the process by which plants make food?', answers: ['Respiration', 'Photosynthesis', 'Fermentation', 'Digestion'], correctIndex: 1 },
  { id: 'lsci-2-3', category: 'Life Science', difficulty: 2, question: 'Which part of the brain controls balance?', answers: ['Cerebrum', 'Cerebellum', 'Brain stem', 'Hypothalamus'], correctIndex: 1 },
  { id: 'lsci-2-4', category: 'Life Science', difficulty: 2, question: 'What is the largest artery in the human body?', answers: ['Carotid artery', 'Aorta', 'Pulmonary artery', 'Femoral artery'], correctIndex: 1 },
  { id: 'lsci-2-5', category: 'Life Science', difficulty: 2, question: 'Which hormone regulates blood sugar levels?', answers: ['Adrenaline', 'Insulin', 'Thyroxine', 'Estrogen'], correctIndex: 1 },
  { id: 'lsci-2-6', category: 'Life Science', difficulty: 2, question: 'What is the scientific name for modern humans?', answers: ['Homo erectus', 'Homo habilis', 'Homo sapiens', 'Homo neanderthalensis'], correctIndex: 2 },
  { id: 'lsci-2-7', category: 'Life Science', difficulty: 2, question: 'Which gas makes up approximately 21% of Earth\'s atmosphere?', answers: ['Nitrogen', 'Oxygen', 'Carbon Dioxide', 'Argon'], correctIndex: 1 },
  { id: 'lsci-2-8', category: 'Life Science', difficulty: 2, question: 'What is the function of white blood cells?', answers: ['Carry oxygen', 'Fight infection', 'Clot blood', 'Transport nutrients'], correctIndex: 1 },
  { id: 'lsci-2-9', category: 'Life Science', difficulty: 2, question: 'Which organ produces insulin?', answers: ['Liver', 'Pancreas', 'Kidney', 'Stomach'], correctIndex: 1 },
  { id: 'lsci-2-10', category: 'Life Science', difficulty: 2, question: 'What is the study of heredity called?', answers: ['Ecology', 'Genetics', 'Evolution', 'Taxonomy'], correctIndex: 1 },
  { id: 'lsci-2-11', category: 'Life Science', difficulty: 2, question: 'What is the human body\'s largest internal organ?', answers: ['Brain', 'Heart', 'Liver', 'Lungs'], correctIndex: 2 },
  { id: 'lsci-2-12', category: 'Life Science', difficulty: 2, question: 'Which animals lay eggs but are mammals?', answers: ['Platypus and Echidna', 'Kangaroo and Koala', 'Dolphin and Whale', 'Bat and Flying Squirrel'], correctIndex: 0 },
  { id: 'lsci-2-13', category: 'Life Science', difficulty: 2, question: 'What is the outermost layer of skin called?', answers: ['Dermis', 'Epidermis', 'Hypodermis', 'Subcutis'], correctIndex: 1 },
  { id: 'lsci-2-14', category: 'Life Science', difficulty: 2, question: 'Which chamber of the heart pumps blood to the lungs?', answers: ['Left atrium', 'Left ventricle', 'Right atrium', 'Right ventricle'], correctIndex: 3 },
  { id: 'lsci-2-15', category: 'Life Science', difficulty: 2, question: 'What is the main function of the large intestine?', answers: ['Digest proteins', 'Absorb water', 'Produce enzymes', 'Filter blood'], correctIndex: 1 },
  { id: 'lsci-2-16', category: 'Life Science', difficulty: 2, question: 'Which vitamin is essential for blood clotting?', answers: ['Vitamin A', 'Vitamin C', 'Vitamin D', 'Vitamin K'], correctIndex: 3 },
  
  // Life Science - Difficulty 3 (Advanced)
  { id: 'lsci-3-1', category: 'Life Science', difficulty: 3, question: 'What is the process of cell division in somatic cells called?', answers: ['Meiosis', 'Mitosis', 'Binary fission', 'Budding'], correctIndex: 1 },
  { id: 'lsci-3-2', category: 'Life Science', difficulty: 3, question: 'Which neurotransmitter is associated with pleasure and reward?', answers: ['Serotonin', 'Dopamine', 'Acetylcholine', 'GABA'], correctIndex: 1 },
  { id: 'lsci-3-3', category: 'Life Science', difficulty: 3, question: 'What is the name of the enzyme that breaks down starch?', answers: ['Lipase', 'Amylase', 'Protease', 'Lactase'], correctIndex: 1 },
  { id: 'lsci-3-4', category: 'Life Science', difficulty: 3, question: 'Which part of the eye contains photoreceptors?', answers: ['Cornea', 'Iris', 'Retina', 'Lens'], correctIndex: 2 },
  
  // Life Science - Difficulty 4 (Expert)
  { id: 'lsci-4-1', category: 'Life Science', difficulty: 4, question: 'What is the name of the cycle that produces ATP in mitochondria?', answers: ['Krebs Cycle', 'Calvin Cycle', 'Citric Acid Cycle', 'Both A and C'], correctIndex: 3 },
  { id: 'lsci-4-2', category: 'Life Science', difficulty: 4, question: 'Which organelle is responsible for protein synthesis?', answers: ['Mitochondria', 'Ribosome', 'Golgi apparatus', 'Endoplasmic reticulum'], correctIndex: 1 },
  { id: 'lsci-4-3', category: 'Life Science', difficulty: 4, question: 'What is the approximate number of genes in the human genome?', answers: ['5,000-10,000', '15,000-20,000', '30,000-40,000', '100,000+'], correctIndex: 1 },
  { id: 'lsci-4-4', category: 'Life Science', difficulty: 4, question: 'Which immunoglobulin is most abundant in blood?', answers: ['IgA', 'IgD', 'IgE', 'IgG'], correctIndex: 3 },

  // ============================================================================
  // ART, LANGUAGE & LITERATURE - 32 Questions
  // ============================================================================
  
  // Art, Language & Literature - Difficulty 1 (Basic)
  { id: 'art-1-1', category: 'Art, Language & Literature', difficulty: 1, question: 'Who wrote "Romeo and Juliet"?', answers: ['Charles Dickens', 'William Shakespeare', 'Jane Austen', 'Mark Twain'], correctIndex: 1 },
  { id: 'art-1-2', category: 'Art, Language & Literature', difficulty: 1, question: 'What is the main color of the star on the Chinese flag?', answers: ['Red', 'Yellow', 'Blue', 'White'], correctIndex: 1 },
  { id: 'art-1-3', category: 'Art, Language & Literature', difficulty: 1, question: 'What type of word is "quickly"?', answers: ['Noun', 'Verb', 'Adjective', 'Adverb'], correctIndex: 3 },
  { id: 'art-1-4', category: 'Art, Language & Literature', difficulty: 1, question: 'Who wrote "The Cat in the Hat"?', answers: ['Roald Dahl', 'Dr. Seuss', 'Shel Silverstein', 'Eric Carle'], correctIndex: 1 },
  { id: 'art-1-5', category: 'Art, Language & Literature', difficulty: 1, question: 'What is the opposite of "hot"?', answers: ['Warm', 'Cold', 'Cool', 'Freezing'], correctIndex: 1 },
  { id: 'art-1-6', category: 'Art, Language & Literature', difficulty: 1, question: 'Who wrote "Harry Potter"?', answers: ['J.R.R. Tolkien', 'J.K. Rowling', 'Stephenie Meyer', 'Suzanne Collins'], correctIndex: 1 },
  { id: 'art-1-7', category: 'Art, Language & Literature', difficulty: 1, question: 'What is the plural of "child"?', answers: ['Childs', 'Children', 'Childes', 'Childen'], correctIndex: 1 },
  { id: 'art-1-8', category: 'Art, Language & Literature', difficulty: 1, question: 'Which artist cut off his own ear?', answers: ['Claude Monet', 'Vincent van Gogh', 'Pablo Picasso', 'Salvador Dali'], correctIndex: 1 },
  { id: 'art-1-9', category: 'Art, Language & Literature', difficulty: 1, question: 'What is the first letter of the English alphabet?', answers: ['B', 'A', 'C', 'D'], correctIndex: 1 },
  { id: 'art-1-10', category: 'Art, Language & Literature', difficulty: 1, question: 'Who wrote "The Very Hungry Caterpillar"?', answers: ['Dr. Seuss', 'Eric Carle', 'Roald Dahl', 'Beatrix Potter'], correctIndex: 1 },
  { id: 'art-1-11', category: 'Art, Language & Literature', difficulty: 1, question: 'What color do you get when you mix red and blue?', answers: ['Green', 'Orange', 'Purple', 'Brown'], correctIndex: 2 },
  { id: 'art-1-12', category: 'Art, Language & Literature', difficulty: 1, question: 'What is the past tense of "go"?', answers: ['Goed', 'Gone', 'Went', 'Going'], correctIndex: 2 },
  { id: 'art-1-13', category: 'Art, Language & Literature', difficulty: 1, question: 'Who wrote "Charlie and the Chocolate Factory"?', answers: ['Roald Dahl', 'J.K. Rowling', 'Enid Blyton', 'C.S. Lewis'], correctIndex: 0 },
  { id: 'art-1-14', category: 'Art, Language & Literature', difficulty: 1, question: 'How many vowels are there in the English alphabet?', answers: ['4', '5', '6', '7'], correctIndex: 1 },
  { id: 'art-1-15', category: 'Art, Language & Literature', difficulty: 1, question: 'What is the main character in "Alice in Wonderland"?', answers: ['Alice', 'Wendy', 'Dorothy', 'Cinderella'], correctIndex: 0 },
  { id: 'art-1-16', category: 'Art, Language & Literature', difficulty: 1, question: 'Who painted the ceiling of the Sistine Chapel?', answers: ['Leonardo da Vinci', 'Michelangelo', 'Raphael', 'Donatello'], correctIndex: 1 },
  
  // Art, Language & Literature - Difficulty 2 (Intermediate)
  { id: 'art-2-1', category: 'Art, Language & Literature', difficulty: 2, question: 'Who wrote "Pride and Prejudice"?', answers: ['Charlotte Bronte', 'Jane Austen', 'Emily Bronte', 'Mary Shelley'], correctIndex: 1 },
  { id: 'art-2-2', category: 'Art, Language & Literature', difficulty: 2, question: 'What literary device uses "like" or "as" to make a comparison?', answers: ['Metaphor', 'Simile', 'Personification', 'Hyperbole'], correctIndex: 1 },
  { id: 'art-2-3', category: 'Art, Language & Literature', difficulty: 2, question: 'Who wrote "1984"?', answers: ['Aldous Huxley', 'George Orwell', 'Ray Bradbury', 'Kurt Vonnegut'], correctIndex: 1 },
  { id: 'art-2-4', category: 'Art, Language & Literature', difficulty: 2, question: 'What is the longest novel ever written?', answers: ['War and Peace', 'Les Miserables', 'In Search of Lost Time', 'Moby Dick'], correctIndex: 2 },
  { id: 'art-2-5', category: 'Art, Language & Literature', difficulty: 2, question: 'Who wrote "The Great Gatsby"?', answers: ['Ernest Hemingway', 'F. Scott Fitzgerald', 'John Steinbeck', 'William Faulkner'], correctIndex: 1 },
  { id: 'art-2-6', category: 'Art, Language & Literature', difficulty: 2, question: 'Which art movement is Salvador Dali associated with?', answers: ['Impressionism', 'Cubism', 'Surrealism', 'Abstract Expressionism'], correctIndex: 2 },
  { id: 'art-2-7', category: 'Art, Language & Literature', difficulty: 2, question: 'Who wrote "Moby Dick"?', answers: ['Nathaniel Hawthorne', 'Herman Melville', 'Edgar Allan Poe', 'Mark Twain'], correctIndex: 1 },
  { id: 'art-2-8', category: 'Art, Language & Literature', difficulty: 2, question: 'What is a haiku?', answers: ['A short story', 'A 3-line Japanese poem', 'A type of novel', 'A painting style'], correctIndex: 1 },
  { id: 'art-2-9', category: 'Art, Language & Literature', difficulty: 2, question: 'Who wrote "The Catcher in the Rye"?', answers: ['J.D. Salinger', 'John Updike', 'Philip Roth', 'Norman Mailer'], correctIndex: 0 },
  { id: 'art-2-10', category: 'Art, Language & Literature', difficulty: 2, question: 'What does "Renaissance" mean in English?', answers: ['Rebirth', 'Rebuilding', 'Revolution', 'Reformation'], correctIndex: 0 },
  { id: 'art-2-11', category: 'Art, Language & Literature', difficulty: 2, question: 'Who wrote "To Kill a Mockingbird"?', answers: ['John Steinbeck', 'Harper Lee', 'Toni Morrison', 'Flannery O\'Connor'], correctIndex: 1 },
  { id: 'art-2-12', category: 'Art, Language & Literature', difficulty: 2, question: 'Which painter is famous for his "drip" technique?', answers: ['Jackson Pollock', 'Andy Warhol', 'Roy Lichtenstein', 'Mark Rothko'], correctIndex: 0 },
  { id: 'art-2-13', category: 'Art, Language & Literature', difficulty: 2, question: 'Who wrote "The Hobbit"?', answers: ['C.S. Lewis', 'J.R.R. Tolkien', 'George R.R. Martin', 'Terry Pratchett'], correctIndex: 1 },
  { id: 'art-2-14', category: 'Art, Language & Literature', difficulty: 2, question: 'What is alliteration?', answers: ['Repetition of vowel sounds', 'Repetition of consonant sounds', 'Repetition of words', 'Repetition of phrases'], correctIndex: 1 },
  { id: 'art-2-15', category: 'Art, Language & Literature', difficulty: 2, question: 'Who wrote "Frankenstein"?', answers: ['Mary Shelley', 'Bram Stoker', 'Edgar Allan Poe', 'H.G. Wells'], correctIndex: 0 },
  { id: 'art-2-16', category: 'Art, Language & Literature', difficulty: 2, question: 'Which architect designed the Guggenheim Museum in New York?', answers: ['Frank Lloyd Wright', 'Louis Sullivan', 'Walter Gropius', 'Le Corbusier'], correctIndex: 0 },
  
  // Art, Language & Literature - Difficulty 3 (Advanced)
  { id: 'art-3-1', category: 'Art, Language & Literature', difficulty: 3, question: 'Who wrote "One Hundred Years of Solitude"?', answers: ['Mario Vargas Llosa', 'Gabriel Garcia Marquez', 'Jorge Luis Borges', 'Julio Cortazar'], correctIndex: 1 },
  { id: 'art-3-2', category: 'Art, Language & Literature', difficulty: 3, question: 'What is the longest epic poem in the world?', answers: ['The Iliad', 'The Mahabharata', 'The Odyssey', 'Beowulf'], correctIndex: 1 },
  { id: 'art-3-3', category: 'Art, Language & Literature', difficulty: 3, question: 'Which literary movement included T.S. Eliot and Ezra Pound?', answers: ['Romanticism', 'Modernism', 'Postmodernism', 'Realism'], correctIndex: 1 },
  { id: 'art-3-4', category: 'Art, Language & Literature', difficulty: 3, question: 'Who painted "Guernica"?', answers: ['Salvador Dali', 'Pablo Picasso', 'Joan Miro', 'Francisco Goya'], correctIndex: 1 },
  
  // Art, Language & Literature - Difficulty 4 (Expert)
  { id: 'art-4-1', category: 'Art, Language & Literature', difficulty: 4, question: 'Who wrote "In Search of Lost Time"?', answers: ['Marcel Proust', 'James Joyce', 'Virginia Woolf', 'William Faulkner'], correctIndex: 0 },
  { id: 'art-4-2', category: 'Art, Language & Literature', difficulty: 4, question: 'Which literary technique involves a story within a story?', answers: ['Frame narrative', 'Stream of consciousness', 'Magical realism', 'Unreliable narrator'], correctIndex: 0 },
  { id: 'art-4-3', category: 'Art, Language & Literature', difficulty: 4, question: 'Who painted "The Garden of Earthly Delights"?', answers: ['Pieter Bruegel', 'Hieronymus Bosch', 'Jan van Eyck', 'Rogier van der Weyden'], correctIndex: 1 },
  { id: 'art-4-4', category: 'Art, Language & Literature', difficulty: 4, question: 'What is the longest word in Shakespeare\'s works?', answers: ['Honorificabilitudinitatibus', 'Antidisestablishmentarianism', 'Supercalifragilisticexpialidocious', 'Pneumonoultramicroscopicsilicovolcanoconiosis'], correctIndex: 0 },

  // ============================================================================
  // PERFORMING ARTS - 32 Questions
  // ============================================================================
  
  // Performing Arts - Difficulty 1 (Basic)
  { id: 'perf-1-1', category: 'Performing Arts', difficulty: 1, question: 'Which instrument has 88 keys?', answers: ['Guitar', 'Violin', 'Piano', 'Flute'], correctIndex: 2 },
  { id: 'perf-1-2', category: 'Performing Arts', difficulty: 1, question: 'What is the art of paper folding called?', answers: ['Origami', 'Kirigami', 'Decoupage', 'Quilling'], correctIndex: 0 },
  { id: 'perf-1-3', category: 'Performing Arts', difficulty: 1, question: 'How many strings does a standard guitar have?', answers: ['4', '5', '6', '7'], correctIndex: 2 },
  { id: 'perf-1-4', category: 'Performing Arts', difficulty: 1, question: 'What do actors perform on?', answers: ['Screen', 'Stage', 'Set', 'All of the above'], correctIndex: 3 },
  { id: 'perf-1-5', category: 'Performing Arts', difficulty: 1, question: 'What is the main female voice type called?', answers: ['Soprano', 'Alto', 'Tenor', 'Bass'], correctIndex: 0 },
  { id: 'perf-1-6', category: 'Performing Arts', difficulty: 1, question: 'Which dance style originated in Argentina?', answers: ['Salsa', 'Tango', 'Flamenco', 'Ballet'], correctIndex: 1 },
  { id: 'perf-1-7', category: 'Performing Arts', difficulty: 1, question: 'What is a person who writes music called?', answers: ['Writer', 'Composer', 'Conductor', 'Musician'], correctIndex: 1 },
  { id: 'perf-1-8', category: 'Performing Arts', difficulty: 1, question: 'Which instrument is the largest in the orchestra?', answers: ['Cello', 'Double Bass', 'Tuba', 'Piano'], correctIndex: 1 },
  { id: 'perf-1-9', category: 'Performing Arts', difficulty: 1, question: 'What is the name of the person who leads an orchestra?', answers: ['Director', 'Conductor', 'Composer', 'Leader'], correctIndex: 1 },
  { id: 'perf-1-10', category: 'Performing Arts', difficulty: 1, question: 'Which style of music originated in New Orleans?', answers: ['Rock', 'Jazz', 'Classical', 'Country'], correctIndex: 1 },
  { id: 'perf-1-11', category: 'Performing Arts', difficulty: 1, question: 'What do you call the written text of a play?', answers: ['Script', 'Book', 'Score', 'Manuscript'], correctIndex: 0 },
  { id: 'perf-1-12', category: 'Performing Arts', difficulty: 1, question: 'Which instrument uses a bow to play?', answers: ['Guitar', 'Piano', 'Violin', 'Flute'], correctIndex: 2 },
  { id: 'perf-1-13', category: 'Performing Arts', difficulty: 1, question: 'What is the art of acting without speaking called?', answers: ['Drama', 'Mime', 'Pantomime', 'Opera'], correctIndex: 1 },
  { id: 'perf-1-14', category: 'Performing Arts', difficulty: 1, question: 'Which dance uses special shoes with metal plates?', answers: ['Ballet', 'Jazz', 'Tap', 'Hip Hop'], correctIndex: 2 },
  { id: 'perf-1-15', category: 'Performing Arts', difficulty: 1, question: 'What is a group of singers called?', answers: ['Orchestra', 'Band', 'Choir', 'Ensemble'], correctIndex: 2 },
  { id: 'perf-1-16', category: 'Performing Arts', difficulty: 1, question: 'Which instrument is also called a "fiddle"?', answers: ['Guitar', 'Violin', 'Cello', 'Banjo'], correctIndex: 1 },
  
  // Performing Arts - Difficulty 2 (Intermediate)
  { id: 'perf-2-1', category: 'Performing Arts', difficulty: 2, question: 'Which instrument belongs to the brass family?', answers: ['Flute', 'Violin', 'Trumpet', 'Clarinet'], correctIndex: 2 },
  { id: 'perf-2-2', category: 'Performing Arts', difficulty: 2, question: 'What is the highest female singing voice?', answers: ['Alto', 'Soprano', 'Mezzo-soprano', 'Contralto'], correctIndex: 1 },
  { id: 'perf-2-3', category: 'Performing Arts', difficulty: 2, question: 'Which famous ballet features a swan princess?', answers: ['The Nutcracker', 'Swan Lake', 'Giselle', 'Sleeping Beauty'], correctIndex: 1 },
  { id: 'perf-2-4', category: 'Performing Arts', difficulty: 2, question: 'What is the name of the German composer who became completely deaf?', answers: ['Mozart', 'Beethoven', 'Bach', 'Haydn'], correctIndex: 1 },
  { id: 'perf-2-5', category: 'Performing Arts', difficulty: 2, question: 'Which instrument has pedals to change pitch?', answers: ['Violin', 'Cello', 'Harp', 'Guitar'], correctIndex: 2 },
  { id: 'perf-2-6', category: 'Performing Arts', difficulty: 2, question: 'What does "forte" mean in music?', answers: ['Soft', 'Loud', 'Fast', 'Slow'], correctIndex: 1 },
  { id: 'perf-2-7', category: 'Performing Arts', difficulty: 2, question: 'Which theater district is famous in New York City?', answers: ['Hollywood', 'Broadway', 'West End', 'Shakespeare'], correctIndex: 1 },
  { id: 'perf-2-8', category: 'Performing Arts', difficulty: 2, question: 'What is a play with music and singing called?', answers: ['Opera', 'Musical', 'Operetta', 'Both B and C'], correctIndex: 3 },
  { id: 'perf-2-9', category: 'Performing Arts', difficulty: 2, question: 'Which composer wrote "The Four Seasons"?', answers: ['Bach', 'Mozart', 'Vivaldi', 'Handel'], correctIndex: 2 },
  { id: 'perf-2-10', category: 'Performing Arts', difficulty: 2, question: 'What is the name of the wooden hammer used in a piano?', answers: ['Mallet', 'Striker', 'Hammer', 'Beater'], correctIndex: 2 },
  { id: 'perf-2-11', category: 'Performing Arts', difficulty: 2, question: 'Which dance originated in the Caribbean?', answers: ['Tango', 'Salsa', 'Flamenco', 'Ballet'], correctIndex: 1 },
  { id: 'perf-2-12', category: 'Performing Arts', difficulty: 2, question: 'What is a group of four musicians called?', answers: ['Duo', 'Trio', 'Quartet', 'Quintet'], correctIndex: 2 },
  { id: 'perf-2-13', category: 'Performing Arts', difficulty: 2, question: 'Which instrument belongs to the woodwind family?', answers: ['Trumpet', 'Violin', 'Oboe', 'Trombone'], correctIndex: 2 },
  { id: 'perf-2-14', category: 'Performing Arts', difficulty: 2, question: 'What is the name of the large drum in an orchestra?', answers: ['Snare drum', 'Tom-tom', 'Bass drum', 'Timpani'], correctIndex: 2 },
  { id: 'perf-2-15', category: 'Performing Arts', difficulty: 2, question: 'Which opera composer wrote "The Barber of Seville"?', answers: ['Verdi', 'Puccini', 'Rossini', 'Mozart'], correctIndex: 2 },
  { id: 'perf-2-16', category: 'Performing Arts', difficulty: 2, question: 'What is the term for singing without instrumental accompaniment?', answers: ['A capella', 'Solo', 'Duet', 'Chorus'], correctIndex: 0 },
  
  // Performing Arts - Difficulty 3 (Advanced)
  { id: 'perf-3-1', category: 'Performing Arts', difficulty: 3, question: 'Who composed the "Moonlight Sonata"?', answers: ['Mozart', 'Beethoven', 'Chopin', 'Brahms'], correctIndex: 1 },
  { id: 'perf-3-2', category: 'Performing Arts', difficulty: 3, question: 'What is the name of the technique where dancers stand on their toes?', answers: ['Pirouette', 'En pointe', 'Arabesque', 'Plie'], correctIndex: 1 },
  { id: 'perf-3-3', category: 'Performing Arts', difficulty: 3, question: 'Which composer wrote the "Nutcracker Suite"?', answers: ['Mozart', 'Beethoven', 'Tchaikovsky', 'Stravinsky'], correctIndex: 2 },
  { id: 'perf-3-4', category: 'Performing Arts', difficulty: 3, question: 'What is the term for the speed of a musical piece?', answers: ['Dynamics', 'Tempo', 'Rhythm', 'Pitch'], correctIndex: 1 },
  
  // Performing Arts - Difficulty 4 (Expert)
  { id: 'perf-4-1', category: 'Performing Arts', difficulty: 4, question: 'Who composed the opera "Tristan und Isolde"?', answers: ['Mozart', 'Wagner', 'Verdi', 'Puccini'], correctIndex: 1 },
  { id: 'perf-4-2', category: 'Performing Arts', difficulty: 4, question: 'What is the term for a musical composition in three parts or sections?', answers: ['Binary form', 'Ternary form', 'Rondo', 'Fugue'], correctIndex: 1 },
  { id: 'perf-4-3', category: 'Performing Arts', difficulty: 4, question: 'Which famous opera house is located in Milan?', answers: ['La Scala', 'Metropolitan Opera', 'Royal Opera House', 'Vienna State Opera'], correctIndex: 0 },
  { id: 'perf-4-4', category: 'Performing Arts', difficulty: 4, question: 'What is the twelve-tone technique associated with?', answers: ['Serialism', 'Impressionism', 'Expressionism', 'Minimalism'], correctIndex: 0 },

  // ============================================================================
  // SPORTS, HOBBIES & PETS - 36 Questions
  // ============================================================================
  
  // Sports - Difficulty 1 (Basic)
  { id: 'sport-1-1', category: 'Sports, Hobbies & Pets', difficulty: 1, question: 'How many players are on a basketball team?', answers: ['4', '5', '6', '7'], correctIndex: 1 },
  { id: 'sport-1-2', category: 'Sports, Hobbies & Pets', difficulty: 1, question: 'In which sport would you perform a slam dunk?', answers: ['Football', 'Basketball', 'Tennis', 'Golf'], correctIndex: 1 },
  { id: 'sport-1-3', category: 'Sports, Hobbies & Pets', difficulty: 1, question: 'What color are the goal posts in American football?', answers: ['Red', 'Blue', 'Yellow', 'Green'], correctIndex: 2 },
  { id: 'sport-1-4', category: 'Sports, Hobbies & Pets', difficulty: 1, question: 'How many holes are played in a standard round of golf?', answers: ['9', '12', '15', '18'], correctIndex: 3 },
  { id: 'sport-1-5', category: 'Sports, Hobbies & Pets', difficulty: 1, question: 'Which sport uses a racket and a shuttlecock?', answers: ['Tennis', 'Badminton', 'Squash', 'Table Tennis'], correctIndex: 1 },
  { id: 'sport-1-6', category: 'Sports, Hobbies & Pets', difficulty: 1, question: 'How many bases are there in baseball?', answers: ['2', '3', '4', '5'], correctIndex: 2 },
  { id: 'sport-1-7', category: 'Sports, Hobbies & Pets', difficulty: 1, question: 'In which sport do you use a bat and ball on a pitch?', answers: ['Golf', 'Baseball', 'Cricket', 'Both B and C'], correctIndex: 3 },
  { id: 'sport-1-8', category: 'Sports, Hobbies & Pets', difficulty: 1, question: 'What animal is commonly kept as a pet and says "meow"?', answers: ['Dog', 'Cat', 'Bird', 'Fish'], correctIndex: 1 },
  { id: 'sport-1-9', category: 'Sports, Hobbies & Pets', difficulty: 1, question: 'How many players are on a soccer team on the field?', answers: ['9', '10', '11', '12'], correctIndex: 2 },
  { id: 'sport-1-10', category: 'Sports, Hobbies & Pets', difficulty: 1, question: 'Which sport is played on ice with sticks and a puck?', answers: ['Figure Skating', 'Ice Hockey', 'Curling', 'Speed Skating'], correctIndex: 1 },
  { id: 'sport-1-11', category: 'Sports, Hobbies & Pets', difficulty: 1, question: 'What do you call a score of one under par in golf?', answers: ['Eagle', 'Birdie', 'Bogey', 'Par'], correctIndex: 1 },
  { id: 'sport-1-12', category: 'Sports, Hobbies & Pets', difficulty: 1, question: 'How many strikes make an out in baseball?', answers: ['2', '3', '4', '5'], correctIndex: 1 },
  { id: 'sport-1-13', category: 'Sports, Hobbies & Pets', difficulty: 1, question: 'Which animal is known as "man\'s best friend"?', answers: ['Cat', 'Dog', 'Horse', 'Bird'], correctIndex: 1 },
  { id: 'sport-1-14', category: 'Sports, Hobbies & Pets', difficulty: 1, question: 'In tennis, what is the score when both players have 40?', answers: ['Match point', 'Deuce', 'Advantage', 'Game'], correctIndex: 1 },
  { id: 'sport-1-15', category: 'Sports, Hobbies & Pets', difficulty: 1, question: 'How many rings are there in the Olympic symbol?', answers: ['3', '4', '5', '6'], correctIndex: 2 },
  { id: 'sport-1-16', category: 'Sports, Hobbies & Pets', difficulty: 1, question: 'Which sport is played in a swimming pool?', answers: ['Basketball', 'Swimming', 'Soccer', 'Hockey'], correctIndex: 1 },
  { id: 'sport-1-17', category: 'Sports, Hobbies & Pets', difficulty: 1, question: 'What do you use to hit a golf ball?', answers: ['Bat', 'Club', 'Racket', 'Stick'], correctIndex: 1 },
  { id: 'sport-1-18', category: 'Sports, Hobbies & Pets', difficulty: 1, question: 'How many feet long is a standard swimming pool?', answers: ['25', '50', '75', '100'], correctIndex: 1 },
  
  // Sports - Difficulty 2 (Intermediate)
  { id: 'sport-2-1', category: 'Sports, Hobbies & Pets', difficulty: 2, question: 'How many points is a touchdown worth in American football?', answers: ['3', '6', '7', '2'], correctIndex: 1 },
  { id: 'sport-2-2', category: 'Sports, Hobbies & Pets', difficulty: 2, question: 'Which country won the first FIFA World Cup?', answers: ['Brazil', 'Uruguay', 'Argentina', 'England'], correctIndex: 1 },
  { id: 'sport-2-3', category: 'Sports, Hobbies & Pets', difficulty: 2, question: 'In which sport can you get a "hat trick"?', answers: ['Only soccer', 'Only hockey', 'Any goal-scoring sport', 'Only cricket'], correctIndex: 2 },
  { id: 'sport-2-4', category: 'Sports, Hobbies & Pets', difficulty: 2, question: 'What is the maximum score in a single game of bowling?', answers: ['100', '200', '300', '400'], correctIndex: 2 },
  { id: 'sport-2-5', category: 'Sports, Hobbies & Pets', difficulty: 2, question: 'How long is a marathon in kilometers?', answers: ['21.1', '42.195', '50', '100'], correctIndex: 1 },
  { id: 'sport-2-6', category: 'Sports, Hobbies & Pets', difficulty: 2, question: 'Which sport uses the term "love" for zero score?', answers: ['Golf', 'Tennis', 'Badminton', 'Cricket'], correctIndex: 1 },
  { id: 'sport-2-7', category: 'Sports, Hobbies & Pets', difficulty: 2, question: 'How many periods are in a standard ice hockey game?', answers: ['2', '3', '4', '5'], correctIndex: 1 },
  { id: 'sport-2-8', category: 'Sports, Hobbies & Pets', difficulty: 2, question: 'Which Grand Slam tennis tournament is played on grass?', answers: ['US Open', 'Australian Open', 'French Open', 'Wimbledon'], correctIndex: 3 },
  { id: 'sport-2-9', category: 'Sports, Hobbies & Pets', difficulty: 2, question: 'What is the diameter of a basketball hoop in inches?', answers: ['16', '18', '20', '22'], correctIndex: 1 },
  { id: 'sport-2-10', category: 'Sports, Hobbies & Pets', difficulty: 2, question: 'Which animal is the fastest land animal?', answers: ['Cheetah', 'Lion', 'Leopard', 'Gazelle'], correctIndex: 0 },
  { id: 'sport-2-11', category: 'Sports, Hobbies & Pets', difficulty: 2, question: 'How many players are on a volleyball team on the court?', answers: ['4', '5', '6', '7'], correctIndex: 2 },
  { id: 'sport-2-12', category: 'Sports, Hobbies & Pets', difficulty: 2, question: 'What is the highest belt color in martial arts?', answers: ['Red', 'Brown', 'Black', 'White'], correctIndex: 2 },
  { id: 'sport-2-13', category: 'Sports, Hobbies & Pets', difficulty: 2, question: 'How many innings are in a standard baseball game?', answers: ['7', '8', '9', '10'], correctIndex: 2 },
  { id: 'sport-2-14', category: 'Sports, Hobbies & Pets', difficulty: 2, question: 'Which sport is played at Wimbledon?', answers: ['Cricket', 'Tennis', 'Golf', 'Rugby'], correctIndex: 1 },
  { id: 'sport-2-15', category: 'Sports, Hobbies & Pets', difficulty: 2, question: 'How many lives is a cat said to have?', answers: ['7', '8', '9', '10'], correctIndex: 2 },
  { id: 'sport-2-16', category: 'Sports, Hobbies & Pets', difficulty: 2, question: 'What is the term for three strikes in a row in bowling?', answers: ['Triple', 'Turkey', 'Trio', 'Strikeout'], correctIndex: 1 },
  
  // Sports - Difficulty 3 (Advanced)
  { id: 'sport-3-1', category: 'Sports, Hobbies & Pets', difficulty: 3, question: 'Which country has won the most FIFA World Cups?', answers: ['Germany', 'Argentina', 'Brazil', 'Italy'], correctIndex: 2 },
  { id: 'sport-3-2', category: 'Sports, Hobbies & Pets', difficulty: 3, question: 'What is the world record for the 100m sprint?', answers: ['9.58 seconds', '9.63 seconds', '9.69 seconds', '9.72 seconds'], correctIndex: 0 },
  { id: 'sport-3-3', category: 'Sports, Hobbies & Pets', difficulty: 3, question: 'How many championships did Michael Jordan win with the Bulls?', answers: ['4', '5', '6', '7'], correctIndex: 2 },
  { id: 'sport-3-4', category: 'Sports, Hobbies & Pets', difficulty: 3, question: 'Which horse won the Triple Crown in 2015?', answers: ['Secretariat', 'American Pharoah', 'Justify', 'Seattle Slew'], correctIndex: 1 },
  
  // Sports - Difficulty 4 (Expert)
  { id: 'sport-4-1', category: 'Sports, Hobbies & Pets', difficulty: 4, question: 'What is the world record for the marathon?', answers: ['2:00:25', '2:01:09', '2:02:57', '2:03:38'], correctIndex: 0 },
  { id: 'sport-4-2', category: 'Sports, Hobbies & Pets', difficulty: 4, question: 'How many consecutive free throws did Steph Curry make?', answers: ['68', '78', '88', '98'], correctIndex: 1 },
  { id: 'sport-4-3', category: 'Sports, Hobbies & Pets', difficulty: 4, question: 'Which tennis player has won the most Grand Slam titles?', answers: ['Roger Federer', 'Rafael Nadal', 'Novak Djokovic', 'Pete Sampras'], correctIndex: 2 },
  { id: 'sport-4-4', category: 'Sports, Hobbies & Pets', difficulty: 4, question: 'What is the maximum break in snooker?', answers: ['147', '155', '148', '146'], correctIndex: 0 },

  // ============================================================================
  // RELIGION & PHILOSOPHY - 36 Questions
  // ============================================================================
  
  // Religion & Philosophy - Difficulty 1 (Basic)
  { id: 'rel-1-1', category: 'Religion & Philosophy', difficulty: 1, question: 'Who is the founder of Buddhism?', answers: ['Confucius', 'Laozi', 'Siddhartha Gautama', 'Mahavira'], correctIndex: 2 },
  { id: 'rel-1-2', category: 'Religion & Philosophy', difficulty: 1, question: 'What is the holy book of Christianity?', answers: ['Quran', 'Torah', 'Bible', 'Vedas'], correctIndex: 2 },
  { id: 'rel-1-3', category: 'Religion & Philosophy', difficulty: 1, question: 'Which religion follows the teachings of Muhammad?', answers: ['Christianity', 'Judaism', 'Islam', 'Hinduism'], correctIndex: 2 },
  { id: 'rel-1-4', category: 'Religion & Philosophy', difficulty: 1, question: 'What is the holy book of Islam called?', answers: ['Bible', 'Torah', 'Quran', 'Vedas'], correctIndex: 2 },
  { id: 'rel-1-5', category: 'Religion & Philosophy', difficulty: 1, question: 'Which religion uses the Torah as its holy book?', answers: ['Christianity', 'Islam', 'Judaism', 'Buddhism'], correctIndex: 2 },
  { id: 'rel-1-6', category: 'Religion & Philosophy', difficulty: 1, question: 'Who was the first Pope?', answers: ['Paul', 'Peter', 'John', 'Matthew'], correctIndex: 1 },
  { id: 'rel-1-7', category: 'Religion & Philosophy', difficulty: 1, question: 'Which religion is associated with the caste system?', answers: ['Buddhism', 'Hinduism', 'Islam', 'Christianity'], correctIndex: 1 },
  { id: 'rel-1-8', category: 'Religion & Philosophy', difficulty: 1, question: 'What is the oldest major world religion?', answers: ['Christianity', 'Islam', 'Judaism', 'Hinduism'], correctIndex: 3 },
  { id: 'rel-1-9', category: 'Religion & Philosophy', difficulty: 1, question: 'Which religion celebrates Diwali?', answers: ['Buddhism', 'Hinduism', 'Islam', 'Christianity'], correctIndex: 1 },
  { id: 'rel-1-10', category: 'Religion & Philosophy', difficulty: 1, question: 'What do Muslims call their pilgrimage to Mecca?', answers: ['Hajj', 'Ramadan', 'Eid', 'Zakat'], correctIndex: 0 },
  { id: 'rel-1-11', category: 'Religion & Philosophy', difficulty: 1, question: 'Which religion celebrates Hanukkah?', answers: ['Christianity', 'Islam', 'Judaism', 'Hinduism'], correctIndex: 2 },
  { id: 'rel-1-12', category: 'Religion & Philosophy', difficulty: 1, question: 'Who is considered the father of monotheism?', answers: ['Moses', 'Abraham', 'Jesus', 'Muhammad'], correctIndex: 1 },
  { id: 'rel-1-13', category: 'Religion & Philosophy', difficulty: 1, question: 'What is the Christian celebration of Jesus\' birth called?', answers: ['Easter', 'Christmas', 'Lent', 'Advent'], correctIndex: 1 },
  { id: 'rel-1-14', category: 'Religion & Philosophy', difficulty: 1, question: 'Which religion was founded by Guru Nanak?', answers: ['Hinduism', 'Buddhism', 'Sikhism', 'Jainism'], correctIndex: 2 },
  { id: 'rel-1-15', category: 'Religion & Philosophy', difficulty: 1, question: 'What is the holy city of Islam?', answers: ['Jerusalem', 'Medina', 'Mecca', 'Damascus'], correctIndex: 2 },
  { id: 'rel-1-16', category: 'Religion & Philosophy', difficulty: 1, question: 'Which religion emphasizes the Eightfold Path?', answers: ['Hinduism', 'Buddhism', 'Taoism', 'Confucianism'], correctIndex: 1 },
  { id: 'rel-1-17', category: 'Religion & Philosophy', difficulty: 1, question: 'What is the Jewish coming-of-age ceremony for boys?', answers: ['Bat Mitzvah', 'Bar Mitzvah', 'Confirmation', 'Communion'], correctIndex: 1 },
  { id: 'rel-1-18', category: 'Religion & Philosophy', difficulty: 1, question: 'Which philosophy emphasizes harmony with nature?', answers: ['Confucianism', 'Taoism', 'Legalism', 'Buddhism'], correctIndex: 1 },
  
  // Religion & Philosophy - Difficulty 2 (Intermediate)
  { id: 'rel-2-1', category: 'Religion & Philosophy', difficulty: 2, question: 'Which Greek philosopher was the teacher of Aristotle?', answers: ['Socrates', 'Plato', 'Pythagoras', 'Heraclitus'], correctIndex: 1 },
  { id: 'rel-2-2', category: 'Religion & Philosophy', difficulty: 2, question: 'What are the Five Pillars of Islam?', answers: ['Basic acts of worship', 'Books of the Quran', 'Holy cities', 'Prophets'], correctIndex: 0 },
  { id: 'rel-2-3', category: 'Religion & Philosophy', difficulty: 2, question: 'Which philosopher wrote "The Republic"?', answers: ['Aristotle', 'Plato', 'Socrates', 'Epicurus'], correctIndex: 1 },
  { id: 'rel-2-4', category: 'Religion & Philosophy', difficulty: 2, question: 'What is the concept of "karma" in Hinduism?', answers: ['Destiny', 'Action and its consequences', 'Reincarnation', 'Enlightenment'], correctIndex: 1 },
  { id: 'rel-2-5', category: 'Religion & Philosophy', difficulty: 2, question: 'Who is considered the father of Western philosophy?', answers: ['Plato', 'Aristotle', 'Socrates', 'Heraclitus'], correctIndex: 2 },
  { id: 'rel-2-6', category: 'Religion & Philosophy', difficulty: 2, question: 'What is the Christian doctrine of the Trinity?', answers: ['Three gods', 'God in three persons', 'Three holy books', 'Three prophets'], correctIndex: 1 },
  { id: 'rel-2-7', category: 'Religion & Philosophy', difficulty: 2, question: 'Which philosopher is known for "Cogito, ergo sum"?', answers: ['Plato', 'Descartes', 'Kant', 'Nietzsche'], correctIndex: 1 },
  { id: 'rel-2-8', category: 'Religion & Philosophy', difficulty: 2, question: 'What is the Buddhist concept of ultimate enlightenment?', answers: ['Karma', 'Dharma', 'Nirvana', 'Samsara'], correctIndex: 2 },
  { id: 'rel-2-9', category: 'Religion & Philosophy', difficulty: 2, question: 'Who wrote "Thus Spoke Zarathustra"?', answers: ['Kant', 'Hegel', 'Nietzsche', 'Schopenhauer'], correctIndex: 2 },
  { id: 'rel-2-10', category: 'Religion & Philosophy', difficulty: 2, question: 'What is the Jewish day of rest called?', answers: ['Sunday', 'Sabbath', 'Friday', 'Saturday'], correctIndex: 3 },
  { id: 'rel-2-11', category: 'Religion & Philosophy', difficulty: 2, question: 'Which philosophical school emphasized pleasure as the highest good?', answers: ['Stoicism', 'Epicureanism', 'Skepticism', 'Cynicism'], correctIndex: 1 },
  { id: 'rel-2-12', category: 'Religion & Philosophy', difficulty: 2, question: 'What does "nirvana" literally mean in Sanskrit?', answers: ['Peace', 'Blown out', 'Enlightened', 'Liberated'], correctIndex: 1 },
  { id: 'rel-2-13', category: 'Religion & Philosophy', difficulty: 2, question: 'Who wrote "Critique of Pure Reason"?', answers: ['Hegel', 'Kant', 'Locke', 'Hume'], correctIndex: 1 },
  { id: 'rel-2-14', category: 'Religion & Philosophy', difficulty: 2, question: 'What is the Islamic term for struggle or striving?', answers: ['Hajj', 'Jihad', 'Sharia', 'Zakat'], correctIndex: 1 },
  { id: 'rel-2-15', category: 'Religion & Philosophy', difficulty: 2, question: 'Which philosopher founded the Academy in Athens?', answers: ['Socrates', 'Plato', 'Aristotle', 'Epicurus'], correctIndex: 1 },
  { id: 'rel-2-16', category: 'Religion & Philosophy', difficulty: 2, question: 'What is the Hindu concept of cosmic order?', answers: ['Karma', 'Dharma', 'Maya', 'Atman'], correctIndex: 1 },
  
  // Religion & Philosophy - Difficulty 3 (Advanced)
  { id: 'rel-3-1', category: 'Religion & Philosophy', difficulty: 3, question: 'What is the ontological argument for God\'s existence?', answers: ['Cosmological', 'Teleological', 'A priori proof', 'Moral argument'], correctIndex: 2 },
  { id: 'rel-3-2', category: 'Religion & Philosophy', difficulty: 3, question: 'Who wrote "Summa Theologica"?', answers: ['Augustine', 'Aquinas', 'Anselm', 'Duns Scotus'], correctIndex: 1 },
  { id: 'rel-3-3', category: 'Religion & Philosophy', difficulty: 3, question: 'What is the concept of "maya" in Hindu philosophy?', answers: ['Illusion', 'Reality', 'Enlightenment', 'Action'], correctIndex: 0 },
  { id: 'rel-3-4', category: 'Religion & Philosophy', difficulty: 3, question: 'Which philosopher developed the theory of Forms?', answers: ['Socrates', 'Plato', 'Aristotle', 'Plotinus'], correctIndex: 1 },
  
  // Religion & Philosophy - Difficulty 4 (Expert)
  { id: 'rel-4-1', category: 'Religion & Philosophy', difficulty: 4, question: 'What is the problem of evil in philosophy of religion?', answers: ['Theodicy', 'Eschatology', 'Soteriology', 'Christology'], correctIndex: 0 },
  { id: 'rel-4-2', category: 'Religion & Philosophy', difficulty: 4, question: 'Who argued for "divine command theory" of ethics?', answers: ['Plato', 'Anselm', 'Aquinas', 'Both B and C'], correctIndex: 3 },
  { id: 'rel-4-3', category: 'Religion & Philosophy', difficulty: 4, question: 'What is the doctrine of transubstantiation?', answers: ['Baptism', 'Eucharist becomes body/blood', 'Confirmation', 'Holy orders'], correctIndex: 1 },
  { id: 'rel-4-4', category: 'Religion & Philosophy', difficulty: 4, question: 'Which philosopher developed the concept of the Ubermensch?', answers: ['Kierkegaard', 'Nietzsche', 'Schopenhauer', 'Hegel'], correctIndex: 1 },

  // ============================================================================
  // SOCIAL SCIENCE - 36 Questions
  // ============================================================================
  
  // Social Science - Difficulty 1 (Basic)
  { id: 'soc-1-1', category: 'Social Science', difficulty: 1, question: 'What is the study of human societies called?', answers: ['Psychology', 'Sociology', 'Biology', 'Chemistry'], correctIndex: 1 },
  { id: 'soc-1-2', category: 'Social Science', difficulty: 1, question: 'What does GDP stand for?', answers: ['Global Development Plan', 'Gross Domestic Product', 'General Data Protection', 'Government Development Program'], correctIndex: 1 },
  { id: 'soc-1-3', category: 'Social Science', difficulty: 1, question: 'Who is the head of state in the United States?', answers: ['Prime Minister', 'President', 'King', 'Chancellor'], correctIndex: 1 },
  { id: 'soc-1-4', category: 'Social Science', difficulty: 1, question: 'What is the study of the mind called?', answers: ['Sociology', 'Psychology', 'Anthropology', 'Biology'], correctIndex: 1 },
  { id: 'soc-1-5', category: 'Social Science', difficulty: 1, question: 'How many branches of government does the US have?', answers: ['2', '3', '4', '5'], correctIndex: 1 },
  { id: 'soc-1-6', category: 'Social Science', difficulty: 1, question: 'What is money earned from work called?', answers: ['Tax', 'Salary/Wage', 'Interest', 'Rent'], correctIndex: 1 },
  { id: 'soc-1-7', category: 'Social Science', difficulty: 1, question: 'What do you call a person who starts a business?', answers: ['Manager', 'Entrepreneur', 'Investor', 'Employee'], correctIndex: 1 },
  { id: 'soc-1-8', category: 'Social Science', difficulty: 1, question: 'What is the study of past human cultures?', answers: ['History', 'Archaeology', 'Anthropology', 'Sociology'], correctIndex: 1 },
  { id: 'soc-1-9', category: 'Social Science', difficulty: 1, question: 'What is a community of people with shared culture?', answers: ['Nation', 'Society', 'Civilization', 'Tribe'], correctIndex: 1 },
  { id: 'soc-1-10', category: 'Social Science', difficulty: 1, question: 'What is the legal voting age in most countries?', answers: ['16', '18', '20', '21'], correctIndex: 1 },
  { id: 'soc-1-11', category: 'Social Science', difficulty: 1, question: 'What does a red traffic light mean?', answers: ['Go', 'Stop', 'Slow down', 'Yield'], correctIndex: 1 },
  { id: 'soc-1-12', category: 'Social Science', difficulty: 1, question: 'What is the largest organ of socialization in society?', answers: ['School', 'Family', 'Church', 'Media'], correctIndex: 1 },
  { id: 'soc-1-13', category: 'Social Science', difficulty: 1, question: 'What do economists study?', answers: ['Politics', 'Economy', 'Environment', 'Technology'], correctIndex: 1 },
  { id: 'soc-1-14', category: 'Social Science', difficulty: 1, question: 'What is a written law called?', answers: ['Statute', 'Constitution', 'Bill', 'Act'], correctIndex: 0 },
  { id: 'soc-1-15', category: 'Social Science', difficulty: 1, question: 'How many years are in a decade?', answers: ['5', '10', '50', '100'], correctIndex: 1 },
  { id: 'soc-1-16', category: 'Social Science', difficulty: 1, question: 'What is the basic unit of society?', answers: ['Individual', 'Family', 'Community', 'Nation'], correctIndex: 1 },
  { id: 'soc-1-17', category: 'Social Science', difficulty: 1, question: 'What do you call a person who cannot read or write?', answers: ['Illiterate', 'Uneducated', 'Ignorant', 'Untrained'], correctIndex: 0 },
  { id: 'soc-1-18', category: 'Social Science', difficulty: 1, question: 'What is the term for a group of people living in an area?', answers: ['Community', 'Population', 'Society', 'Nation'], correctIndex: 0 },
  
  // Social Science - Difficulty 2 (Intermediate)
  { id: 'soc-2-1', category: 'Social Science', difficulty: 2, question: 'What is the law of supply and demand?', answers: ['Government regulation', 'Economic principle', 'Legal doctrine', 'Social norm'], correctIndex: 1 },
  { id: 'soc-2-2', category: 'Social Science', difficulty: 2, question: 'Who wrote "The Wealth of Nations"?', answers: ['Karl Marx', 'Adam Smith', 'John Maynard Keynes', 'Milton Friedman'], correctIndex: 1 },
  { id: 'soc-2-3', category: 'Social Science', difficulty: 2, question: 'What is inflation?', answers: ['Economic growth', 'Rising prices', 'Job creation', 'Currency value increase'], correctIndex: 1 },
  { id: 'soc-2-4', category: 'Social Science', difficulty: 2, question: 'What is a monopoly?', answers: ['Many sellers', 'Single seller', 'Few sellers', 'Government control'], correctIndex: 1 },
  { id: 'soc-2-5', category: 'Social Science', difficulty: 2, question: 'What does UNICEF stand for?', answers: ['United Nations International Children\'s Emergency Fund', 'United Nations International Cultural Education Fund', 'Universal Children\'s Fund', 'United Nations Children\'s Foundation'], correctIndex: 0 },
  { id: 'soc-2-6', category: 'Social Science', difficulty: 2, question: 'What is the study of human evolution called?', answers: ['Anthropology', 'Paleontology', 'Biology', 'Genetics'], correctIndex: 0 },
  { id: 'soc-2-7', category: 'Social Science', difficulty: 2, question: 'Which economic system is based on supply and demand?', answers: ['Communism', 'Socialism', 'Capitalism', 'Feudalism'], correctIndex: 2 },
  { id: 'soc-2-8', category: 'Social Science', difficulty: 2, question: 'What is the study of population called?', answers: ['Sociology', 'Demography', 'Geography', 'Statistics'], correctIndex: 1 },
  { id: 'soc-2-9', category: 'Social Science', difficulty: 2, question: 'What is currency devaluation?', answers: ['Value increase', 'Value decrease', 'Exchange', 'Stability'], correctIndex: 1 },
  { id: 'soc-2-10', category: 'Social Science', difficulty: 2, question: 'Who is considered the father of economics?', answers: ['Karl Marx', 'Adam Smith', 'John Maynard Keynes', 'Milton Friedman'], correctIndex: 1 },
  { id: 'soc-2-11', category: 'Social Science', difficulty: 2, question: 'What is a developing country?', answers: ['Highly industrialized', 'Low industrialization', ' communist', 'European'], correctIndex: 1 },
  { id: 'soc-2-12', category: 'Social Science', difficulty: 2, question: 'What is the World Trade Organization?', answers: ['Military alliance', 'Trade regulation body', 'Environmental group', 'Human rights organization'], correctIndex: 1 },
  { id: 'soc-2-13', category: 'Social Science', difficulty: 2, question: 'What is the difference between imports and exports?', answers: ['Trade balance', 'Production', 'Consumption', 'GDP'], correctIndex: 0 },
  { id: 'soc-2-14', category: 'Social Science', difficulty: 2, question: 'What is a census?', answers: ['Population count', 'Economic survey', 'Military draft', 'Tax assessment'], correctIndex: 0 },
  { id: 'soc-2-15', category: 'Social Science', difficulty: 2, question: 'What is the European Union?', answers: ['Military alliance', 'Political and economic union', 'Trade agreement', 'Currency union'], correctIndex: 1 },
  { id: 'soc-2-16', category: 'Social Science', difficulty: 2, question: 'What is a stock market?', answers: ['Bank', 'Exchange for buying/selling shares', 'Government office', 'Retail store'], correctIndex: 1 },
  
  // Social Science - Difficulty 3 (Advanced)
  { id: 'soc-3-1', category: 'Social Science', difficulty: 3, question: 'What is Keynesian economics?', answers: ['Free market', 'Government intervention in economy', 'Communism', 'Laissez-faire'], correctIndex: 1 },
  { id: 'soc-3-2', category: 'Social Science', difficulty: 3, question: 'What is the Gini coefficient used to measure?', answers: ['GDP', 'Income inequality', 'Population growth', 'Unemployment'], correctIndex: 1 },
  { id: 'soc-3-3', category: 'Social Science', difficulty: 3, question: 'What is comparative advantage in trade?', answers: ['Lower absolute cost', 'Lower opportunity cost', 'Higher quality', 'Government subsidy'], correctIndex: 1 },
  { id: 'soc-3-4', category: 'Social Science', difficulty: 3, question: 'What is social stratification?', answers: ['Social mobility', 'Social hierarchy', 'Social equality', 'Social change'], correctIndex: 1 },
  { id: 'soc-3-5', category: 'Social Science', difficulty: 3, question: 'What is the Human Development Index?', answers: ['Economic growth', 'Composite index of health, education, and income', 'Population density', 'Trade balance'], correctIndex: 1 },
  { id: 'soc-3-6', category: 'Social Science', difficulty: 3, question: 'What is structural functionalism?', answers: ['Conflict theory', 'Theory that sees society as complex system', 'Symbolic interactionism', 'Exchange theory'], correctIndex: 1 },
  { id: 'soc-3-7', category: 'Social Science', difficulty: 3, question: 'What is the Bretton Woods system?', answers: ['Military alliance', 'International monetary system', 'Trade agreement', 'Political union'], correctIndex: 1 },
  { id: 'soc-3-8', category: 'Social Science', difficulty: 3, question: 'What is the difference between qualitative and quantitative research?', answers: ['Numbers vs. descriptions', 'Descriptions vs. numbers', 'Primary vs. secondary', 'Theory vs. practice'], correctIndex: 1 },
  
  // Social Science - Difficulty 4 (Expert)
  { id: 'soc-4-1', category: 'Social Science', difficulty: 4, question: 'What is the Lucas critique in economics?', answers: ['Policy evaluation', 'Traditional policy evaluation is flawed', 'Market efficiency', 'Behavioral economics'], correctIndex: 1 },
  { id: 'soc-4-2', category: 'Social Science', difficulty: 4, question: 'What is the difference between positive and normative economics?', answers: ['What is vs. what ought to be', 'Active vs. passive', 'Good vs. bad', 'True vs. false'], correctIndex: 0 },
  { id: 'soc-4-3', category: 'Social Science', difficulty: 4, question: 'What is the Coase theorem?', answers: ['Property rights', 'Bargaining can solve externalities', 'Market failure', 'Public goods'], correctIndex: 1 },
  { id: 'soc-4-4', category: 'Social Science', difficulty: 4, question: 'What is ontological security in sociology?', answers: ['Economic safety', 'Sense of continuity and order', 'Physical safety', 'Job security'], correctIndex: 1 },

  // ============================================================================
  // ADVANCED PHYSICS & COMPUTER ENGINEERING - Difficulty 4 (Expert)
  // ============================================================================
  
  // Quantum Field Theory & Particle Physics
  { id: 'phys-4-1', category: 'Physical Science', difficulty: 4, question: 'What are vacuum fluctuations in quantum field theory?', answers: ['Permanent particles in vacuum', 'Temporary particle-antiparticle pairs', 'Residual thermal energy', 'Electromagnetic interference'], correctIndex: 1 },
  { id: 'phys-4-2', category: 'Physical Science', difficulty: 4, question: 'What is Planck-scale quantum foam?', answers: ['A solid material', 'Spacetime fluctuations at 10^-35 meters', 'A type of quantum computer', 'Dark matter structure'], correctIndex: 1 },
  { id: 'phys-4-3', category: 'Physical Science', difficulty: 4, question: 'What do Feynman path integrals calculate?', answers: ['Geometric paths only', 'Sum over all possible particle histories', 'Classical trajectories', 'Thermodynamic entropy'], correctIndex: 1 },
  { id: 'phys-4-4', category: 'Physical Science', difficulty: 4, question: 'What force does Quantum Electrodynamics (QED) describe?', answers: ['Strong nuclear force', 'Electromagnetic force', 'Weak nuclear force', 'Gravitational force'], correctIndex: 1 },
  { id: 'phys-4-5', category: 'Physical Science', difficulty: 4, question: 'What particles does Quantum Chromodynamics (QCD) govern?', answers: ['Electrons and photons', 'Quarks and gluons', 'Neutrinos and bosons', 'Protons and electrons'], correctIndex: 1 },
  { id: 'phys-4-6', category: 'Physical Science', difficulty: 4, question: 'What is the Standard Model Lagrangian?', answers: ['A chemical formula', 'The mathematical equation describing fundamental particles', 'A cosmological constant', 'A thermodynamic equation'], correctIndex: 1 },
  { id: 'phys-4-7', category: 'Physical Science', difficulty: 4, question: 'What causes spontaneous symmetry breaking?', answers: ['External magnetic fields', 'Higgs field acquiring a non-zero value', 'Temperature changes only', 'Electromagnetic radiation'], correctIndex: 1 },
  { id: 'phys-4-8', category: 'Physical Science', difficulty: 4, question: 'What do renormalization-group flows describe?', answers: ['Fluid dynamics', 'How physical parameters change with energy scale', 'Quantum tunneling rates', 'Black hole evaporation'], correctIndex: 1 },
  { id: 'phys-4-9', category: 'Physical Science', difficulty: 4, question: 'What is the fundamental mechanism by which the Higgs field gives particles mass?', answers: ['Direct collision with Higgs bosons', 'Interaction with the non-zero Higgs vacuum expectation value', 'Absorption of virtual particles', 'Gravitational coupling'], correctIndex: 1 },
  { id: 'phys-4-10', category: 'Physical Science', difficulty: 4, question: 'What drives inflationary cosmology in the early universe?', answers: ['Dark matter collapse', 'Exponential expansion from scalar field vacuum energy', 'Black hole formation', 'Nuclear fusion reactions'], correctIndex: 1 },
  
  // Semiconductor Physics & Electronics
  { id: 'phys-4-11', category: 'Physical Science', difficulty: 4, question: 'What determines the band gap in semiconductor materials?', answers: ['Temperature only', 'Crystal lattice structure and atomic bonding', 'External voltage', 'Magnetic field strength'], correctIndex: 1 },
  { id: 'phys-4-12', category: 'Physical Science', difficulty: 4, question: 'What creates the depletion region in a PN-junction?', answers: ['External voltage', 'Diffusion of majority carriers leaving ionized dopants', 'Thermal radiation', 'Mechanical stress'], correctIndex: 1 },
  { id: 'phys-4-13', category: 'Physical Science', difficulty: 4, question: 'What primarily determines MOSFET threshold voltage?', answers: ['Only gate oxide thickness', 'Oxide thickness, doping concentration, and work function differences', 'Drain current alone', 'Substrate material purity'], correctIndex: 1 },
  { id: 'phys-4-14', category: 'Physical Science', difficulty: 4, question: 'What is the key advantage of CMOS logic design?', answers: ['Fastest switching speed', 'Negligible static power consumption', 'Simplest fabrication process', 'Highest voltage gain'], correctIndex: 1 },
  { id: 'phys-4-15', category: 'Physical Science', difficulty: 4, question: 'What does SPICE circuit simulation primarily solve?', answers: ['Only DC operating points', 'Non-linear differential equations for circuit behavior', 'Boolean logic equations', 'Thermal diffusion equations only'], correctIndex: 1 },
  
  // Computer Architecture & Digital Design
  { id: 'phys-4-16', category: 'Physical Science', difficulty: 4, question: 'What is Register-Transfer Level (RTL) design?', answers: ['Analog circuit design', 'Digital design abstraction describing data flow between registers', 'Physical layout design', 'Thermal management design'], correctIndex: 1 },
  { id: 'phys-4-17', category: 'Physical Science', difficulty: 4, question: 'What is the primary purpose of static timing analysis (STA)?', answers: ['Power estimation', 'Verifying circuit meets timing constraints without simulation', 'Logic verification', 'Area optimization'], correctIndex: 1 },
  { id: 'phys-4-18', category: 'Physical Science', difficulty: 4, question: 'What does timing closure in digital design achieve?', answers: ['Minimum chip area', 'All timing constraints satisfied for all process corners', 'Maximum clock frequency only', 'Lowest power consumption'], correctIndex: 1 },
  { id: 'phys-4-19', category: 'Physical Science', difficulty: 4, question: 'What is the key difference between RISC-V Machine and Supervisor privilege modes?', answers: ['No difference exists', 'Machine mode can access all CSRs and memory, Supervisor is restricted', 'Supervisor mode is faster', 'Machine mode is deprecated'], correctIndex: 1 },
  { id: 'phys-4-20', category: 'Physical Science', difficulty: 4, question: 'What is the purpose of RISC-V Physical Memory Protection (PMP)?', answers: ['Cache optimization', 'Access control for memory regions in Machine mode', 'Virtual memory translation', 'Power management'], correctIndex: 1 },
  { id: 'phys-4-21', category: 'Physical Science', difficulty: 4, question: 'How does ARM big.LITTLE scheduling optimize power and performance?', answers: ['Uses only the fastest cores always', 'Dynamically migrates tasks between high-performance and energy-efficient cores', 'Disables all LITTLE cores', 'Runs all cores at maximum frequency'], correctIndex: 1 },
  { id: 'phys-4-22', category: 'Physical Science', difficulty: 4, question: 'What is cache coherency in multi-core ARM systems?', answers: ['Cache size optimization', 'Ensuring all cores see consistent memory values', 'Power management technique', 'Bus arbitration protocol'], correctIndex: 1 },
  { id: 'phys-4-23', category: 'Physical Science', difficulty: 4, question: 'What is the primary advantage of Verilog generate blocks?', answers: ['Faster simulation speed', 'Parametrized hardware generation and code reuse', 'Automatic testbench generation', 'Synthesis optimization'], correctIndex: 1 },
  { id: 'phys-4-24', category: 'Physical Science', difficulty: 4, question: 'What distinguishes VHDL strongly-typed signals from Verilog?', answers: ['VHDL has no types', 'VHDL requires explicit type definitions and checks', 'Verilog is more strongly typed', 'No meaningful difference exists'], correctIndex: 1 },
  { id: 'phys-4-25', category: 'Physical Science', difficulty: 4, question: 'What is metastability in digital circuits?', answers: ['Maximum clock frequency', 'Unstable state when setup/hold times are violated', 'Thermal equilibrium', 'Power consumption limit'], correctIndex: 1 },
  { id: 'phys-4-26', category: 'Physical Science', difficulty: 4, question: 'What is clock domain crossing (CDC) in RTL design?', answers: ['Clock frequency adjustment', 'Synchronizing signals between different clock frequencies', 'Phase-locked loop design', 'Clock gating technique'], correctIndex: 1 },
];
