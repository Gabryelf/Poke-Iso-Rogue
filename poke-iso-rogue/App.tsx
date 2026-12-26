import React from 'react';
import { GameProvider, useGame } from './src/context/GameContext';
import { LobbyScreen } from './src/screens/LobbyScreen';
import { BattleScreen } from './src/screens/BattleScreen';

function Main() {
  const { state } = useGame();
  return state.currentScreen === 'lobby' ? <LobbyScreen /> : <BattleScreen />;
}

export default function App() {
  return (
    <GameProvider>
      <Main />
    </GameProvider>
  );
}