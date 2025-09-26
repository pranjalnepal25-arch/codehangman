import { pgTable, text, serial, integer, boolean, timestamp, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const words = pgTable("words", {
  id: serial("id").primaryKey(),
  word: text("word").notNull(),
  category: text("category").default("general"),
  difficulty: text("difficulty").default("medium"), // easy, medium, hard
  createdAt: timestamp("created_at").defaultNow(),
});

export const games = pgTable("games", {
  id: serial("id").primaryKey(),
  wordId: integer("word_id").references(() => words.id),
  playerId: integer("player_id").references(() => players.id),
  guessedLetters: text("guessed_letters").default(""),
  incorrectGuesses: integer("incorrect_guesses").default(0),
  isWon: boolean("is_won").default(false),
  isCompleted: boolean("is_completed").default(false),
  score: integer("score").default(0),
  hintsUsed: integer("hints_used").default(0),
  timeSpent: integer("time_spent").default(0), // in seconds
  createdAt: timestamp("created_at").defaultNow(),
});

export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const playerStats = pgTable("player_stats", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id").references(() => players.id).notNull(),
  gamesPlayed: integer("games_played").default(0),
  gamesWon: integer("games_won").default(0),
  totalScore: integer("total_score").default(0),
  bestScore: integer("best_score").default(0),
  averageGuesses: integer("average_guesses").default(0),
  currentStreak: integer("current_streak").default(0),
  longestStreak: integer("longest_streak").default(0),
  hintsUsedTotal: integer("hints_used_total").default(0),
  averageTime: integer("average_time").default(0), // in seconds
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  uniquePlayerId: unique().on(table.playerId),
}));

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertWordSchema = createInsertSchema(words).pick({
  word: true,
  category: true,
  difficulty: true,
});

export const insertGameSchema = createInsertSchema(games).pick({
  wordId: true,
  playerId: true,
  guessedLetters: true,
  incorrectGuesses: true,
  isWon: true,
  isCompleted: true,
  score: true,
  hintsUsed: true,
  timeSpent: true,
});

export const insertPlayerSchema = createInsertSchema(players).pick({
  name: true,
  email: true,
});

export const insertPlayerStatsSchema = createInsertSchema(playerStats).pick({
  playerId: true,
  gamesPlayed: true,
  gamesWon: true,
  totalScore: true,
  bestScore: true,
  averageGuesses: true,
  currentStreak: true,
  longestStreak: true,
  hintsUsedTotal: true,
  averageTime: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Word = typeof words.$inferSelect;
export type InsertWord = z.infer<typeof insertWordSchema>;
export type Game = typeof games.$inferSelect;
export type InsertGame = z.infer<typeof insertGameSchema>;
export type Player = typeof players.$inferSelect;
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type PlayerStats = typeof playerStats.$inferSelect;
export type InsertPlayerStats = z.infer<typeof insertPlayerStatsSchema>;
