import { bestMoveResponseToUICurrentGameState } from "../../api/converters";
import { ApiError, fetchBestMove } from "../../api/client";
import type { BotModel } from "../../api/types";
import type { UICurrentGameState } from "../types/types";

export function formatApiError(err: unknown): string {
  if (err instanceof ApiError) {
    return err.message;
  }
  if (err instanceof Error && err.message) {
    return `Could not reach the chess backend (${err.message}).`;
  }
  return "Could not reach the chess backend.";
}

export async function makeBotMove(
  fen: string,
  model: BotModel,
  setCurrentGameState: (gamestate: UICurrentGameState) => void,
  setApiError: (error: string | null) => void,
  signal?: AbortSignal,
): Promise<void> {
  try {
    const apiBestMove = await fetchBestMove(fen, model, signal);
    if (signal?.aborted) {
      return;
    }
    const uiCurrentGameState =
      bestMoveResponseToUICurrentGameState(apiBestMove);
    setCurrentGameState(uiCurrentGameState);
    setApiError(null);
  } catch (err) {
    if (signal?.aborted) {
      return;
    }
    setApiError(formatApiError(err));
  }
}
