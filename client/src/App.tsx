import React, { useEffect } from "react";
import { GameBoard } from "./components/hangman/GameBoard";
import { useHangman } from "./lib/stores/useHangman";
import { useAudio } from "./lib/stores/useAudio";
import "@fontsource/inter";

function App() {
  const { loadWords } = useHangman();
  const { setBackgroundMusic, setHitSound, setSuccessSound } = useAudio();

  useEffect(() => {
    // Load words when app starts
    loadWords();

    // Initialize audio
    const initAudio = () => {
      try {
        const bgMusic = new Audio("/sounds/background.mp3");
        bgMusic.loop = true;
        bgMusic.volume = 0.3;
        setBackgroundMusic(bgMusic);

        const hitSound = new Audio("/sounds/hit.mp3");
        hitSound.volume = 0.5;
        setHitSound(hitSound);

        const successSound = new Audio("/sounds/success.mp3");
        successSound.volume = 0.7;
        setSuccessSound(successSound);
      } catch (error) {
        console.log("Audio initialization failed:", error);
      }
    };

    initAudio();
  }, [loadWords, setBackgroundMusic, setHitSound, setSuccessSound]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <GameBoard />
    </div>
  );
}

export default App;
