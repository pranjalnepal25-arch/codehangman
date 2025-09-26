import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface GameStatsProps {
  word?: {
    word: string;
    category: string;
    difficulty: string;
  };
  guessedLetters: string[];
  incorrectGuesses: number;
  gameState: string;
  score?: number;
  timeSpent?: number;
}

export const GameStats: React.FC<GameStatsProps> = ({ 
  word, 
  guessedLetters, 
  incorrectGuesses, 
  gameState,
  score,
  timeSpent
}) => {
  if (!word) return null;

  const correctGuesses = guessedLetters.filter(letter => word.word.includes(letter)).length;
  const totalLetters = new Set(word.word.replace(/\s/g, '').split('')).size;

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Game Stats</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Category:</span>
          <Badge variant="secondary" className="capitalize">
            {word.category}
          </Badge>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Difficulty:</span>
          <Badge 
            variant={
              word.difficulty === 'easy' ? 'default' : 
              word.difficulty === 'medium' ? 'secondary' : 
              'destructive'
            }
            className="capitalize"
          >
            {word.difficulty}
          </Badge>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Progress:</span>
          <span className="text-sm font-medium">
            {correctGuesses}/{totalLetters} letters
          </span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Wrong guesses:</span>
          <span className={`text-sm font-medium ${incorrectGuesses >= 5 ? 'text-red-600' : ''}`}>
            {incorrectGuesses}/6
          </span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Status:</span>
          <Badge 
            variant={
              gameState === 'won' ? 'default' : 
              gameState === 'lost' ? 'destructive' : 
              'secondary'
            }
            className="capitalize"
          >
            {gameState === 'playing' ? 'In Progress' : gameState}
          </Badge>
        </div>
        
        {score !== undefined && (
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Score:</span>
            <span className={`text-sm font-bold ${score > 150 ? 'text-green-600' : score > 100 ? 'text-blue-600' : 'text-gray-600'}`}>
              {score} points
            </span>
          </div>
        )}
        
        {timeSpent !== undefined && timeSpent > 0 && (
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Time:</span>
            <span className="text-sm font-medium">
              {Math.floor(timeSpent / 60)}:{(timeSpent % 60).toString().padStart(2, '0')}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
