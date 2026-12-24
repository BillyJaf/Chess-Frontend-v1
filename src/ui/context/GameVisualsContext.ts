import { createContext, useContext } from "react";
import type { GameOver } from "../../api/types";
import type { LegalMoves, UIPieceInHand } from "../types/types";

export interface VisualPosition {
  // Visual representation of the game:
  // 64 character string holding all pieces. Blank tiles are represented with 'X'
  // If there is a piece in hand, then the corresponding square will be temporarily blank:
  visualFEN: string;
  setVisualFEN: (fenGame: string) => void;
  // Dictionary of legal moves in current position, indexed by starting square:
  visualLegalMoves: LegalMoves;
  setVisualLegalMoves: (legalMoves: LegalMoves) => void;
  // Piece we are holding in our hand (follows the mouse around):
  visualPieceInHand: UIPieceInHand | null;
  setVisualPieceInHand: (piece: UIPieceInHand | null) => void;
  // Used if we have just promoted a pawn - opens piece selection modal:
  visualPromotionMove: string | null;
  setVisualPromotionMove: (square: string | null) => void;
  // Used if the game has ended - opens game over modal:
  visualGameOver: GameOver | null;
  setVisualGameOver: (result: GameOver | null) => void;
  // Requests the bot's reply move, cancelling any previous in-flight bot request:
  requestBotMove: (fen: string) => void;
  // True while a /best_move request is in flight:
  botThinking: boolean;
}

export const GameVisualsContext = createContext<VisualPosition | undefined>(
  undefined,
);

export const useGameVisuals = () => {
  const context = useContext(GameVisualsContext);
  if (!context) {
    throw new Error("No Context Provided.");
  }
  return context;
};
