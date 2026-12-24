import React from "react";
import { Box, CircularProgress, Typography } from "@mui/material";
import type { BotModel } from "../../../../api/types";
import { useGameSettings } from "../../../context/GameSettingsContext";
import { useGameVisuals } from "../../../context/GameVisualsContext";
import { pieceImagePath, pieceLabel } from "../../../utils/helpers";
import styles from "./CapturedPiecePanel.module.css";

const BOT_MODEL_LABELS: Record<BotModel, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

interface Header {
  header: string;
}

const mainBoxStyle = {
  width: 240,
  height: 120,
  bgcolor: "white",
  border: "2px solid black",
  boxShadow: 24,
  p: 3,
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  alignItems: "center",
  borderRadius: 5,
  outline: "none",
};

const headerBoxStyle = {
  position: "relative",
  fontSize: 20,
  fontWeight: 600,
  pb: 1,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  whiteSpace: "nowrap",
};

const WHITE_DEFAULT_PIECES: Record<string, number> = {
  P: 8,
  N: 2,
  B: 2,
  R: 2,
  Q: 1,
  K: 1,
};

const BLACK_DEFAULT_PIECES: Record<string, number> = {
  p: 8,
  n: 2,
  b: 2,
  r: 2,
  q: 1,
  k: 1,
};

const CapturedPiecePanel: React.FC<Header> = ({ header }: Header) => {
  const { playerColour, botModel, currentGameState } = useGameSettings();
  const { botThinking } = useGameVisuals();
  const isBotPanel = header === "Bot";
  const displayHeader = isBotPanel
    ? `Bot (${BOT_MODEL_LABELS[botModel]})`
    : header;

  const currentFenBoard = currentGameState.fen.split(" ")[0];

  const displayWhitePieces =
    (playerColour === "White" && header === "Player") ||
    (playerColour === "Black" && header === "Bot");

  const defaultPieces = displayWhitePieces
    ? WHITE_DEFAULT_PIECES
    : BLACK_DEFAULT_PIECES;
  const pieces: Record<string, number> = { ...defaultPieces };

  for (const piece of currentFenBoard) {
    if (piece in pieces && pieces[piece] > 0) {
      pieces[piece] -= 1;
    }
  }

  const squares = [];
  let keyIndex = 0;

  for (const [piece, count] of Object.entries(pieces)) {
    const remainder = defaultPieces[piece] - count;
    const colour = piece === piece.toUpperCase() ? "white" : "black";
    const imagePath = pieceImagePath(piece);
    const label = pieceLabel(piece);

    for (let i = 0; i < count; i++) {
      squares.push(
        <img
          key={`${colour}-captured-piece-${keyIndex}`}
          className={styles.piece}
          src={imagePath}
          alt={label}
          draggable={false}
        />,
      );
      keyIndex++;
    }

    for (let i = 0; i < remainder; i++) {
      squares.push(
        <img
          key={`${colour}-captured-piece-${keyIndex}`}
          className={styles.piece}
          src={pieceImagePath("X")}
          alt=""
          draggable={false}
        />,
      );
      keyIndex++;
    }
  }

  return (
    <Box sx={mainBoxStyle}>
      <Box sx={headerBoxStyle}>
        {isBotPanel && botThinking && (
          <CircularProgress
            size={24}
            aria-label="Bot thinking"
            sx={{ position: "absolute", right: "100%", mr: 1 }}
          />
        )}
        <Typography variant="h6" component="div">
          {displayHeader}
        </Typography>
      </Box>
      <div className={styles.capturedPieces}>{squares}</div>
    </Box>
  );
};

export default CapturedPiecePanel;
