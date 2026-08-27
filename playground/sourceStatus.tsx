import {
  useMicrophoneSource,
  useRecordedAudioSource,
  type MicrophoneSource,
  type RecordedAudioSource,
} from "waveform-component";

export function MicrophoneControl({
  onDisconnect,
  onReconnect,
  source,
}: {
  readonly onDisconnect: () => void;
  readonly onReconnect: () => void;
  readonly source: MicrophoneSource;
}) {
  const snapshot = useMicrophoneSource(source);
  const canReconnect =
    snapshot.state === "denied" ||
    snapshot.state === "ended" ||
    snapshot.state === "unavailable" ||
    snapshot.state === "error";
  const recovery =
    snapshot.state === "denied"
      ? "Permission denied. Allow microphone access in the browser, then reconnect."
      : snapshot.state === "unavailable"
        ? "No usable microphone. Check the device, then reconnect."
        : snapshot.state === "ended"
          ? "Microphone disconnected. Check the device, then reconnect."
          : snapshot.state === "muted"
            ? "The microphone input is muted. Unmute the device to continue."
            : snapshot.state === "requesting"
              ? "Requesting permission…"
              : snapshot.error?.message;
  return (
    <div className="microphone-control">
      <div role="status" aria-label="Microphone status" aria-live="polite">
        <span className="microphone-dot" data-state={snapshot.state} aria-hidden="true" />
        Microphone · {snapshot.state}
      </div>
      {recovery ? <p>{recovery}</p> : null}
      {canReconnect ? (
        <button type="button" className="source-action" onClick={onReconnect}>
          Reconnect microphone
        </button>
      ) : null}
      <button type="button" className="source-action" onClick={onDisconnect}>
        Disconnect microphone
      </button>
    </div>
  );
}

export function RecordedSourceStatus({ source }: { readonly source: RecordedAudioSource }) {
  const transport = useRecordedAudioSource(source);
  const label =
    transport.state === "loading"
      ? `Decoding ${transport.name}…`
      : transport.state === "error"
        ? `${transport.name} could not be decoded. Choose the file again or use demo.`
        : `${transport.name} is ready. Played locally.`;
  return (
    <p className="control-note" role="status" aria-live="polite">
      {label}
    </p>
  );
}
