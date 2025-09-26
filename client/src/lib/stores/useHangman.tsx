import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type GameState = "setup" | "playing" | "won" | "lost";
export type Difficulty = "easy" | "medium" | "hard";

interface Word {
  id: number;
  word: string;
  category: string;
  difficulty: string;
}

interface GameData {
  gameId: number;
  word: Word;
  guessedLetters: string[];
  incorrectGuesses: number;
  isWon: boolean;
  isCompleted: boolean;
  score?: number;
  timeSpent?: number;
}

interface HangmanState {
  // Game state
  gameState: GameState;
  currentGame: GameData | null;
  difficulty: Difficulty;
  gameStartTime: number | null;
  
  // Word management
  words: Word[];
  isLoadingWords: boolean;
  
  // UI state
  showWordManager: boolean;
  message: string;
  
  // Actions
  setGameState: (state: GameState) => void;
  setDifficulty: (difficulty: Difficulty) => void;
  setCurrentGame: (game: GameData | null) => void;
  setWords: (words: Word[]) => void;
  setIsLoadingWords: (loading: boolean) => void;
  setShowWordManager: (show: boolean) => void;
  setMessage: (message: string) => void;
  
  // Game actions
  startNewGame: () => Promise<void>;
  makeGuess: (letter: string) => Promise<void>;
  resetGame: () => void;
  
  // Word management actions
  loadWords: () => Promise<void>;
  addWord: (word: string, category: string, difficulty: string) => Promise<void>;
  updateWord: (id: number, word: string, category: string, difficulty: string) => Promise<void>;
  deleteWord: (id: number) => Promise<void>;
}

export const useHangman = create<HangmanState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    gameState: "setup",
    currentGame: null,
    difficulty: "medium",
    gameStartTime: null,
    words: [],
    isLoadingWords: false,
    showWordManager: false,
    message: "",
    
    // Setters
    setGameState: (gameState) => set({ gameState }),
    setDifficulty: (difficulty) => set({ difficulty }),
    setCurrentGame: (currentGame) => set({ currentGame }),
    setWords: (words) => set({ words }),
    setIsLoadingWords: (isLoadingWords) => set({ isLoadingWords }),
    setShowWordManager: (showWordManager) => set({ showWordManager }),
    setMessage: (message) => set({ message }),
    
    // Game actions
    startNewGame: async () => {
      try {
        const { difficulty } = get();
        const response = await fetch('/api/games/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ difficulty })
        });
        
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to start game');
        }
        
        const gameData = await response.json();
        set({ 
          currentGame: gameData, 
          gameState: "playing",
          gameStartTime: Date.now(),
          message: ""
        });
      } catch (error) {
        console.error('Failed to start game:', error);
        set({ 
          message: error instanceof Error ? error.message : 'Failed to start game' 
        });
      }
    },
    
    makeGuess: async (letter: string) => {
      const { currentGame, gameStartTime } = get();
      if (!currentGame) return;
      
      try {
        const timeSpentSeconds = gameStartTime ? Math.floor((Date.now() - gameStartTime) / 1000) : 0;
        
        const response = await fetch(`/api/games/${currentGame.gameId}/guess`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ letter, timeSpentSeconds })
        });
        
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to make guess');
        }
        
        const updatedGame = await response.json();
        set({ currentGame: updatedGame });
        
        // Update game state based on completion
        if (updatedGame.isCompleted) {
          if (updatedGame.isWon) {
            set({ 
              gameState: "won",
              message: `Congratulations! You won with a score of ${updatedGame.score || 0}!` 
            });
          } else {
            set({ 
              gameState: "lost",
              message: `Game over! The word was "${updatedGame.word.word}". Score: ${updatedGame.score || 0}` 
            });
          }
        }
      } catch (error) {
        console.error('Failed to make guess:', error);
        set({ 
          message: error instanceof Error ? error.message : 'Failed to make guess' 
        });
      }
    },
    
    resetGame: () => {
      set({ 
        currentGame: null, 
        gameState: "setup",
        gameStartTime: null,
        message: ""
      });
    },
    
    // Word management actions
    loadWords: async () => {
      set({ isLoadingWords: true });
      try {
        const response = await fetch('/api/words');
        if (!response.ok) throw new Error('Failed to load words');
        
        const words = await response.json();
        set({ words, isLoadingWords: false });
      } catch (error) {
        console.error('Failed to load words:', error);
        set({ 
          isLoadingWords: false,
          message: 'Failed to load words'
        });
      }
    },
    
    addWord: async (word: string, category: string, difficulty: string) => {
      try {
        const response = await fetch('/api/words', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ word, category, difficulty })
        });
        
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to add word');
        }
        
        const newWord = await response.json();
        const { words } = get();
        set({ words: [...words, newWord].sort((a, b) => a.word.localeCompare(b.word)) });
        set({ message: "Word added successfully!" });
      } catch (error) {
        console.error('Failed to add word:', error);
        set({ 
          message: error instanceof Error ? error.message : 'Failed to add word'
        });
      }
    },
    
    updateWord: async (id: number, word: string, category: string, difficulty: string) => {
      try {
        const response = await fetch(`/api/words/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ word, category, difficulty })
        });
        
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to update word');
        }
        
        const updatedWord = await response.json();
        const { words } = get();
        const updatedWords = words.map(w => w.id === id ? updatedWord : w);
        set({ words: updatedWords.sort((a, b) => a.word.localeCompare(b.word)) });
        set({ message: "Word updated successfully!" });
      } catch (error) {
        console.error('Failed to update word:', error);
        set({ 
          message: error instanceof Error ? error.message : 'Failed to update word'
        });
      }
    },
    
    deleteWord: async (id: number) => {
      try {
        const response = await fetch(`/api/words/${id}`, {
          method: 'DELETE'
        });
        
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to delete word');
        }
        
        const { words } = get();
        set({ words: words.filter(w => w.id !== id) });
        set({ message: "Word deleted successfully!" });
      } catch (error) {
        console.error('Failed to delete word:', error);
        set({ 
          message: error instanceof Error ? error.message : 'Failed to delete word'
        });
      }
    }
  }))
);
