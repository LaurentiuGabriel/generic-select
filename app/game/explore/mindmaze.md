Game Logic Specification for Encarta MindMaze
Overview
MindMaze is a medieval-fantasy themed trivia maze embedded in Microsoft Encarta, where the player traverses a cursed castle by answering timed multiple-choice questions drawn from the encyclopedia’s content. The core objective is to accumulate enough points by correctly answering questions to progress through a multi-floor maze and ultimately lift the curse on the castle and return home.

World and Maze Structure
The game world is a finite set of castle floors, each floor implemented as a rectangular grid of rooms (commonly described as a 10×10 grid, i.e., 100 rooms per floor). Each room is a node in a graph connected to its neighbors via up to four doors (north, south, east, west), and one room per floor contains stairs leading up to the next floor (or to the ending once the score threshold is met).

Each floor’s maze layout (graph connectivity and stair location) is randomized at the start of a new game or when a new maze is generated, while reusing a limited set of visual room templates and character art in different orders. The player’s initial position is a designated starting room on the bottommost floor, with no map visible by default; navigation is done entirely by choosing doors in a first-person view of the current room.

Player State and Profile
Each playthrough tracks a persistent player profile containing at minimum: a user name, current floor index, current room coordinates, total score, remaining hint resources, chosen question subjects, and selected difficulty level. The player’s state also includes per-session flags such as whether the game has been completed (ending seen) and any local preferences like sound/music settings, but these are not essential to the game logic itself.

On starting a new game, the player selects one or more trivia categories from a fixed list (e.g., life science, geography, history, physical science, social science, religion and philosophy, art/language/literature, performing arts, sports/hobbies/pets) and one of several difficulty levels (typically four). These selections constrain the question generator for the entire session unless the game offers an in-menu option to change them mid-run.

Core Game Loop
At a high level, the game loop for an AI agent can be modeled as a state machine with the following recurring steps:

Display the current room (visual template, characters, and doors).

Await player action: choose a door, activate a hint/torch, or interact with a character/object.

If a door is chosen, generate and present a trivia question based on the player’s category and difficulty settings.

Resolve the question interaction (timer, answer selection, scoring, and attempts).

If the question is answered correctly (within allowed attempts), move the player through the chosen door into the connected room and update score and progress.

If the question is answered incorrectly on all allowed attempts, keep the player in the current room (door does not open) and optionally apply a scoring penalty or simply grant zero points.

If the player enters the room containing stairs and meets the progression condition (score threshold or floor-completion rule), allow them to ascend to the next floor or trigger the ending sequence on the final floor.

This loop repeats until the game’s terminal condition is reached (ending achieved and player returned home, or the player exits manually).

Question and Category System
Questions are stored as structured entries, each associated with:

a subject category (e.g., History, Life Science),

a difficulty level (1–4),

a question prompt text,

four candidate answers (multiple choice), with exactly one marked as correct,

and metadata such as a link to the corresponding Encarta article(s) and possibly a short explanation.

When a door interaction requires a question, a question is drawn at random (or pseudo-randomly) from the subset matching the player’s chosen categories and difficulty, avoiding immediate repetition when possible. Each question is independent, and the same question can reappear in later sessions, but in a single run it is desirable to avoid duplicates to maintain variety and perceived progress.

Question Flow and Attempts
For each door traversal, the question flow can be modeled as:

Start a visible countdown timer when the question is displayed.

Let the player choose one of the four answer options.

If the chosen answer is correct on the first attempt, award full time-adjusted points and mark the door as successfully traversed.

If the chosen answer is incorrect on the first attempt, indicate the error, optionally remove the incorrect option, and allow exactly one more attempt.

If the second attempt is correct, award reduced time-adjusted points (e.g., half of the maximum for that question) and traverse the door.

If both attempts are wrong, award zero points and keep the player in the current room; the door is not opened.

This two-attempt structure implies a 50% success chance if the player simply guesses twice, since there are four options and the second attempt can conceptually be limited to the remaining three choices, though implementations often just allow two selections without explicit elimination. The timer continues to run while the player thinks, and scoring calculations use the remaining time at the moment of correct answer submission.

Scoring Model
The scoring system combines question difficulty and answer speed into a single point value per successfully answered question.

A typical abstract model is:

Assign a base point value per difficulty level (e.g., D1 = low, D2 = medium, D3 = high, D4 = very high).

Define a maximum time per question (e.g., T seconds).

Compute a time factor as a decreasing function of the time taken (e.g., linear: 
f
(
t
)
=
max
⁡
(
0
,
1
−
t
/
T
)
f(t)=max(0,1−t/T)).

Points awarded = base value × time factor, with an additional reduction if the answer is only correct on the second attempt.

In the original game, once the player reaches a total of 20,000 points and clicks on the stairs to proceed, the game displays a special ending dialog describing the conclusion of the journey and then returns the player to the beginning of MindMaze. For implementation, this can be modeled as a global score threshold that unlocks the final “ending” state when the player next uses stairs after crossing it.

Progression Rules and Floors
Progression is governed by both spatial navigation (reaching the stairs on each floor) and scoring. The canonical logic is:

Floors are traversed in order; the player cannot skip floors.

On each floor, the player must locate and enter the room containing stairs by moving through doors, answering questions along the way.

When the player steps onto the stairs, one of two conditions is checked:

If the player has not yet reached the global score threshold (e.g., 20,000 points), they ascend to the next floor’s maze and continue.

If the player has reached or exceeded the score threshold and is on the final designated floor (or if the implementation treats any stair after 20,000 as an ending trigger), the ending story sequence is shown instead of another floor.

The total number of floors is finite and can be fixed (e.g., several floors culminating in a throne room context) or parameterized, but the original game conceptually presents multiple castle levels culminating in the resolution of the curse. For an AI implementation, the number of floors and difficulty progression across floors (e.g., higher floors bias toward harder questions) should be configurable.

Hint / Torch System
MindMaze provides a limited set of hint resources—often described as “matches” or “torches”—that temporarily reveal the maze layout and the route to the stairs. The player typically has five such hints per game; each use consumes one and briefly displays a top-down map of the current floor, including the player’s position and the path to the staircase.

The logic for a hint/torch activation is:

Player activates a hint while in any room.

Decrement remaining hint count and, if it reaches zero, disable further hint activations for the remainder of the game.

Generate or retrieve the full maze graph for the current floor.

Compute the shortest path from the player’s current node to the stair node (e.g., breadth-first search on the grid graph).

Display the floor map and highlight this path for a short duration (e.g., a few seconds), after which the map view closes and normal room view resumes.

Hints do not move the player or change the maze; they only provide information to guide manual door choices in subsequent steps of the loop.

Non-Essential Interactions (Characters and Articles)
Each room can contain one or more characters or notable objects that the player can click on, such as jesters, noblewomen, anthropomorphic animals, or paintings. When interacted with, these usually provide:

short voice lines or text snippets for flavor and world-building,

occasional riddles or thematic hints,

links into Encarta articles related to the character or topic, encouraging exploratory learning.

From a core-logic perspective, these interactions are optional side effects that do not affect scoring, maze structure, or progression; they are best modeled as non-blocking actions that can be triggered between door selections and question events. If integrating with an encyclopedia or knowledge base, each such interaction can be associated with a content URI and optionally tracked for analytics but otherwise left orthogonal to the main game state.

Ending Condition and Narrative
The canonical ending is triggered when the player has accumulated at least 20,000 points and then attempts to ascend via stairs, at which point a throne-room narrative is presented. The sequence acknowledges that the player has broken the curse and saved the castle, offers a banquet in the player’s honor, and then narratively returns the player to their own time after a brief detour with an overenthusiastic alchemist.

After the ending text is dismissed, the game resets to the initial state (start of MindMaze) while preserving or discarding the previous score and maze depending on design choice. In the original, the player is simply returned to the beginning of MindMaze, implying that a fresh run can begin immediately, though leaderboards or high-score tables can be layered on top in a new implementation.

Abstract State Machine for an AI Agent
For an AI agent tasked with implementing or playing MindMaze, the game can be formalized as a state machine:

Global State: current floor index, maze graph for each floor, stair location per floor, global score, hints remaining, categories chosen, difficulty level, and completion flag.

Room State: current room node, available doors (edges), room template, and interactive characters/objects.

Question State: current question, timer value, attempts used, selected answer, and points pending.

Transitions include:

Navigate: Room state → Question state (when a door is chosen).

AnswerCorrect: Question state → Room state on adjacent node, with score updated.

AnswerFail: Question state → Same room state, no score change.

UseHint: Room state → transient MapReveal state → Room state.

AscendFloor: Room state on stair node → new Floor state or Ending state, depending on score and floor index.

EndGame: Ending state → Initial state (for a new run) or Terminated.

This abstraction allows an AI agent to reason about optimal navigation strategies (e.g., minimizing steps or maximizing score), question-answering strategies (using knowledge or guessing), and resource management for hints, all without reference to specific programming languages or UI frameworks