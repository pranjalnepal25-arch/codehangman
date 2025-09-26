import React from 'react';

interface HangmanDrawingProps {
  incorrectGuesses: number;
}

export const HangmanDrawing: React.FC<HangmanDrawingProps> = ({ incorrectGuesses }) => {
  const parts = [
    // Gallows base
    <line key="base" x1="10" y1="190" x2="70" y2="190" stroke="#8B4513" strokeWidth="4" />,
    // Gallows pole
    <line key="pole" x1="30" y1="190" x2="30" y2="20" stroke="#8B4513" strokeWidth="4" />,
    // Gallows top
    <line key="top" x1="30" y1="20" x2="120" y2="20" stroke="#8B4513" strokeWidth="4" />,
    // Noose
    <line key="noose" x1="120" y1="20" x2="120" y2="40" stroke="#8B4513" strokeWidth="3" />,
    // Head
    <circle key="head" cx="120" cy="55" r="12" stroke="#000" strokeWidth="2" fill="none" />,
    // Body
    <line key="body" x1="120" y1="67" x2="120" y2="140" stroke="#000" strokeWidth="2" />,
    // Left arm
    <line key="leftArm" x1="120" y1="90" x2="100" y2="110" stroke="#000" strokeWidth="2" />,
    // Right arm
    <line key="rightArm" x1="120" y1="90" x2="140" y2="110" stroke="#000" strokeWidth="2" />,
    // Left leg
    <line key="leftLeg" x1="120" y1="140" x2="100" y2="170" stroke="#000" strokeWidth="2" />,
    // Right leg
    <line key="rightLeg" x1="120" y1="140" x2="140" y2="170" stroke="#000" strokeWidth="2" />
  ];

  return (
    <div className="flex flex-col items-center">
      <svg width="160" height="200" className="border rounded-lg bg-white shadow-sm">
        {parts.slice(0, Math.min(incorrectGuesses + 4, parts.length))}
      </svg>
      <div className="mt-2 text-sm text-muted-foreground">
        Wrong guesses: {incorrectGuesses}/6
      </div>
    </div>
  );
};
