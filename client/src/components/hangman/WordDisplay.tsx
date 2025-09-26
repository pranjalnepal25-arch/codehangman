import React from 'react';

interface WordDisplayProps {
  word: string;
  guessedLetters: string[];
  isCompleted: boolean;
}

export const WordDisplay: React.FC<WordDisplayProps> = ({ 
  word, 
  guessedLetters, 
  isCompleted 
}) => {
  const displayWord = word.split('').map(letter => {
    if (letter === ' ') return ' ';
    if (guessedLetters.includes(letter) || isCompleted) return letter;
    return '_';
  }).join('');

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="text-4xl md:text-6xl font-mono font-bold tracking-wider text-center">
        {displayWord.split('').map((char, index) => (
          <span 
            key={index} 
            className={`inline-block mx-1 ${
              char === ' ' ? 'w-4' : 'w-8 md:w-12 border-b-4 border-primary pb-2'
            }`}
          >
            {char === '_' ? '' : char}
          </span>
        ))}
      </div>
      
      {guessedLetters.length > 0 && (
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-2">Guessed letters:</p>
          <div className="flex flex-wrap justify-center gap-2">
            {guessedLetters.map(letter => (
              <span
                key={letter}
                className={`px-2 py-1 rounded text-sm font-medium ${
                  word.includes(letter)
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                }`}
              >
                {letter}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
