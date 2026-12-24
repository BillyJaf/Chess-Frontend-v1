import type React from "react";
import { createContext, useContext } from "react";
import type { BotModel } from "../../api/types";
import type { PlayerColour, UICurrentGameState } from "../types/types";

export interface GameSettings {
  playerColour: PlayerColour;
  setPlayerColour: (player: PlayerColour) => void;
  botModel: BotModel;
  setBotModel: (model: BotModel) => void;
  currentGameState: UICurrentGameState;
  setCurrentGameState: (currentGameState: UICurrentGameState) => void;
  gameHistory: string[];
  setGameHistory: React.Dispatch<React.SetStateAction<string[]>>;
  // Indicates if this is the first move of the game:
  firstMove: boolean;
  setFirstMove: (firstMove: boolean) => void;
  apiError: string | null;
  setApiError: React.Dispatch<React.SetStateAction<string | null>>;
}

export const GameSettingsContext = createContext<GameSettings | undefined>(
  undefined,
);

export const useGameSettings = () => {
  const context = useContext(GameSettingsContext);
  if (!context) {
    throw new Error("No Context Provided.");
  }
  return context;
};
