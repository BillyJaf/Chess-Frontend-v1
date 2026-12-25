import type {
  ApiErrorResponse,
  BestMoveRequest,
  BestMoveResponse,
  BotModel,
  FenRequest,
  HealthCheckResponse,
  LegalMovesResponse,
  ValidateFenResponse,
} from "./types";

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function resolveApiBaseUrl(
  configuredUrl: string | undefined = import.meta.env.VITE_API_BASE_URL,
  isDev: boolean = import.meta.env.DEV,
): string {
  const trimmed = configuredUrl?.trim();
  if (trimmed) {
    return trimmed.replace(/\/+$/, "");
  }
  if (isDev) {
    return "/api";
  }
  throw new Error(
    "VITE_API_BASE_URL is not configured. Set it to your Chess-Backend-Lambda API base URL.",
  );
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${resolveApiBaseUrl()}${path}`;
  const response = await fetch(url, init);

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const body = (await response.json()) as Partial<ApiErrorResponse>;
      if (typeof body.error === "string" && body.error.length > 0) {
        message = body.error;
      }
    } catch {
      // Non-JSON error body (e.g. proxy error when backend is unreachable).
    }
    throw new ApiError(response.status, message);
  }

  return (await response.json()) as T;
}

function postFen<T>(
  path: string,
  fen: string,
  signal?: AbortSignal,
): Promise<T> {
  const payload: FenRequest = { fen };
  return requestJson<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });
}

export function healthCheck(
  signal?: AbortSignal,
): Promise<HealthCheckResponse> {
  return requestJson<HealthCheckResponse>("/health_check", {
    method: "GET",
    signal,
  });
}

export function fetchBestMove(
  fen: string,
  model: BotModel,
  signal?: AbortSignal,
): Promise<BestMoveResponse> {
  const payload: BestMoveRequest = { fen, model };
  return requestJson<BestMoveResponse>("/best_move", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });
}

export function fetchLegalMoves(
  fen: string,
  signal?: AbortSignal,
): Promise<LegalMovesResponse> {
  return postFen<LegalMovesResponse>("/legal_moves", fen, signal);
}

export function validateFEN(
  fen: string,
  signal?: AbortSignal,
): Promise<ValidateFenResponse> {
  return postFen<ValidateFenResponse>("/validate_fen", fen, signal);
}
