import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { calculateScore } from "./scoring";

export async function registerRoutes(app: Express): Promise<Server> {
  // Word management routes
  app.get("/api/words", async (req, res) => {
    try {
      const words = await storage.getAllWords();
      res.json(words);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch words" });
    }
  });

  app.post("/api/words", async (req, res) => {
    try {
      const { word, category, difficulty } = req.body;
      
      if (!word || word.trim().length === 0) {
        return res.status(400).json({ error: "Word is required" });
      }

      const normalizedWord = word.trim().toUpperCase();
      if (!/^[A-Z\s]+$/.test(normalizedWord)) {
        return res.status(400).json({ error: "Word can only contain letters and spaces" });
      }

      const newWord = await storage.createWord({
        word: normalizedWord,
        category: category || "general",
        difficulty: difficulty || "medium"
      });

      res.status(201).json(newWord);
    } catch (error) {
      res.status(500).json({ error: "Failed to create word" });
    }
  });

  app.put("/api/words/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { word, category, difficulty } = req.body;
      
      if (!word || word.trim().length === 0) {
        return res.status(400).json({ error: "Word is required" });
      }

      const normalizedWord = word.trim().toUpperCase();
      if (!/^[A-Z\s]+$/.test(normalizedWord)) {
        return res.status(400).json({ error: "Word can only contain letters and spaces" });
      }

      const updatedWord = await storage.updateWord(parseInt(id), {
        word: normalizedWord,
        category: category || "general",
        difficulty: difficulty || "medium"
      });

      if (!updatedWord) {
        return res.status(404).json({ error: "Word not found" });
      }

      res.json(updatedWord);
    } catch (error) {
      res.status(500).json({ error: "Failed to update word" });
    }
  });

  app.delete("/api/words/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteWord(parseInt(id));
      
      if (!deleted) {
        return res.status(404).json({ error: "Word not found" });
      }

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete word" });
    }
  });

  // Game routes
  app.post("/api/games/start", async (req, res) => {
    try {
      const { difficulty } = req.body;
      const randomWord = await storage.getRandomWord(difficulty);
      
      if (!randomWord) {
        return res.status(404).json({ error: "No words available for this difficulty" });
      }

      const game = await storage.createGame({
        wordId: randomWord.id,
        guessedLetters: "",
        incorrectGuesses: 0,
        isWon: false,
        isCompleted: false,
        score: 0,
        hintsUsed: 0,
        timeSpent: 0
      });

      res.json({
        gameId: game.id,
        word: randomWord,
        guessedLetters: [],
        incorrectGuesses: 0,
        isWon: false,
        isCompleted: false
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to start game" });
    }
  });

  app.post("/api/games/:id/guess", async (req, res) => {
    try {
      const { id } = req.params;
      const { letter, timeSpentSeconds } = req.body;

      if (!letter || letter.length !== 1 || !/[A-Z]/.test(letter.toUpperCase())) {
        return res.status(400).json({ error: "Invalid letter" });
      }

      const game = await storage.getGame(parseInt(id));
      if (!game) {
        return res.status(404).json({ error: "Game not found" });
      }

      if (game.isCompleted) {
        return res.status(400).json({ error: "Game is already completed" });
      }

      const word = await storage.getWord(game.wordId!);
      if (!word) {
        return res.status(404).json({ error: "Word not found" });
      }

      const normalizedLetter = letter.toUpperCase();
      const currentGuesses = game.guessedLetters ? game.guessedLetters.split(',').filter(l => l) : [];
      
      if (currentGuesses.includes(normalizedLetter)) {
        return res.status(400).json({ error: "Letter already guessed" });
      }

      const newGuesses = [...currentGuesses, normalizedLetter];
      const isCorrectGuess = word.word.includes(normalizedLetter);
      const newIncorrectGuesses = isCorrectGuess ? (game.incorrectGuesses || 0) : (game.incorrectGuesses || 0) + 1;

      // Check win condition
      const wordLetters = word.word.replace(/\s/g, '').split('');
      const isWon = wordLetters.every(letter => newGuesses.includes(letter));
      const isCompleted = isWon || (newIncorrectGuesses || 0) >= 6;

      let finalScore = game.score || 0;
      let finalTimeSpent = timeSpentSeconds || game.timeSpent || 0;

      // Calculate score when game is completed
      if (isCompleted && !game.isCompleted) {
        finalScore = calculateScore({
          difficulty: word.difficulty as 'easy' | 'medium' | 'hard',
          incorrectGuesses: newIncorrectGuesses,
          timeSpentSeconds: finalTimeSpent,
          hintsUsed: game.hintsUsed || 0,
          wordLength: word.word.replace(/\s/g, '').length
        });
      }

      const updatedGame = await storage.updateGame(parseInt(id), {
        guessedLetters: newGuesses.join(','),
        incorrectGuesses: newIncorrectGuesses,
        isWon,
        isCompleted,
        score: finalScore,
        timeSpent: finalTimeSpent
      });

      res.json({
        gameId: updatedGame!.id,
        word,
        guessedLetters: newGuesses,
        incorrectGuesses: newIncorrectGuesses,
        isWon,
        isCompleted,
        score: finalScore,
        timeSpent: finalTimeSpent,
        lastGuess: {
          letter: normalizedLetter,
          correct: isCorrectGuess
        }
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to process guess" });
    }
  });

  app.get("/api/games/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const game = await storage.getGame(parseInt(id));
      
      if (!game) {
        return res.status(404).json({ error: "Game not found" });
      }

      const word = await storage.getWord(game.wordId!);
      if (!word) {
        return res.status(404).json({ error: "Word not found" });
      }

      const guessedLetters = game.guessedLetters ? game.guessedLetters.split(',').filter(l => l) : [];

      res.json({
        gameId: game.id,
        word,
        guessedLetters,
        incorrectGuesses: game.incorrectGuesses,
        isWon: game.isWon,
        isCompleted: game.isCompleted
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch game" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
