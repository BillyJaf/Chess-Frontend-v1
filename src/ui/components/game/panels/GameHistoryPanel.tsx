import React, { useEffect, useRef, useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import { useGameSettings } from "../../../context/GameSettingsContext";
import styles from "./GameHistoryPanel.module.css";

const mainBoxStyle = {
  width: 240,
  height: 480,
  bgcolor: "white",
  border: "2px solid black",
  boxShadow: 24,
  p: 3,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  borderRadius: 5,
  outline: "none",
};

const headerBoxStyle = {
  fontSize: 20,
  fontWeight: 600,
  pb: 1,
  borderBottom: "1px solid grey",
  px: 4,
};

const buttonStyle = {
  outline: "none",
  "&:focus": { outline: "none" },
  "&:focus-visible": { outline: "none" },
  "&:focus-within": { outline: "none" },
};

const GameHistoryPanel: React.FC = () => {
  const { gameHistory, currentGameState } = useGameSettings();
  const [copied, setCopied] = useState(false);
  const copyTimeoutRef = useRef<number | null>(null);
  const historyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (historyRef.current) {
      historyRef.current.scrollTop = historyRef.current.scrollHeight;
    }
  }, [gameHistory.length]);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const indexedHistory: string[] = [];
  for (let i = 0; i < gameHistory.length; i += 2) {
    indexedHistory.push(`${i / 2 + 1}:`);
    indexedHistory.push(gameHistory[i]);
    if (i + 1 < gameHistory.length) {
      indexedHistory.push(gameHistory[i + 1]);
    }
  }

  const handleClick = async () => {
    try {
      await navigator.clipboard.writeText(currentGameState.fen);
      setCopied(true);
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = window.setTimeout(() => setCopied(false), 1500);
    } catch {
      return;
    }
  };

  const copyFEN = (
    <Button variant="contained" sx={buttonStyle} onClick={handleClick}>
      {copied ? "Copied!" : "Copy Current FEN"}
    </Button>
  );

  return (
    <Box sx={mainBoxStyle}>
      <Box sx={headerBoxStyle}>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Moves Made
        </Typography>
      </Box>
      <div className={styles.historyPanel} ref={historyRef}>
        {indexedHistory.map((indexOrMove, i) => {
          const indexCell = i % 3 === 0;
          return indexCell ? (
            <div className={styles.indexCell} key={`IndexOrMove-${i}`}>
              {indexOrMove}
            </div>
          ) : (
            <div className={styles.historyCell} key={`IndexOrMove-${i}`}>
              {indexOrMove}
            </div>
          );
        })}
      </div>
      <div className={styles.copyFenBox}>{copyFEN}</div>
    </Box>
  );
};

export default GameHistoryPanel;
