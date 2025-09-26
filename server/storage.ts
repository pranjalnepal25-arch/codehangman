import { users, words, games, type User, type InsertUser, type Word, type InsertWord, type Game, type InsertGame } from "@shared/schema";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Word methods
  getAllWords(): Promise<Word[]>;
  getWord(id: number): Promise<Word | undefined>;
  getRandomWord(difficulty?: string): Promise<Word | undefined>;
  createWord(word: InsertWord): Promise<Word>;
  updateWord(id: number, word: Partial<InsertWord>): Promise<Word | undefined>;
  deleteWord(id: number): Promise<boolean>;
  
  // Game methods
  getGame(id: number): Promise<Game | undefined>;
  createGame(game: InsertGame): Promise<Game>;
  updateGame(id: number, game: Partial<InsertGame>): Promise<Game | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private words: Map<number, Word>;
  private games: Map<number, Game>;
  private currentUserId: number;
  private currentWordId: number;
  private currentGameId: number;

  constructor() {
    this.users = new Map();
    this.words = new Map();
    this.games = new Map();
    this.currentUserId = 1;
    this.currentWordId = 1;
    this.currentGameId = 1;
    
    // Initialize with some default words
    this.initializeDefaultWords();
  }

  private initializeDefaultWords() {
    const defaultWords = [
      { word: "JAVASCRIPT", category: "programming", difficulty: "medium" },
      { word: "COMPUTER", category: "technology", difficulty: "easy" },
      { word: "ALGORITHM", category: "programming", difficulty: "hard" },
      { word: "DATABASE", category: "technology", difficulty: "medium" },
      { word: "NETWORK", category: "technology", difficulty: "medium" },
      { word: "INTERNET", category: "technology", difficulty: "easy" },
      { word: "SOFTWARE", category: "technology", difficulty: "easy" },
      { word: "HARDWARE", category: "technology", difficulty: "easy" },
      { word: "PROGRAMMING", category: "programming", difficulty: "medium" },
      { word: "DEVELOPMENT", category: "programming", difficulty: "hard" },
      { word: "FRAMEWORK", category: "programming", difficulty: "medium" },
      { word: "LIBRARY", category: "programming", difficulty: "easy" },
      { word: "FUNCTION", category: "programming", difficulty: "easy" },
      { word: "VARIABLE", category: "programming", difficulty: "easy" },
      { word: "OBJECT", category: "programming", difficulty: "easy" },
      { word: "ARRAY", category: "programming", difficulty: "easy" },
      { word: "STRING", category: "programming", difficulty: "easy" },
      { word: "NUMBER", category: "programming", difficulty: "easy" },
      { word: "BOOLEAN", category: "programming", difficulty: "medium" },
      { word: "INTERFACE", category: "programming", difficulty: "medium" }
    ];

    defaultWords.forEach(wordData => {
      const word: Word = {
        id: this.currentWordId++,
        word: wordData.word,
        category: wordData.category,
        difficulty: wordData.difficulty,
        createdAt: new Date()
      };
      this.words.set(word.id, word);
    });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Word methods
  async getAllWords(): Promise<Word[]> {
    return Array.from(this.words.values()).sort((a, b) => a.word.localeCompare(b.word));
  }

  async getWord(id: number): Promise<Word | undefined> {
    return this.words.get(id);
  }

  async getRandomWord(difficulty?: string): Promise<Word | undefined> {
    const allWords = Array.from(this.words.values());
    const filteredWords = difficulty 
      ? allWords.filter(word => word.difficulty === difficulty)
      : allWords;
    
    if (filteredWords.length === 0) {
      return undefined;
    }

    const randomIndex = Math.floor(Math.random() * filteredWords.length);
    return filteredWords[randomIndex];
  }

  async createWord(insertWord: InsertWord): Promise<Word> {
    const id = this.currentWordId++;
    const word: Word = { 
      ...insertWord, 
      id,
      createdAt: new Date()
    };
    this.words.set(id, word);
    return word;
  }

  async updateWord(id: number, updateData: Partial<InsertWord>): Promise<Word | undefined> {
    const existingWord = this.words.get(id);
    if (!existingWord) {
      return undefined;
    }

    const updatedWord: Word = { 
      ...existingWord, 
      ...updateData,
      id // Ensure ID doesn't change
    };
    this.words.set(id, updatedWord);
    return updatedWord;
  }

  async deleteWord(id: number): Promise<boolean> {
    return this.words.delete(id);
  }

  // Game methods
  async getGame(id: number): Promise<Game | undefined> {
    return this.games.get(id);
  }

  async createGame(insertGame: InsertGame): Promise<Game> {
    const id = this.currentGameId++;
    const game: Game = { 
      ...insertGame, 
      id,
      createdAt: new Date()
    };
    this.games.set(id, game);
    return game;
  }

  async updateGame(id: number, updateData: Partial<InsertGame>): Promise<Game | undefined> {
    const existingGame = this.games.get(id);
    if (!existingGame) {
      return undefined;
    }

    const updatedGame: Game = { 
      ...existingGame, 
      ...updateData,
      id // Ensure ID doesn't change
    };
    this.games.set(id, updatedGame);
    return updatedGame;
  }
}

export const storage = new MemStorage();
