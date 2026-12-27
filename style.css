* { margin: 0; padding: 0; box-sizing: border-box; }

html, body {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #0d0612;
  font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
  -webkit-tap-highlight-color: transparent;
}

#c {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  z-index: 1;
}

.content {
  position: fixed;
  inset: 0;
  z-index: 5;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 24px;
  pointer-events: none;
}

.hearts-top {
  color: #ff8fb8;
  font-size: 1.1rem;
  letter-spacing: 10px;
  margin-bottom: 12px;
  opacity: 0;
  animation: fadeUp 1.2s ease 0.3s forwards;
}

h1 {
  font-size: clamp(1.6rem, 6vw, 2.2rem);
  font-weight: 700;
  background: linear-gradient(90deg, #ffb6d0, #ff6b9d, #ffb6d0);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  letter-spacing: 1px;
  opacity: 0;
  animation: fadeUp 1.2s ease 0.5s forwards;
}

.love {
  margin-top: 14px;
  font-size: clamp(1.15rem, 4.5vw, 1.45rem);
  color: #ff9ec0;
  font-weight: 600;
  opacity: 0;
  animation: fadeUp 1.2s ease 0.8s forwards, pulse 2.8s ease 2s infinite;
}

.message {
  margin-top: 22px;
  font-size: 0.95rem;
  line-height: 1.55;
  color: rgba(255, 210, 230, 0.75);
  opacity: 0;
  animation: fadeUp 1.2s ease 1.2s forwards;
}

.hearts-bottom {
  margin-top: 28px;
  font-size: 1.8rem;
  opacity: 0;
  animation: fadeUp 1.2s ease 1.5s forwards, heartbeat 1.6s ease 2.5s infinite;
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50%      { transform: scale(1.04); }
}

@keyframes heartbeat {
  0%, 100% { transform: scale(1); }
  15%      { transform: scale(1.2); }
  30%      { transform: scale(1); }
  45%      { transform: scale(1.15); }
  60%      { transform: scale(1); }
}

.close-btn {
  position: fixed;
  top: 14px;
  right: 14px;
  z-index: 20;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  background: rgba(255,255,255,0.08);
  color: #ffb0d0;
  font-size: 16px;
  cursor: pointer;
  backdrop-filter: blur(6px);
}
.close-btn:active { background: rgba(255,107,157,0.25); }
