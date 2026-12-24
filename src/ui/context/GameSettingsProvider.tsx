import React, { useState } from "react";
import type { BotModel } from "../../api/types";
import type { PlayerColour, UICurrentGameState } from "../types/types";
import { startingGameState } from "../utils/constants";
import { GameSettingsContext } from "./GameSettingsContext";

export const GameSettingsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [playerColour, setPlayerColour] = useState<PlayerColour>("White");
  const [botModel, setBotModel] = useState<BotModel>("intermediate");
  const [currentGameState, setCurrentGameState] =
    useState<UICurrentGameState>(startingGameState);
  const [gameHistory, setGameHistory] = useState<string[]>([]);
  const [firstMove, setFirstMove] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);

  return (
    <GameSettingsContext.Provider
      value={{
        playerColour,
        setPlayerColour,
        botModel,
        setBotModel,
        currentGameState,
        setCurrentGameState,
        gameHistory,
        setGameHistory,
        firstMove,
        setFirstMove,
        apiError,
        setApiError,
      }}
    >
      {children}
    </GameSettingsContext.Provider>
  );
};
