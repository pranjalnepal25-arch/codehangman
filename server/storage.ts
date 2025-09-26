import { eq, sql } from "drizzle-orm";
import { db } from "./db";
import { 
  users, words, games, players, playerStats,
  type User, type InsertUser, 
  type Word, type InsertWord, 
  type Game, type InsertGame,
  type Player, type InsertPlayer,
  type PlayerStats, type InsertPlayerStats 
} from "@shared/schema";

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
  
  // Player methods
  getPlayer(id: number): Promise<Player | undefined>;
  getPlayerByName(name: string): Promise<Player | undefined>;
  createPlayer(player: InsertPlayer): Promise<Player>;
  
  // Player Stats methods
  getPlayerStats(playerId: number): Promise<PlayerStats | undefined>;
  createPlayerStats(stats: InsertPlayerStats): Promise<PlayerStats>;
  updatePlayerStats(playerId: number, stats: Partial<InsertPlayerStats>): Promise<PlayerStats | undefined>;
}

export class DatabaseStorage implements IStorage {
  private initialized = false;

  async init() {
    if (this.initialized) return;
    
    // Check if we need to seed default words
    const wordCount = await db.select({ count: sql<number>`count(*)` }).from(words);
    if (wordCount[0].count === 0) {
      await this.seedDefaultWords();
    }
    
    this.initialized = true;
  }

  private async seedDefaultWords() {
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

    await db.insert(words).values(defaultWords);
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    await this.init();
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    await this.init();
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    await this.init();
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  // Word methods
  async getAllWords(): Promise<Word[]> {
    await this.init();
    return await db.select().from(words).orderBy(words.word);
  }

  async getWord(id: number): Promise<Word | undefined> {
    await this.init();
    const result = await db.select().from(words).where(eq(words.id, id)).limit(1);
    return result[0];
  }

  async getRandomWord(difficulty?: string): Promise<Word | undefined> {
    await this.init();
    
    const result = difficulty 
      ? await db.select().from(words).where(eq(words.difficulty, difficulty)).orderBy(sql`random()`).limit(1)
      : await db.select().from(words).orderBy(sql`random()`).limit(1);
    
    return result[0];
  }

  async createWord(insertWord: InsertWord): Promise<Word> {
    await this.init();
    const result = await db.insert(words).values(insertWord).returning();
    return result[0];
  }

  async updateWord(id: number, updateData: Partial<InsertWord>): Promise<Word | undefined> {
    await this.init();
    const result = await db.update(words).set(updateData).where(eq(words.id, id)).returning();
    return result[0];
  }

  async deleteWord(id: number): Promise<boolean> {
    await this.init();
    const result = await db.delete(words).where(eq(words.id, id));
    return result.rowCount > 0;
  }

  // Game methods
  async getGame(id: number): Promise<Game | undefined> {
    await this.init();
    const result = await db.select().from(games).where(eq(games.id, id)).limit(1);
    return result[0];
  }

  async createGame(insertGame: InsertGame): Promise<Game> {
    await this.init();
    const result = await db.insert(games).values(insertGame).returning();
    return result[0];
  }

  async updateGame(id: number, updateData: Partial<InsertGame>): Promise<Game | undefined> {
    await this.init();
    const result = await db.update(games).set(updateData).where(eq(games.id, id)).returning();
    return result[0];
  }

  // Player methods
  async getPlayer(id: number): Promise<Player | undefined> {
    await this.init();
    const result = await db.select().from(players).where(eq(players.id, id)).limit(1);
    return result[0];
  }

  async getPlayerByName(name: string): Promise<Player | undefined> {
    await this.init();
    const result = await db.select().from(players).where(eq(players.name, name)).limit(1);
    return result[0];
  }

  async createPlayer(insertPlayer: InsertPlayer): Promise<Player> {
    await this.init();
    const result = await db.insert(players).values(insertPlayer).returning();
    return result[0];
  }

  // Player Stats methods
  async getPlayerStats(playerId: number): Promise<PlayerStats | undefined> {
    await this.init();
    const result = await db.select().from(playerStats).where(eq(playerStats.playerId, playerId)).limit(1);
    return result[0];
  }

  async createPlayerStats(insertStats: InsertPlayerStats): Promise<PlayerStats> {
    await this.init();
    const result = await db.insert(playerStats).values(insertStats).returning();
    return result[0];
  }

  async updatePlayerStats(playerId: number, updateData: Partial<InsertPlayerStats>): Promise<PlayerStats | undefined> {
    await this.init();
    const result = await db.update(playerStats).set(updateData).where(eq(playerStats.playerId, playerId)).returning();
    return result[0];
  }
}

export const storage = new DatabaseStorage();