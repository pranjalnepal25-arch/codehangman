// Scoring system for hangman game
export interface ScoreFactors {
  difficulty: 'easy' | 'medium' | 'hard';
  incorrectGuesses: number;
  timeSpentSeconds: number;
  hintsUsed: number;
  wordLength: number;
}

export function calculateScore(factors: ScoreFactors): number {
  // Base points based on difficulty
  const difficultyPoints = {
    easy: 100,
    medium: 200,
    hard: 300
  };

  let score = difficultyPoints[factors.difficulty];

  // Word length bonus (longer words are harder)
  const lengthBonus = Math.max(0, factors.wordLength - 4) * 10;
  score += lengthBonus;

  // Penalty for incorrect guesses (max 6 incorrect guesses in hangman)
  const guessePenalty = factors.incorrectGuesses * 20;
  score -= guessePenalty;

  // Time bonus/penalty (optimal time varies by difficulty and word length)
  const optimalTimeSeconds = {
    easy: 60,
    medium: 90,
    hard: 120
  };
  
  const expectedTime = optimalTimeSeconds[factors.difficulty] + (factors.wordLength * 5);
  const timeFactor = expectedTime / Math.max(factors.timeSpentSeconds, 10); // min 10 seconds to avoid division issues
  
  if (timeFactor > 1) {
    // Completed faster than expected - bonus
    score += Math.min(50, (timeFactor - 1) * 100);
  } else if (timeFactor < 0.5) {
    // Took much longer than expected - penalty
    score -= Math.min(30, (0.5 - timeFactor) * 100);
  }

  // Hint penalty
  const hintPenalty = factors.hintsUsed * 25;
  score -= hintPenalty;

  // Ensure minimum score is 0
  return Math.max(0, Math.round(score));
}

// Calculate performance rating based on score
export function getPerformanceRating(score: number, maxPossibleScore: number): 'Perfect' | 'Excellent' | 'Good' | 'Fair' | 'Poor' {
  const percentage = (score / maxPossibleScore) * 100;
  
  if (percentage >= 95) return 'Perfect';
  if (percentage >= 80) return 'Excellent';
  if (percentage >= 65) return 'Good';
  if (percentage >= 40) return 'Fair';
  return 'Poor';
}

// Calculate the theoretical maximum score for a word
export function calculateMaxScore(difficulty: 'easy' | 'medium' | 'hard', wordLength: number): number {
  return calculateScore({
    difficulty,
    incorrectGuesses: 0,
    timeSpentSeconds: 30, // Assume very fast completion
    hintsUsed: 0,
    wordLength
  });
}