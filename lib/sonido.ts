/** Aviso sonoro corto (dos notas suaves) sin archivos de audio. Solo suena si el navegador ya permite audio. */
let audio: AudioContext | null = null

/** Llamar dentro de un clic de la persona: así el navegador permite el sonido después. */
export function prepararSonido() {
  try {
    audio ??= new AudioContext()
    if (audio.state === "suspended") void audio.resume()
  } catch {}
}

export function sonar() {
  try {
    if (!audio || audio.state !== "running") return
    const t0 = audio.currentTime
    for (const [i, f] of [660, 880].entries()) {
      const o = audio.createOscillator()
      const g = audio.createGain()
      o.type = "sine"
      o.frequency.value = f
      g.gain.setValueAtTime(0.0001, t0 + i * 0.12)
      g.gain.exponentialRampToValueAtTime(0.12, t0 + i * 0.12 + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.12 + 0.18)
      o.connect(g).connect(audio.destination)
      o.start(t0 + i * 0.12)
      o.stop(t0 + i * 0.12 + 0.2)
    }
  } catch {}
}
