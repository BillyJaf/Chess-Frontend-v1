import React, { useCallback, useEffect, useRef, useState } from "react";
import { fenStringToVisualFen } from "../utils/helpers";
import type {
  LegalMoves,
  PlayerColour,
  UICurrentGameState,
  UIPieceInHand,
} from "../types/types";
import type { GameOver } from "../../api/types";
import { ApiError, fetchBestMove, fetchLegalMoves } from "../../api/client";
import {
  bestMoveResponseToUICurrentGameState,
  legalMovesResponseToUILegalMoves,
} from "../../api/converters";
import { formatApiError, makeBotMove } from "../utils/makeBotMove";
import { useGameSettings } from "./GameSettingsContext";
import { GameVisualsContext } from "./GameVisualsContext";

export const GameVisualsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const {
    playerColour,
    botModel,
    currentGameState,
    setCurrentGameState,
    setGameHistory,
    firstMove,
    setFirstMove,
    setApiError,
  } = useGameSettings();

  const { gameOver, fen, legalMoves } = currentGameState;

  const [visualFEN, setVisualFEN] = useState<string>(
    fenStringToVisualFen(fen, playerColour),
  );
  const [visualLegalMoves, setVisualLegalMoves] =
    useState<LegalMoves>(legalMoves);
  const [visualPieceInHand, setVisualPieceInHand] =
    useState<UIPieceInHand | null>(null);
  const [visualPromotionMove, setVisualPromotionMove] = useState<string | null>(
    null,
  );
  const [visualGameOver, setVisualGameOver] = useState<GameOver | null>(null);
  const [botThinking, setBotThinking] = useState<boolean>(false);
  const botAbortRef = useRef<AbortController | null>(null);

  const requestBotMove = useCallback(
    (targetFen: string) => {
      botAbortRef.current?.abort();
      const controller = new AbortController();
      botAbortRef.current = controller;
      setBotThinking(true);
      void makeBotMove(
        targetFen,
        botModel,
        setCurrentGameState,
        setApiError,
        controller.signal,
      ).finally(() => {
        if (!controller.signal.aborted) {
          setBotThinking(false);
        }
      });
    },
    [botModel, setCurrentGameState, setApiError],
  );

  // Resetting the game:
  useEffect(() => {
    if (!firstMove) {
      return;
    }

    botAbortRef.current?.abort();
    botAbortRef.current = null;
    setBotThinking(false);
    setGameHistory([]);
    setApiError(null);

    const controller = new AbortController();
    const fenColour: PlayerColour =
      fen.split(" ")[1] === "w" ? "White" : "Black";

    const loadInitialPosition = async () => {
      try {
        if (playerColour === fenColour) {
          const legalMovesResponse = await fetchLegalMoves(
            fen,
            controller.signal,
          );
          if (controller.signal.aborted) {
            return;
          }
          const uiLegalMoves =
            legalMovesResponseToUILegalMoves(legalMovesResponse);
          const uiCurrentGameState: UICurrentGameState = {
            gameOver: uiLegalMoves.gameOver,
            uciMove: null,
            sanMove: null,
            fen,
            legalMoves: uiLegalMoves.legalMoves,
          };
          setCurrentGameState(uiCurrentGameState);
          setApiError(null);
          return;
        }

        setBotThinking(true);
        try {
          const bestMoveResponse = await fetchBestMove(
            fen,
            botModel,
            controller.signal,
          );
          if (controller.signal.aborted) {
            return;
          }
          const uiCurrentGameState =
            bestMoveResponseToUICurrentGameState(bestMoveResponse);
          setCurrentGameState(uiCurrentGameState);
          setApiError(null);
        } catch (err) {
          if (controller.signal.aborted) {
            return;
          }
          // /best_move returns 400 if a custom starting FEN is already game over.
          if (err instanceof ApiError && err.status === 400) {
            const legalMovesResponse = await fetchLegalMoves(
              fen,
              controller.signal,
            );
            if (controller.signal.aborted) {
              return;
            }
            const uiLegalMoves =
              legalMovesResponseToUILegalMoves(legalMovesResponse);
            if (uiLegalMoves.gameOver) {
              setCurrentGameState({
                gameOver: uiLegalMoves.gameOver,
                uciMove: null,
                sanMove: null,
                fen,
                legalMoves: uiLegalMoves.legalMoves,
              });
              setApiError(null);
              return;
            }
          }
          throw err;
        } finally {
          if (!controller.signal.aborted) {
            setBotThinking(false);
          }
        }
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }
        setApiError(formatApiError(err));
      } finally {
        if (!controller.signal.aborted) {
          setFirstMove(false);
        }
      }
    };

    void loadInitialPosition();

    return () => {
      controller.abort();
    };
  }, [
    firstMove,
    fen,
    playerColour,
    botModel,
    setCurrentGameState,
    setGameHistory,
    setFirstMove,
    setApiError,
  ]);

  // Cancel any in-flight bot request on unmount.
  useEffect(() => {
    return () => {
      botAbortRef.current?.abort();
    };
  }, []);

  // Update the visual state whenever the real state changes.
  useEffect(() => {
    setVisualFEN(fenStringToVisualFen(fen, playerColour));
    setVisualLegalMoves(gameOver ? {} : legalMoves);
    setVisualPieceInHand(null);
    setVisualPromotionMove(null);
    setVisualGameOver(gameOver);
    if (currentGameState.sanMove) {
      const move = currentGameState.sanMove;
      setGameHistory((prev) => [...prev, move]);
    }
  }, [
    currentGameState,
    fen,
    gameOver,
    legalMoves,
    playerColour,
    setGameHistory,
  ]);

  return (
    <GameVisualsContext.Provider
      value={{
        visualFEN,
        setVisualFEN,
        visualLegalMoves,
        setVisualLegalMoves,
        visualPieceInHand,
        setVisualPieceInHand,
        visualPromotionMove,
        setVisualPromotionMove,
        visualGameOver,
        setVisualGameOver,
        requestBotMove,
        botThinking,
      }}
    >
      {children}
    </GameVisualsContext.Provider>
  );
};
