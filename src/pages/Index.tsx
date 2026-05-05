import { useState } from "react";
import { GarageScreen } from "@/components/birthday/GarageScreen";
import { PenaltyScreen } from "@/components/birthday/PenaltyScreen";
import { PreRaceScreen } from "@/components/birthday/PreRaceScreen";
import { RevealScreen } from "@/components/birthday/RevealScreen";

type Screen = 0 | 1 | 2 | 3;

const Index = () => {
  const [screen, setScreen] = useState<Screen>(0);
  const [resetKey, setResetKey] = useState(0);
  const [fading, setFading] = useState(false);

  const transitionTo = (next: Screen) => {
    setFading(true);
    setTimeout(() => {
      setScreen(next);
      setFading(false);
    }, 800);
  };

  const replay = () => {
    setFading(true);
    setTimeout(() => {
      setResetKey(k => k + 1);
      setScreen(0);
      setFading(false);
    }, 800);
  };

  return (
    <main className={`relative h-screen w-screen overflow-hidden bg-background screen-fade ${fading ? "opacity-0" : "opacity-100"}`}>
      <h1 className="sr-only">La mulți ani, Răzvan — 24 de ani</h1>
      {screen === 0 && <GarageScreen resetKey={resetKey} onComplete={() => transitionTo(1)} />}
      {screen === 1 && <PreRaceScreen onComplete={() => transitionTo(2)} />}
      {screen === 2 && <PenaltyScreen onComplete={() => transitionTo(3)} />}
      {screen === 3 && <RevealScreen onReplay={replay} />}
    </main>
  );
};

export default Index;
