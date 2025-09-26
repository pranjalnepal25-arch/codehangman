import React from 'react';
import { Button } from '@/components/ui/button';

interface KeyboardProps {
  guessedLetters: string[];
  onLetterClick: (letter: string) => void;
  disabled: boolean;
  word: string;
}

export const Keyboard: React.FC<KeyboardProps> = ({ 
  guessedLetters, 
  onLetterClick, 
  disabled,
  word 
}) => {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  
  const rows = [
    'QWERTYUIOP'.split(''),
    'ASDFGHJKL'.split(''),
    'ZXCVBNM'.split('')
  ];

  const getButtonVariant = (letter: string) => {
    if (!guessedLetters.includes(letter)) return 'outline';
    return word.includes(letter) ? 'default' : 'destructive';
  };

  const getButtonColor = (letter: string) => {
    if (!guessedLetters.includes(letter)) return '';
    return word.includes(letter) 
      ? 'bg-green-500 hover:bg-green-600 text-white' 
      : 'bg-red-500 hover:bg-red-600 text-white';
  };

  return (
    <div className="flex flex-col items-center space-y-2 max-w-lg mx-auto">
      {rows.map((row, rowIndex) => (
        <div key={rowIndex} className="flex flex-wrap justify-center gap-1">
          {row.map(letter => (
            <Button
              key={letter}
              variant={getButtonVariant(letter)}
              size="sm"
              className={`w-8 h-8 p-0 text-xs font-bold transition-colors ${getButtonColor(letter)}`}
              disabled={disabled || guessedLetters.includes(letter)}
              onClick={() => onLetterClick(letter)}
            >
              {letter}
            </Button>
          ))}
        </div>
      ))}
    </div>
  );
};
