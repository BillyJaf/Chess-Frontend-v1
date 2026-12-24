import { Box, Button, Modal, Typography } from "@mui/material";
import type { GameOver } from "../../../../api/types";
import { useGameSettings } from "../../../context/GameSettingsContext";
import { useGameVisuals } from "../../../context/GameVisualsContext";
import { startingGameState } from "../../../utils/constants";

const mainBoxStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 320,
  minHeight: 100,
  bgcolor: "white",
  border: "2px solid black",
  boxShadow: 24,
  p: 3,
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  alignItems: "center",
  gap: 2,
  borderRadius: 5,
  outline: "none",
};

const headerBoxStyle = {
  fontSize: 20,
  fontWeight: 600,
  pb: 1,
  borderBottom: "1px solid grey",
  px: 2,
  textAlign: "center",
};

const buttonsBoxStyle = {
  display: "flex",
  flexDirection: "row",
  justifyContent: "space-evenly",
  alignItems: "center",
  width: 280,
};

function getGameOverMessage(result: GameOver): string {
  switch (result) {
    case "White":
      return "White Wins!";
    case "Black":
      return "Black Wins!";
    case "Stalemate":
      return "Stalemate!";
    case "InsufficientMaterial":
      return "Draw — Insufficient Material";
    case "FiftyMoveRule":
      return "Draw — 50-Move Rule";
  }
}

const GameOverModal: React.FC = () => {
  const { visualGameOver, setVisualGameOver } = useGameVisuals();
  const { setCurrentGameState, setFirstMove } = useGameSettings();

  const message = visualGameOver ? getGameOverMessage(visualGameOver) : "";

  const handlePlayAgain = () => {
    setCurrentGameState({ ...startingGameState });
    setFirstMove(true);
  };

  const playAgain = (
    <Button variant="contained" onClick={handlePlayAgain}>
      Play Again
    </Button>
  );

  const reviewGame = (
    <Button variant="contained" onClick={() => setVisualGameOver(null)}>
      View Board
    </Button>
  );

  return (
    <Modal open={!!visualGameOver} onClose={() => {}}>
      <Box sx={mainBoxStyle}>
        <Box sx={headerBoxStyle}>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            {message}
          </Typography>
        </Box>
        <Box sx={buttonsBoxStyle}>
          {playAgain}
          {reviewGame}
        </Box>
      </Box>
    </Modal>
  );
};

export default GameOverModal;
