export type GameOver =
  "White" | "Black" | "Stalemate" | "InsufficientMaterial" | "FiftyMoveRule";

export type BotModel = "beginner" | "intermediate" | "advanced";

export interface ResultingGameState {
  uci_move: string;
  san_move: string;
  resulting_fen: string;
  game_over: GameOver | null;
}

export interface BestMoveResponse {
  game_over: GameOver | null;
  uci_move: string;
  san_move: string;
  resulting_fen: string;
  resulting_legal_moves: ResultingGameState[];
}

export interface LegalMovesResponse {
  game_over: GameOver | null;
  legal_moves: ResultingGameState[];
}

export interface HealthCheckResponse {
  status: string;
}

export interface ValidateFenResponse {
  valid: boolean;
  error: string | null;
}

export interface FenRequest {
  fen: string;
}

export interface BestMoveRequest {
  fen: string;
  model: BotModel;
}

export interface ApiErrorResponse {
  error: string;
}
