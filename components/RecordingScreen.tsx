"use client";

import { useEffect, useRef, useState } from "react";

type RecordingScreenProps = {
  topic: string;
  durationMinutes: number;
  onComplete: (audioBlob: Blob) => void;
};

export default function RecordingScreen({
  topic,
  durationMinutes,
  onComplete,
}: RecordingScreenProps) {
  const [secondsLeft, setSecondsLeft] = useState(durationMinutes * 60);
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // --- Set up mic access, recorder, and waveform on mount ---
  useEffect(() => {
    let isCancelled = false;

    async function setup() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        if (isCancelled) return;
        streamRef.current = stream;

        // --- Recorder setup ---
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;
        chunksRef.current = [];

        recorder.ondataavailable = (event) => {
          if (event.data.size > 0) chunksRef.current.push(event.data);
        };

        recorder.onstop = () => {
          const audioBlob = new Blob(chunksRef.current, {
            type: "audio/webm",
          });
          onComplete(audioBlob);
        };

        recorder.start();

        // --- Waveform setup ---
        const audioContext = new AudioContext();
        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 2048;
        source.connect(analyser);

        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        const canvas = canvasRef.current;
        const canvasCtx = canvas?.getContext("2d");

        function drawWaveform() {
          if (!canvas || !canvasCtx) return;
          animationFrameRef.current = requestAnimationFrame(drawWaveform);
          analyser.getByteTimeDomainData(dataArray);

          canvasCtx.fillStyle = "#000000";
          canvasCtx.fillRect(0, 0, canvas.width, canvas.height);
          canvasCtx.lineWidth = 2;
          canvasCtx.strokeStyle = "#ffffff";
          canvasCtx.beginPath();

          const sliceWidth = canvas.width / bufferLength;
          let x = 0;

          for (let i = 0; i < bufferLength; i++) {
            const v = dataArray[i] / 128.0;
            const y = (v * canvas.height) / 2;
            if (i === 0) canvasCtx.moveTo(x, y);
            else canvasCtx.lineTo(x, y);
            x += sliceWidth;
          }

          canvasCtx.lineTo(canvas.width, canvas.height / 2);
          canvasCtx.stroke();
        }

        drawWaveform();
      } catch (err) {
        setError(
          "Microphone access was denied or unavailable. Please allow mic permission and reload."
        );
      }
    }

    setup();

    return () => {
      isCancelled = true;
      if (animationFrameRef.current)
        cancelAnimationFrame(animationFrameRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, [onComplete]);

  // --- Countdown timer ---
  useEffect(() => {
    if (secondsLeft === 0) {
      mediaRecorderRef.current?.stop();
      return;
    }
    const timerId = setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(timerId);
  }, [secondsLeft]);

  function handleStopEarly() {
    mediaRecorderRef.current?.stop();
  }

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;

  if (error) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center px-6 text-center">
        <p className="text-red-400 max-w-md">{error}</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-8 px-6 text-center">
      <p className="text-2xl max-w-lg">{topic}</p>

      <div className="flex items-center gap-2 text-red-500">
        <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
        <span className="uppercase text-sm tracking-widest">Recording</span>
      </div>

      <p className="text-6xl font-bold tabular-nums">
        {minutes}:{seconds.toString().padStart(2, "0")}
      </p>

      <canvas
        ref={canvasRef}
        width={500}
        height={100}
        className="rounded-lg border border-gray-700"
      />

      <button
        onClick={handleStopEarly}
        className="px-6 py-2 rounded-full border border-white text-white hover:bg-white hover:text-black transition"
      >
        Stop Early
      </button>
    </main>
  );
}