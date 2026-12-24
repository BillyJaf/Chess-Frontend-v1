import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ApiError,
  fetchBestMove,
  fetchLegalMoves,
  healthCheck,
  resolveApiBaseUrl,
  validateFEN,
} from "./client";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("resolveApiBaseUrl", () => {
  it("strips trailing slashes from a configured URL", () => {
    expect(resolveApiBaseUrl("https://api.example.com///", false)).toBe(
      "https://api.example.com",
    );
    expect(resolveApiBaseUrl("  http://localhost:9000/  ", true)).toBe(
      "http://localhost:9000",
    );
  });

  it("defaults to /api in dev when unset", () => {
    expect(resolveApiBaseUrl(undefined, true)).toBe("/api");
    expect(resolveApiBaseUrl("   ", true)).toBe("/api");
  });

  it("throws in production when VITE_API_BASE_URL is unset", () => {
    expect(() => resolveApiBaseUrl(undefined, false)).toThrow(
      /VITE_API_BASE_URL/,
    );
  });
});

describe("API client", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sends GET /health_check without a Content-Type header", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse({ status: "ok" }));
    vi.stubGlobal("fetch", fetchMock);

    const res = await healthCheck();

    expect(res).toEqual({ status: "ok" });
    expect(fetchMock).toHaveBeenCalledWith("/api/health_check", {
      method: "GET",
      signal: undefined,
    });
  });

  it("sends POST /validate_fen with { fen }", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        jsonResponse({ valid: false, error: "invalid fen: bad rank" }),
      );
    vi.stubGlobal("fetch", fetchMock);

    const res = await validateFEN("not-a-fen");

    expect(res).toEqual({ valid: false, error: "invalid fen: bad rank" });
    expect(fetchMock).toHaveBeenCalledWith("/api/validate_fen", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fen: "not-a-fen" }),
      signal: undefined,
    });
  });

  it("sends POST /legal_moves with { fen }", async () => {
    const payload = { game_over: null, legal_moves: [] };
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse(payload));
    vi.stubGlobal("fetch", fetchMock);

    const res = await fetchLegalMoves("8/8/8/8/8/8/8/8 w - - 0 1");

    expect(res).toEqual(payload);
    expect(fetchMock).toHaveBeenCalledWith("/api/legal_moves", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fen: "8/8/8/8/8/8/8/8 w - - 0 1" }),
      signal: undefined,
    });
  });

  it("sends POST /best_move with { fen, model }", async () => {
    const payload = {
      game_over: null,
      uci_move: "e2e4",
      san_move: "e4",
      resulting_fen:
        "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1",
      resulting_legal_moves: [],
    };
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse(payload));
    vi.stubGlobal("fetch", fetchMock);

    const res = await fetchBestMove(
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      "advanced",
    );

    expect(res).toEqual(payload);
    expect(fetchMock).toHaveBeenCalledWith("/api/best_move", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        model: "advanced",
      }),
      signal: undefined,
    });
  });

  it("throws ApiError with backend message on 400 JSON error responses", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse({ error: "Game is already over" }, 400));
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      fetchBestMove("8/8/8/8/8/8/8/8 w - - 0 1", "intermediate"),
    ).rejects.toEqual(
      expect.objectContaining({
        name: "ApiError",
        status: 400,
        message: "Game is already over",
      }),
    );
  });

  it("falls back to status message on non-JSON error responses", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response("Bad Gateway", { status: 502 }));
    vi.stubGlobal("fetch", fetchMock);

    const err = await healthCheck().catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).status).toBe(502);
    expect((err as ApiError).message).toBe("Request failed with status 502");
  });
});
