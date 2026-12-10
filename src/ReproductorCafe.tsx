import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';

const PISTA_CAFE =
  'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=lofi-study-112191.mp3';

export function ReproductorCafe() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [reproduciendo, setReproduciendo] = useState<boolean>(false);
  const [volumen, setVolumen] = useState<number>(0.35);
  const [titulo, setTitulo] = useState<string>('Café Alba · Acoustic Lounge');
  const [srcAudio, setSrcAudio] = useState<string>(PISTA_CAFE);
  const [errorAudio, setErrorAudio] = useState<string | null>(null);

  async function alternarPlay() {
    const el = audioRef.current;
    if (!el) return;
    setErrorAudio(null);

    if (reproduciendo) {
      el.pause();
      setReproduciendo(false);
      return;
    }

    try {
      el.volume = volumen;
      await el.play();
      setReproduciendo(true);
    } catch {
      setReproduciendo(false);
      setErrorAudio('Sin señal. Sube un MP3 local.');
    }
  }

  function cambiarVolumen(e: ChangeEvent<HTMLInputElement>) {
    const val = Number(e.target.value);
    if (Number.isNaN(val)) return;
    setVolumen(val);
    if (audioRef.current) audioRef.current.volume = val;
  }

  function subirMp3(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setSrcAudio(URL.createObjectURL(file));
    setTitulo(file.name.replace(/\.[^/.]+$/, ''));
    setErrorAudio(null);
    setReproduciendo(false);
  }

  return (
    <div className="reproductor-cafe" role="region" aria-label="Música ambiental del café">
      <audio
        ref={audioRef}
        src={srcAudio}
        loop
        preload="none"
        onEnded={() => setReproduciendo(false)}
        onError={() => {
          setReproduciendo(false);
          setErrorAudio('No se pudo cargar. Sube un MP3.');
        }}
      />
      <button
        type="button"
        className={`btn-sonido-cafe ${reproduciendo ? 'sonando' : ''}`}
        onClick={alternarPlay}
      >
        {reproduciendo ? '❚❚ Pausar' : '▶ Ambiente'}
      </button>

      <div className="meta-pista-cafe">
        <span className="nombre-pista-cafe">{titulo}</span>
        {errorAudio ? (
          <span className="aviso-error-cafe">{errorAudio}</span>
        ) : (
          <span className="estado-pista-cafe">{reproduciendo ? 'Sonando en sala' : 'Silencio / Listo'}</span>
        )}
      </div>

      <input
        type="range"
        min="0"
        max="1"
        step="0.05"
        value={volumen}
        onChange={cambiarVolumen}
        aria-label="Volumen ambiental"
        className="slider-cafe"
      />

      <label className="btn-subir-mp3" title="Cargar archivo MP3 desde tu equipo">
        MP3
        <input type="file" accept="audio/*" onChange={subirMp3} hidden />
      </label>
    </div>
  );
}