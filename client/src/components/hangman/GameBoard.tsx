import React, { useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings, RotateCcw, Play } from 'lucide-react';
import { useHangman } from '@/lib/stores/useHangman';
import { useAudio } from '@/lib/stores/useAudio';
import { HangmanDrawing } from './HangmanDrawing';
import { WordDisplay } from './WordDisplay';
import { Keyboard } from './Keyboard';
import { GameStats } from './GameStats';
import { WordManager } from './WordManager';

export const GameBoard: React.FC = () => {
  const { 
    gameState, 
    currentGame, 
    difficulty, 
    showWordManager,
    message,
    setDifficulty,
    setShowWordManager,
    startNewGame,
    makeGuess,
    resetGame,
    setMessage
  } = useHangman();

  const { playHit, playSuccess } = useAudio();

  // Handle keyboard input
  const handleKeyPress = useCallback((event: KeyboardEvent) => {
    if (gameState !== 'playing') return;
    
    const letter = event.key.toUpperCase();
    if (/^[A-Z]$/.test(letter) && currentGame && !currentGame.guessedLetters.includes(letter)) {
      makeGuess(letter);
    }
  }, [gameState, currentGame, makeGuess]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  // Play sounds based on game state changes
  useEffect(() => {
    if (gameState === 'won') {
      playSuccess();
    } else if (currentGame && currentGame.incorrectGuesses > 0) {
      // This will play on wrong guesses
      const prevIncorrect = currentGame.incorrectGuesses - 1;
      if (prevIncorrect >= 0) {
        playHit();
      }
    }
  }, [gameState, currentGame?.incorrectGuesses, playHit, playSuccess]);

  // Clear message after a delay
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [message, setMessage]);

  const handleLetterClick = (letter: string) => {
    if (gameState === 'playing' && currentGame && !currentGame.guessedLetters.includes(letter)) {
      makeGuess(letter);
    }
  };

  if (showWordManager) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-4">
          <Button 
            variant="outline" 
            onClick={() => setShowWordManager(false)}
          >
            ← Back to Game
          </Button>
        </div>
        <WordManager />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Hangman Game</h1>
          <div className="flex justify-center space-x-4">
            <Button
              variant="outline"
              onClick={() => setShowWordManager(true)}
            >
              <Settings className="w-4 h-4 mr-2" />
              Manage Words
            </Button>
          </div>
        </div>

        {message && (
          <div className="text-center p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-800 max-w-md mx-auto">
            {message}
          </div>
        )}

        {/* Game Setup */}
        {gameState === 'setup' && (
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <CardTitle className="text-center">Start New Game</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Difficulty</label>
                <Select value={difficulty} onValueChange={setDifficulty}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={startNewGame} className="w-full">
                <Play className="w-4 h-4 mr-2" />
                Start Game
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Active Game */}
        {(gameState === 'playing' || gameState === 'won' || gameState === 'lost') && currentGame && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              {/* Hangman Drawing */}
              <div className="flex justify-center">
                <HangmanDrawing incorrectGuesses={currentGame.incorrectGuesses} />
              </div>

              {/* Word Display */}
              <div className="lg:col-span-2 space-y-6">
                <WordDisplay
                  word={currentGame.word.word}
                  guessedLetters={currentGame.guessedLetters}
                  isCompleted={currentGame.isCompleted}
                />

                {/* Game result message */}
                {gameState === 'won' && (
                  <div className="text-center p-4 bg-green-50 border border-green-200 rounded-lg">
                    <h2 className="text-2xl font-bold text-green-800 mb-2">🎉 Congratulations!</h2>
                    <p className="text-green-700">You guessed the word correctly!</p>
                  </div>
                )}

                {gameState === 'lost' && (
                  <div className="text-center p-4 bg-red-50 border border-red-200 rounded-lg">
                    <h2 className="text-2xl font-bold text-red-800 mb-2">😞 Game Over</h2>
                    <p className="text-red-700">The word was: <strong>{currentGame.word.word}</strong></p>
                  </div>
                )}
              </div>
            </div>

            {/* Keyboard */}
            <div className="flex justify-center">
              <Keyboard
                guessedLetters={currentGame.guessedLetters}
                onLetterClick={handleLetterClick}
                disabled={currentGame.isCompleted}
                word={currentGame.word.word}
              />
            </div>

            {/* Game Stats */}
            <div className="flex justify-center">
              <GameStats
                word={currentGame.word}
                guessedLetters={currentGame.guessedLetters}
                incorrectGuesses={currentGame.incorrectGuesses}
                gameState={gameState}
                score={currentGame.score}
                timeSpent={currentGame.timeSpent}
              />
            </div>

            {/* Game Controls */}
            <div className="flex justify-center space-x-4">
              <Button onClick={resetGame} variant="outline">
                <RotateCcw className="w-4 h-4 mr-2" />
                New Game
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
