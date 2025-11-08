// src/App.jsx
import React, { useState, useRef } from "react";
import CakeScene from "./CakeScene.jsx";
import useBlowDetector from "./useBlowDetector.js";

// 🎈 Floating Balloons Background (intro screen)
function BalloonLayer() {
  const balloons = [
    { x: "5%", size: "140px", color: "#ff5f8e", duration: "14s", delay: "0s" },
    { x: "12%", size: "110px", color: "#ff9f40", duration: "15s", delay: "-2s" },
    { x: "20%", size: "130px", color: "#ffd93d", duration: "16s", delay: "-4s" },
    { x: "30%", size: "150px", color: "#3ddc97", duration: "18s", delay: "-6s" },
    { x: "40%", size: "125px", color: "#38b6ff", duration: "15s", delay: "-8s" },
    { x: "50%", size: "135px", color: "#845ec2", duration: "17s", delay: "-10s" },
    { x: "60%", size: "115px", color: "#ff6f91", duration: "14s", delay: "-3s" },
    { x: "70%", size: "155px", color: "#ffc75f", duration: "19s", delay: "-7s" },
    { x: "80%", size: "130px", color: "#00c9a7", duration: "15s", delay: "-9s" },
    { x: "90%", size: "140px", color: "#c34a36", duration: "17s", delay: "-5s" },
    { x: "95%", size: "120px", color: "#f9f871", duration: "13s", delay: "-1s" },
  ];

  return (
    <div className="balloon-layer">
      {balloons.map((b, i) => (
        <div
          key={i}
          className="balloon"
          style={{
            "--balloon-x": b.x,
            "--balloon-size": b.size,
            "--balloon-color": b.color,
            "--balloon-duration": b.duration,
            "--balloon-delay": b.delay,
          }}
        >
          <div className="balloon-knot" />
          <div className="balloon-string" />
        </div>
      ))}
    </div>
  );
}

// 🎤 Mic permission + zoom hint balloon (bottom center)
function MicHintBalloon() {
  return (
    <div className="mic-balloon">
      <div className="mic-balloon-bubble">
        🎤 If blowing doesn&apos;t work,
        <br />
        please allow microphone
        <br />
        permission in your browser
        <br />
        and zoom in a little on the cake
        <br />
        (mouse wheel or pinch) 🔍
      </div>
      <div className="mic-balloon-tail" />
    </div>
  );
}

export default function App() {
  const [started, setStarted] = useState(false);
  const [showCandle, setShowCandle] = useState(false);
  const [candleOff, setCandleOff] = useState(false);
  const audioRef = useRef(null);

  // Mic only listens when: started + candle visible + not blown yet
  useBlowDetector({
    enabled: started && showCandle && !candleOff,
    onBlow: () => {
      console.log("onBlow called");
      setCandleOff(true);
      if (audioRef.current) {
        audioRef.current.volume = 0.3;
      }
    },
  });

  const handleStart = () => {
    setStarted(true);

    // Play birthday song (must be triggered by user click)
    if (!audioRef.current) {
      const audio = new Audio("/hbd.mp3");
      audio.loop = true;
      audio.volume = 0.7;
      audio
        .play()
        .catch((err) => {
          console.warn("Autoplay blocked:", err);
        });
      audioRef.current = audio;
    }
  };

  const handleShowCandle = () => {
    setShowCandle(true);
    setCandleOff(false); // reset candle flame if they click again
  };

  return (
    <div className="app-root">
      {/* Intro screen */}
      {!started && (
        <div className="intro-screen">
          <BalloonLayer />

          <div className="intro-card">
            <h1>🎉 Happy Birthday! 🎉</h1>
            <p>
              I made this little 3D surprise just for you.
              <br />
              Click the button to see your cake ✨
            </p>
            <button className="intro-button" onClick={handleStart}>
              Show my birthday cake 🎂
            </button>
          </div>
        </div>
      )}

      {/* 3D cake scene */}
      {started && (
        <div className="scene-wrapper">
          <CakeScene candleOff={candleOff} showCandle={showCandle} />

          {/* Mic + zoom info balloon – only when candle is lit */}
          {showCandle && !candleOff && <MicHintBalloon />}

          {/* Bottom hint text */}
          <div className="hint-overlay">
            {!showCandle && (
              <>🕯️ Click &quot;Light the candle&quot; to add a candle on the cake.</>
            )}
            {showCandle && !candleOff && (
              <>
                💨 Try blowing towards the mic to blow out the candle.
                <br />
                Make sure the mic is allowed and zoom in a bit on the top of the cake.
              </>
            )}
            {showCandle && candleOff && (
              <>🕯️ La bougie est éteinte, fais un vœu ✨</>
            )}
          </div>

          {/* Controls (button to show candle) */}
          <div className="controls-overlay">
            <button
              className="candle-button"
              onClick={handleShowCandle}
              disabled={showCandle && candleOff}
            >
              {showCandle
                ? candleOff
                  ? "Candle is off 🎉"
                  : "Candle is lit 🕯️"
                : "Light the candle 🕯️"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
