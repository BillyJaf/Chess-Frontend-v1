import React from "react";
import styles from "./PieceBoard.module.css";
import { useGameVisuals } from "../../../context/GameVisualsContext";
import type { UIPieceInHand, UIPossibleGameState } from "../../../types/types";
import {
  pieceImagePath,
  pieceLabel,
  ranksAndFiles,
} from "../../../utils/helpers";
import { useGameSettings } from "../../../context/GameSettingsContext";

const PieceBoard: React.FC = () => {
  const {
    visualLegalMoves,
    visualFEN,
    setVisualFEN,
    visualPieceInHand,
    setVisualPieceInHand,
    setVisualPromotionMove,
    requestBotMove,
  } = useGameVisuals();
  const { playerColour, setCurrentGameState } = useGameSettings();

  const handlePickupPiece = (
    e: React.MouseEvent,
    squareIndex: number,
    square: string,
  ) => {
    const pieceCanBePickedUp = square in visualLegalMoves;

    if (!pieceCanBePickedUp) {
      return;
    }

    const piece = visualFEN.charAt(squareIndex);
    const imagePath: string = pieceImagePath(piece);

    const newPieceInHand: UIPieceInHand = {
      piecePath: imagePath,
      piece: piece,
      pieceOrigin: square,
      x: e.clientX,
      y: e.clientY,
    };
    const newVisualGame: string =
      visualFEN.slice(0, squareIndex) + "X" + visualFEN.slice(squareIndex + 1);

    setVisualPieceInHand(newPieceInHand);
    setVisualFEN(newVisualGame);
  };

  const handlePlacePiece = (squareIndex: number, square: string) => {
    if (!visualPieceInHand) {
      return;
    }

    const currentlyHeldPiece = visualPieceInHand.piece;

    // Placing piece where we picked it up from:
    if (square === visualPieceInHand.pieceOrigin) {
      setVisualPieceInHand(null);
      setVisualFEN(
        visualFEN.slice(0, squareIndex) +
          currentlyHeldPiece +
          visualFEN.slice(squareIndex + 1),
      );
      return;
    }

    const resultingGameState: UIPossibleGameState | undefined = (
      visualLegalMoves[visualPieceInHand.pieceOrigin] ?? []
    ).find(
      (possibleGameState) => possibleGameState.endSquare.slice(0, 2) === square,
    );

    // If there is no resultingGameState, then we attempted to
    // place a piece where we cannot.
    if (!resultingGameState) {
      return;
    }

    const { endSquare, resultingFEN, gameOver, sanMove } = resultingGameState;
    const pawnPromotion = endSquare.length === 3;

    setVisualPieceInHand(null);
    if (pawnPromotion) {
      setVisualFEN(
        visualFEN.slice(0, squareIndex) +
          currentlyHeldPiece +
          visualFEN.slice(squareIndex + 1),
      );
      setVisualPromotionMove(visualPieceInHand.pieceOrigin + endSquare);
      return;
    }

    setCurrentGameState({
      gameOver,
      uciMove: visualPieceInHand.pieceOrigin + endSquare,
      sanMove,
      fen: resultingFEN,
      legalMoves: {},
    });

    if (!gameOver) {
      requestBotMove(resultingFEN);
    }
  };

  const handleClick = (
    e: React.MouseEvent,
    squareIndex: number,
    square: string,
  ) => {
    // When we click, if we don't have a piece in our hand, then we
    // are attempting to pick up a piece at that square. Otherwise,
    // we are attempting to place a piece at that square.
    if (!visualPieceInHand) {
      handlePickupPiece(e, squareIndex, square);
    } else {
      handlePlacePiece(squareIndex, square);
    }
  };

  const ranksFiles = ranksAndFiles(playerColour);
  const squares = visualFEN.split("").map((piece, i) => {
    const square = ranksFiles[i];

    return (
      <img
        className={styles.piece}
        src={pieceImagePath(piece)}
        alt={pieceLabel(piece)}
        draggable={false}
        key={square}
        onClick={(e) => handleClick(e, i, square)}
      />
    );
  });

  return <div className={styles.pieceBoard}>{squares}</div>;
};

export default PieceBoard;
