// Supply one adapter for all tests. Leave unconfigured while recordings are pending.
const voicePlayer = createVoicePlayer(CONTENT.paragraphs, passageKey, settings, window.narrationAdapter);
if (voicePlayer) {
  window.addEventListener('pagehide', voicePlayer.stop);
  window.dispatchEvent(new CustomEvent('voice-ready', { detail: voicePlayer }));
}
