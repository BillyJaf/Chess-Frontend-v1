import { describe, expect, it } from "vitest";
import {
  bestMoveResponseToUICurrentGameState,
  legalMovesResponseToUILegalMoves,
  resultingGameStatesToUIGameStates,
  validateFenResponseToUIValidFen,
} from "./converters";

describe("API converters", () => {
  it("groups legal moves by origin square and preserves promotion suffixes and check/mate SAN", () => {
    const grouped = resultingGameStatesToUIGameStates([
      {
        uci_move: "e7e8q",
        san_move: "e8=Q#",
        resulting_fen: "4Q3/8/8/8/8/8/8/4K2k b - - 0 1",
        game_over: "White",
      },
      {
        uci_move: "e7e8n",
        san_move: "e8=N+",
        resulting_fen: "4N3/8/8/8/8/8/8/4K2k b - - 0 1",
        game_over: null,
      },
      {
        uci_move: "e1d1",
        san_move: "Kd1",
        resulting_fen: "8/4P3/8/8/8/8/8/3K3k b - - 1 1",
        game_over: "Stalemate",
      },
      {
        uci_move: "e1f2",
        san_move: "Kxf2",
        resulting_fen: "8/8/8/8/8/8/5K2/7k b - - 0 1",
        game_over: "InsufficientMaterial",
      },
      {
        uci_move: "e1f1",
        san_move: "Kf1",
        resulting_fen: "8/8/8/8/8/8/4R3/5K1k b - - 100 50",
        game_over: "FiftyMoveRule",
      },
    ]);

    expect(grouped).toEqual({
      e7: [
        {
          endSquare: "e8q",
          sanMove: "e8=Q#",
          resultingFEN: "4Q3/8/8/8/8/8/8/4K2k b - - 0 1",
          gameOver: "White",
        },
        {
          endSquare: "e8n",
          sanMove: "e8=N+",
          resultingFEN: "4N3/8/8/8/8/8/8/4K2k b - - 0 1",
          gameOver: null,
        },
      ],
      e1: [
        {
          endSquare: "d1",
          sanMove: "Kd1",
          resultingFEN: "8/4P3/8/8/8/8/8/3K3k b - - 1 1",
          gameOver: "Stalemate",
        },
        {
          endSquare: "f2",
          sanMove: "Kxf2",
          resultingFEN: "8/8/8/8/8/8/5K2/7k b - - 0 1",
          gameOver: "InsufficientMaterial",
        },
        {
          endSquare: "f1",
          sanMove: "Kf1",
          resultingFEN: "8/8/8/8/8/8/4R3/5K1k b - - 100 50",
          gameOver: "FiftyMoveRule",
        },
      ],
    });
  });

  it("converts legal_moves response to UILegalMoves", () => {
    const ui = legalMovesResponseToUILegalMoves({
      game_over: "Black",
      legal_moves: [],
    });

    expect(ui).toEqual({ gameOver: "Black", legalMoves: {} });

    const drawUi = legalMovesResponseToUILegalMoves({
      game_over: "InsufficientMaterial",
      legal_moves: [],
    });

    expect(drawUi).toEqual({
      gameOver: "InsufficientMaterial",
      legalMoves: {},
    });
  });

  it("converts best_move response to UICurrentGameState", () => {
    const ui = bestMoveResponseToUICurrentGameState({
      game_over: null,
      uci_move: "e2e4",
      san_move: "e4",
      resulting_fen:
        "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1",
      resulting_legal_moves: [
        {
          uci_move: "e7e5",
          san_move: "e5",
          resulting_fen:
            "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2",
          game_over: null,
        },
      ],
    });

    expect(ui.gameOver).toBeNull();
    expect(ui.uciMove).toBe("e2e4");
    expect(ui.sanMove).toBe("e4");
    expect(ui.legalMoves.e7).toHaveLength(1);
    expect(ui.legalMoves.e7[0].endSquare).toBe("e5");
  });

  it("converts validate_fen response to UIValidFen", () => {
    expect(
      validateFenResponseToUIValidFen({ valid: true, error: null }),
    ).toEqual({ valid: true, error: null });
    expect(
      validateFenResponseToUIValidFen({ valid: false, error: "bad fen" }),
    ).toEqual({ valid: false, error: "bad fen" });
  });
});
