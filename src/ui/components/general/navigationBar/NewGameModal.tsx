import {
  Box,
  Button,
  Modal,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import { useEffect, useRef, useState } from "react";
import type { BotModel } from "../../../../api/types";
import { useGameSettings } from "../../../context/GameSettingsContext";
import type { PlayerColour } from "../../../types/types";
import { parseCustomFen } from "../../../utils/helpers";
import { startingGameState } from "../../../utils/constants";
import { validateFEN } from "../../../../api/client";
import { validateFenResponseToUIValidFen } from "../../../../api/converters";
import { formatApiError } from "../../../utils/makeBotMove";

const BOT_MODEL_OPTIONS: {
  value: BotModel;
  label: string;
  description: string;
}[] = [
  {
    value: "beginner",
    label: "Beginner",
    description:
      "Best for fast, casual play.\nUnderstands piece positioning, can't see tactics.",
  },
  {
    value: "intermediate",
    label: "Intermediate",
    description:
      "Balanced, tactical play.\nMild tactical foresight, spots your mistakes quickly.",
  },
  {
    value: "advanced",
    label: "Advanced",
    description:
      "Advanced play, takes longer to think.\nSpots obscure tactics, thrives in complex positions.",
  },
];

const mainBoxStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 320,
  minHeight: 360,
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
  px: 4,
};

interface ModalOpen {
  modalOpen: boolean;
  setModalOpen: (modalOpen: boolean) => void;
}

const NewGameModal: React.FC<ModalOpen> = ({
  modalOpen,
  setModalOpen,
}: ModalOpen) => {
  const { setPlayerColour, setBotModel, setCurrentGameState, setFirstMove } =
    useGameSettings();

  const [selectedColour, setSelectedColour] = useState<PlayerColour>("White");
  const [selectedModel, setSelectedModel] = useState<BotModel>("intermediate");
  const [customFEN, setCustomFEN] = useState<string>("");
  const [validatingFEN, setValidatingFEN] = useState<boolean>(false);
  const [fenError, setFenError] = useState<string | null>(null);
  const validateAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      validateAbortRef.current?.abort();
    };
  }, []);

  const handleClose = () => {
    validateAbortRef.current?.abort();
    validateAbortRef.current = null;
    setValidatingFEN(false);
    setFenError(null);
    setModalOpen(false);
  };

  const handleStartGame = async () => {
    validateAbortRef.current?.abort();
    const controller = new AbortController();
    validateAbortRef.current = controller;

    setValidatingFEN(true);
    setFenError(null);
    const validFEN = parseCustomFen(customFEN);

    try {
      const validateFenResponse = await validateFEN(
        validFEN,
        controller.signal,
      );
      if (controller.signal.aborted) {
        return;
      }
      const uiValidFen = validateFenResponseToUIValidFen(validateFenResponse);
      if (uiValidFen.valid) {
        setCustomFEN("");
        setFenError(null);
        setPlayerColour(selectedColour);
        setBotModel(selectedModel);
        setCurrentGameState({
          ...startingGameState,
          fen: validFEN,
        });
        setFirstMove(true);
        setModalOpen(false);
      } else {
        setFenError(uiValidFen.error ?? "Invalid FEN string");
      }
    } catch (err) {
      if (controller.signal.aborted) {
        return;
      }
      setFenError(formatApiError(err));
    } finally {
      if (!controller.signal.aborted) {
        setValidatingFEN(false);
      }
    }
  };

  const playerColourSelector = (
    <ToggleButtonGroup
      color="primary"
      value={selectedColour}
      exclusive
      onChange={(_, value: PlayerColour | null) => {
        if (value !== null) {
          setSelectedColour(value);
        }
      }}
      aria-label="Player colour"
      disabled={validatingFEN}
    >
      <ToggleButton value="White">White</ToggleButton>
      <ToggleButton value="Black">Black</ToggleButton>
    </ToggleButtonGroup>
  );

  const botModelSelector = (
    <ToggleButtonGroup
      color="primary"
      size="small"
      value={selectedModel}
      exclusive
      onChange={(_, value: BotModel | null) => {
        if (value !== null) {
          setSelectedModel(value);
        }
      }}
      aria-label="Bot difficulty"
      disabled={validatingFEN}
    >
      {BOT_MODEL_OPTIONS.map(({ value, label, description }) => (
        <Tooltip
          key={value}
          title={description}
          arrow
          placement="top"
          slotProps={{
            tooltip: {
              sx: { whiteSpace: "pre-line", textAlign: "center" },
            },
          }}
        >
          <ToggleButton value={value}>{label}</ToggleButton>
        </Tooltip>
      ))}
    </ToggleButtonGroup>
  );

  const customFENSelector = (
    <TextField
      error={fenError !== null}
      id="outlined-FenSelector"
      label="Starting FEN String"
      value={customFEN}
      helperText={fenError ?? "Leave empty for default game."}
      onChange={(event) => {
        setCustomFEN(event.target.value);
        if (fenError !== null) {
          setFenError(null);
        }
      }}
      disabled={validatingFEN}
    />
  );

  const startGame = (
    <Button
      variant="contained"
      onClick={handleStartGame}
      disabled={validatingFEN}
    >
      Start Game
    </Button>
  );

  return (
    <Modal open={modalOpen} onClose={handleClose}>
      <Box sx={mainBoxStyle}>
        <Box sx={headerBoxStyle}>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Game Settings
          </Typography>
        </Box>
        {playerColourSelector}
        {botModelSelector}
        {customFENSelector}
        {startGame}
      </Box>
    </Modal>
  );
};

export default NewGameModal;
