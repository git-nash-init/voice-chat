"use client";

import { PipecatClient } from "@pipecat-ai/client-js";
import {
  PipecatClientAudio,
  PipecatClientProvider,
  usePipecatClient,
  usePipecatClientMicControl,
  usePipecatClientTransportState,
} from "@pipecat-ai/client-react";
import { SmallWebRTCTransport } from "@pipecat-ai/small-webrtc-transport";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { appendMessageAction, createConversationAction, endConversationAction } from "./actions";

// Points at the Stage 6 voice spike server (stage6_voice_spike/bot.py), which is the
// only backend proven to work end-to-end so far (see STAGE6_NOTES.md). This is NOT
// production infrastructure -- it's this dev machine, running locally. Overridable so
// a real backend can be swapped in later without touching this page.
const BOT_SERVER_URL =
  process.env.NEXT_PUBLIC_VOICE_BOT_URL ?? "http://localhost:7860";

type TurnState = "idle" | "user" | "thinking" | "bot";

function formatDuration(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const s = (totalSeconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function useCallDuration(active: boolean) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!active) {
      // Resetting the timer when the call ends is the intended behavior here
      // (React's documented "resetting state on prop change" case), not state
      // syncing the lint rule is meant to catch.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSeconds(0);
      return;
    }
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [active]);
  return seconds;
}

function ThinkingDots() {
  return (
    <span className="inline-flex gap-1 align-middle">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold-soft"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </span>
  );
}

function CallScreen({
  characterName,
  turnState,
  errorMessage,
  onConnectClicked,
  demo = false,
}: {
  characterName: string;
  turnState: TurnState;
  errorMessage: string | null;
  onConnectClicked: () => void;
  demo?: boolean;
}) {
  const client = usePipecatClient();
  const transportState = usePipecatClientTransportState();
  const { isMicEnabled, enableMic } = usePipecatClientMicControl();

  const connected = transportState === "ready" || transportState === "connected";
  const ringing =
    transportState === "connecting" || transportState === "authenticating";
  const botSpeaking = turnState === "bot";
  const duration = useCallDuration(connected);

  const handleDisconnect = async () => {
    await client?.disconnect();
  };

  const statusLine = connected
    ? turnState === "bot"
      ? "Speaking..."
      : turnState === "thinking"
        ? "Thinking"
        : "Listening..."
    : ringing
      ? "Calling..."
      : "Sweet, caring, calm";

  return (
    <main className="flex min-h-screen flex-col bg-ember-900 text-paper">
      <div className="flex items-center justify-between px-6 py-4">
        <Link href="/dashboard" className="text-sm text-gold-soft transition hover:text-paper">
          &larr; Back
        </Link>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            connected
              ? "bg-green-900/40 text-green-300"
              : ringing
                ? "bg-amber-900/40 text-amber-300"
                : transportState === "error"
                  ? "bg-red-900/40 text-red-300"
                  : "bg-ember-700 text-gold-soft"
          }`}
        >
          {connected
            ? "Connected"
            : ringing
              ? "Ringing..."
              : transportState === "error"
                ? "Connection error"
                : "Not connected"}
        </span>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="relative flex h-40 w-40 items-center justify-center">
          {ringing && (
            <>
              <span className="absolute inset-0 animate-ping rounded-full bg-accent/30" />
              <span
                className="absolute inset-0 animate-ping rounded-full bg-accent/20"
                style={{ animationDelay: "0.3s" }}
              />
            </>
          )}
          <div
            className={`jaali-bg relative flex h-40 w-40 items-center justify-center rounded-full border-2 transition-shadow ${
              botSpeaking
                ? "border-accent shadow-[0_0_40px_rgba(217,123,63,0.5)]"
                : ringing
                  ? "border-accent/60"
                  : "border-gold/20"
            }`}
          >
            <span className="font-display text-3xl">{characterName[0]}</span>
          </div>
        </div>
        <h1 className="mt-6 font-display text-2xl">{characterName}</h1>
        <p className="mt-1 flex min-h-5 items-center justify-center gap-2 text-sm text-gold-soft">
          {statusLine}
          {turnState === "thinking" && <ThinkingDots />}
        </p>

        {connected && (
          <p className="mt-4 font-mono text-lg text-gold-soft">
            {formatDuration(duration)}
          </p>
        )}

        {errorMessage && (
          <p className="mt-4 max-w-sm text-sm text-red-300">{errorMessage}</p>
        )}

        {demo && (
          <p className="mt-6 max-w-sm rounded-xl border border-gold/20 px-4 py-3 text-sm text-gold">
            Demo: live voice calls need the voice server, which is not part of
            this hosted demo.
          </p>
        )}

        <div className="mt-10 flex items-center gap-4">
          {!connected && !ringing && (
            <button
              type="button"
              onClick={onConnectClicked}
              disabled={demo}
              className="rounded-full bg-accent px-8 py-3 font-medium text-paper transition hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-accent"
            >
              Start call
            </button>
          )}
          {ringing && (
            <button
              type="button"
              disabled
              className="rounded-full bg-ember-700 px-8 py-3 font-medium text-gold-soft"
            >
              Calling {characterName}...
            </button>
          )}
          {connected && (
            <>
              <button
                type="button"
                onClick={() => enableMic(!isMicEnabled)}
                className="rounded-full border border-gold/30 px-6 py-3 font-medium transition hover:bg-ember-800"
              >
                {isMicEnabled ? "Mute" : "Unmute"}
              </button>
              <button
                type="button"
                onClick={handleDisconnect}
                className="rounded-full bg-red-700 px-6 py-3 font-medium text-paper transition hover:bg-red-600"
              >
                End call
              </button>
            </>
          )}
        </div>
      </div>

      {!demo && (
        <div className="px-6 pb-8 text-center text-xs text-gold-soft/60">
          <p>
            You&apos;re talking to an AI, not a person. This demo runs on this dev
            machine only -- not a production service.
          </p>
          <p className="mt-1">
            &quot;Thinking&quot; can take a while on this hardware (measured, see
            STAGE5_NOTES.md in the repo) -- it hasn&apos;t frozen, it&apos;s just slow.
          </p>
        </div>
      )}

      {!demo && <PipecatClientAudio />}
    </main>
  );
}

export function CallClient({
  characterSlug,
  characterName,
  demo = false,
}: {
  characterSlug: string;
  characterName: string;
  demo?: boolean;
}) {
  const [turnState, setTurnState] = useState<TurnState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // WebRTC APIs don't exist during server-side rendering -- constructing the
  // transport/client must be deferred to a browser-only effect, not done inline
  // during render (which runs on the server even for a "use client" page's first
  // pass), or it throws "WebRTC not supported or suppressed".
  const [client, setClient] = useState<PipecatClient | null>(null);

  // Refs, not state: read inside callbacks defined once at client-construction
  // time, so they must always see the latest value rather than a stale closure.
  const conversationIdRef = useRef<string | null>(null);
  const connectedAtRef = useRef<number | null>(null);

  useEffect(() => {
    if (demo) return;
    const pcClient = new PipecatClient({
      transport: new SmallWebRTCTransport(),
      enableMic: true,
      enableCam: false,
      callbacks: {
        onUserStartedSpeaking: () => setTurnState("user"),
        onUserStoppedSpeaking: () => setTurnState("thinking"),
        onBotStartedSpeaking: () => setTurnState("bot"),
        onBotStoppedSpeaking: () => setTurnState("idle"),
        // RTVI transcript forwarding is already on by default on the bot.py
        // side (Pipecat's PipelineTask auto-enables it when no `bridged`
        // transport is set) -- no server-side change needed, just subscribing
        // here. Skip interim transcriptions; only persist the final text.
        onUserInput: (data) => {
          if (!data.final || !conversationIdRef.current) return;
          appendMessageAction(conversationIdRef.current, "user", data.text);
        },
        // Only persist a bot segment once it's fully spoken (spoken_status
        // "completed") -- a segment interrupted mid-way by barge-in never
        // reaches "completed" and is correctly left unrecorded, rather than
        // guessing at a partial transcript.
        onBotOutput: (data) => {
          if (data.spoken_status !== "completed" || !conversationIdRef.current) return;
          appendMessageAction(conversationIdRef.current, "assistant", data.text, true);
        },
        onError: (message) => {
          const text =
            typeof message === "string"
              ? message
              : (message as { data?: { error?: string } })?.data?.error;
          setErrorMessage(
            text || "Connection error -- is the voice server running?"
          );
        },
        onDisconnected: () => {
          setTurnState("idle");
          const conversationId = conversationIdRef.current;
          const startedAt = connectedAtRef.current;
          if (conversationId && startedAt) {
            const durationSeconds = Math.round((Date.now() - startedAt) / 1000);
            endConversationAction(conversationId, durationSeconds);
          }
          conversationIdRef.current = null;
          connectedAtRef.current = null;
        },
      },
    });
    // WebRTC objects can only be constructed in the browser (see the comment on
    // this effect above), so this is a one-time external-system initialization,
    // not state the component could derive during render.
    setClient(pcClient);
    return () => {
      pcClient.disconnect().catch(() => {});
    };
  }, [demo]);

  const handleConnectClicked = async () => {
    if (!client) return;
    const result = await createConversationAction(characterSlug);
    if (result.error || !result.conversationId) {
      setErrorMessage(result.error || "Couldn't start a conversation record.");
      return;
    }
    conversationIdRef.current = result.conversationId;
    connectedAtRef.current = Date.now();
    await client.connect({ connection_url: `${BOT_SERVER_URL}/api/offer` });
  };

  // Demo mode (web/src/lib/demo.ts): there is no voice server to reach, so no
  // client is ever constructed and the microphone is never requested. Outside
  // a PipecatClientProvider the hooks in CallScreen report their idle defaults.
  if (demo) {
    return (
      <CallScreen
        characterName={characterName}
        turnState="idle"
        errorMessage={null}
        onConnectClicked={() => {}}
        demo
      />
    );
  }

  if (!client) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-ember-900 text-gold-soft">
        Loading...
      </main>
    );
  }

  return (
    <PipecatClientProvider client={client}>
      <CallScreen
        characterName={characterName}
        turnState={turnState}
        errorMessage={errorMessage}
        onConnectClicked={handleConnectClicked}
      />
    </PipecatClientProvider>
  );
}
