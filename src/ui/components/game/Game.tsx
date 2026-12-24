import { Alert, Snackbar } from "@mui/material";
import Board from "./board/Board";
import GameOverModal from "./gameOver/GameOverModal";
import SelectPiece from "./mouse/SelectPiece";
import CapturedPiecePanel from "./panels/CapturedPiecePanel";
import styles from "./Game.module.css";
import PromoteModal from "./promote/PromoteModal";
import GameHistoryPanel from "./panels/GameHistoryPanel";
import { useGameSettings } from "../../context/GameSettingsContext";

const Game: React.FC = () => {
  const { apiError, setApiError } = useGameSettings();

  return (
    <>
      <SelectPiece />
      <PromoteModal />
      <GameOverModal />
      <div className={styles.boardHolder}>
        <div className={styles.capturedPieceHolder}>
          <CapturedPiecePanel header={"Player"} />
          <CapturedPiecePanel header={"Bot"} />
        </div>
        <Board />
        <GameHistoryPanel />
      </div>
      <Snackbar
        open={apiError !== null}
        onClose={() => setApiError(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity="error"
          variant="filled"
          onClose={() => setApiError(null)}
        >
          {apiError}
        </Alert>
      </Snackbar>
    </>
  );
};

export default Game;
