import { Box, IconButton, Modal, Typography } from "@mui/material";
import { useGameSettings } from "../../../context/GameSettingsContext";
import {
  fenStringToVisualFen,
  pieceImagePath,
  pieceLabel,
} from "../../../utils/helpers";
import { useGameVisuals } from "../../../context/GameVisualsContext";
import styles from "./PromoteModal.module.css";

const mainBoxStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 360,
  height: 140,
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

const PromoteModal: React.FC = () => {
  const { playerColour, currentGameState, setCurrentGameState } =
    useGameSettings();
  const {
    visualPromotionMove,
    visualLegalMoves,
    setVisualPromotionMove,
    setVisualFEN,
    requestBotMove,
  } = useGameVisuals();
  const pieces =
    playerColour === "White"
      ? { knight: "N", bishop: "B", rook: "R", queen: "Q" }
      : { knight: "n", bishop: "b", rook: "r", queen: "q" };

  const handlePromote = (piece: string) => {
    if (!visualPromotionMove) {
      return;
    }

    const startSquareClicked = visualPromotionMove.slice(0, 2);
    const endSquareClicked = visualPromotionMove.slice(2, 4);
    setVisualPromotionMove(null);

    const chosenMove = (visualLegalMoves[startSquareClicked] ?? []).find(
      ({ endSquare }) =>
        endSquare[2] === piece.toLowerCase() &&
        endSquare.slice(0, 2) === endSquareClicked,
    );

    if (!chosenMove) {
      return;
    }

    setCurrentGameState({
      gameOver: chosenMove.gameOver,
      uciMove: startSquareClicked + chosenMove.endSquare,
      sanMove: chosenMove.sanMove,
      fen: chosenMove.resultingFEN,
      legalMoves: {},
    });

    if (!chosenMove.gameOver) {
      requestBotMove(chosenMove.resultingFEN);
    }
  };

  const handleModalClose = () => {
    setVisualPromotionMove(null);
    setVisualFEN(fenStringToVisualFen(currentGameState.fen, playerColour));
  };

  const knightButton = (
    <IconButton sx={buttonStyle} onClick={() => handlePromote(pieces.knight)}>
      <img
        className={styles.piece}
        src={pieceImagePath(pieces.knight)}
        alt={pieceLabel(pieces.knight)}
        draggable={false}
      />
    </IconButton>
  );

  const bishopButton = (
    <IconButton sx={buttonStyle} onClick={() => handlePromote(pieces.bishop)}>
      <img
        className={styles.piece}
        src={pieceImagePath(pieces.bishop)}
        alt={pieceLabel(pieces.bishop)}
        draggable={false}
      />
    </IconButton>
  );

  const rookButton = (
    <IconButton sx={buttonStyle} onClick={() => handlePromote(pieces.rook)}>
      <img
        className={styles.piece}
        src={pieceImagePath(pieces.rook)}
        alt={pieceLabel(pieces.rook)}
        draggable={false}
      />
    </IconButton>
  );

  const queenButton = (
    <IconButton sx={buttonStyle} onClick={() => handlePromote(pieces.queen)}>
      <img
        className={styles.piece}
        src={pieceImagePath(pieces.queen)}
        alt={pieceLabel(pieces.queen)}
        draggable={false}
      />
    </IconButton>
  );

  return (
    <Modal open={!!visualPromotionMove} onClose={handleModalClose}>
      <Box sx={mainBoxStyle}>
        <Box sx={headerBoxStyle}>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Promote Pawn To:
          </Typography>
        </Box>
        <div className={styles.buttonBox}>
          {knightButton}
          {bishopButton}
          {rookButton}
          {queenButton}
        </div>
      </Box>
    </Modal>
  );
};

export default PromoteModal;
