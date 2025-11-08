// src/useBlowDetector.js
import { useEffect, useRef } from "react";

export default function useBlowDetector({ enabled, onBlow }) {
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const dataArrayRef = useRef(null);
  const rafRef = useRef(null);
  const streamRef = useRef(null);
  const hasBlownRef = useRef(false);

  useEffect(() => {
    if (!enabled) {
      cleanup();
      return;
    }

    hasBlownRef.current = false;

    async function start() {
      try {
        // Ask for mic access
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;

        const AC = window.AudioContext || window.webkitAudioContext;
        const ctx = new AC();
        audioContextRef.current = ctx;

        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        analyserRef.current = analyser;

        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        dataArrayRef.current = dataArray;

        source.connect(analyser);

        // 🔥 very sensitive threshold
        const THRESHOLD = 10; // try 10, lower => more sensitive
        const MIN_DURATION = 120; // ms of loud sound

        let aboveSince = null;

        function tick() {
          if (!analyserRef.current || !dataArrayRef.current) return;

          analyserRef.current.getByteTimeDomainData(dataArrayRef.current);

          let sum = 0;
          for (let i = 0; i < dataArrayRef.current.length; i++) {
            const v = dataArrayRef.current[i] - 128;
            sum += v * v;
          }
          const rms = Math.sqrt(sum / dataArrayRef.current.length);
          const volume = rms * 4;

          // 👀 uncomment to see numbers in the console
          // console.log("volume", volume);

          const now = performance.now();

          if (volume > THRESHOLD) {
            if (aboveSince == null) {
              aboveSince = now;
            } else if (!hasBlownRef.current && now - aboveSince > MIN_DURATION) {
              hasBlownRef.current = true;
              console.log("💨 Blow detected!");
              if (onBlow) onBlow();
            }
          } else {
            aboveSince = null;
          }

          rafRef.current = requestAnimationFrame(tick);
        }

        tick();
      } catch (err) {
        console.error("Mic error / permission issue:", err);
      }
    }

    function cleanup() {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    }

    start();

    return () => {
      cleanup();
    };
  }, [enabled, onBlow]);
}
