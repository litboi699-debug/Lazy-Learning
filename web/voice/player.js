// The adapter owns audio. The reader supplies text and stable, zero-based source positions.
function createVoicePlayer(source, key, settings, adapter) {
  if (!settings.voice.enabled || settings.mode === 'exam' || !adapter) return null;
  let generation = 0;

  function stop() {
    generation++;
    adapter.stop();
  }

  async function start(paragraph, sentence = 0) {
    const lines = source[paragraph];
    if (!lines || !Number.isInteger(sentence) || sentence < 0 || sentence >= lines.length) return;
    stop();
    const current = generation;
    for (let i = sentence; i < lines.length && generation === current; i++) {
      try {
        await adapter.play({key, paragraph, sentence:i, text:lines[i], rate:settings.voice.rate});
      } catch (error) {
        if (generation === current) throw error;
        return;
      }
    }
  }
  return {start, stop};
}
