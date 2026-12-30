// Share the output device on mobile. Each player still owns its sources and gain.
let output: AudioContext | undefined;

export function playbackContext() {
  if (!output || output.state === 'closed') {
    output = new AudioContext({ latencyHint: 'interactive' });
  }
  return output;
}
