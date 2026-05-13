<template>
  <div class="victory-screen">
    <!-- Matrix rain canvas -->
    <canvas ref="canvasRef" class="matrix-rain"></canvas>

    <!-- Particles -->
    <div class="particles">
      <span
        v-for="p in particles"
        :key="p.id"
        class="particle"
        :style="p.style"
      >{{ p.char }}</span>
    </div>

    <!-- Main card -->
    <div class="victory-card" :class="{ visible: cardVisible }">
      <!-- Trophy -->
      <div class="trophy-wrap">
        <div class="trophy-glow"></div>
        <div class="trophy">🏆</div>
      </div>

      <div class="badge">MISSÃO COMPLETA</div>
      <h1 class="title">
        <span class="title-line">Mestre</span>
        <span class="title-highlight">SQL</span>
      </h1>

      <!-- Dialogs -->
      <div class="dialogs">
        <div class="dialog-bubble ana" :class="{ show: showAna }">
          <div class="dialog-avatar">
            <span class="avatar-icon">👩‍🏫</span>
            <span class="avatar-name">Profª Ana</span>
          </div>
          <p class="dialog-text">{{ anaText }}<span v-if="anaTyping" class="cursor">▋</span></p>
        </div>

        <div class="dialog-bubble moreira" :class="{ show: showMoreira }">
          <div class="dialog-avatar">
            <span class="avatar-icon">👨‍💼</span>
            <span class="avatar-name">Sr. Moreira</span>
          </div>
          <p class="dialog-text">{{ moreiraTex }}<span v-if="moreiraTyping" class="cursor">▋</span></p>
        </div>
      </div>

      <!-- Stats -->
      <div class="stats" :class="{ show: showStats }">
        <div class="stat-item">
          <span class="stat-val">7</span>
          <span class="stat-label">Mundos</span>
        </div>
        <div class="stat-sep">×</div>
        <div class="stat-item">
          <span class="stat-val">35</span>
          <span class="stat-label">Fases</span>
        </div>
        <div class="stat-sep">=</div>
        <div class="stat-item">
          <span class="stat-val gold">∞</span>
          <span class="stat-label">SQL Power</span>
        </div>
      </div>

      <!-- Thank you -->
      <p class="thanks" :class="{ show: showStats }">
        Obrigado por jogar <strong>SQL Quest</strong>!
      </p>

      <!-- Action buttons -->
      <div class="actions" :class="{ show: showStats }">
        <button class="btn-replay" @click="playAgain">
          ↺ Jogar Novamente
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const canvasRef = ref(null)

const cardVisible = ref(false)
const showAna = ref(false)
const showMoreira = ref(false)
const showStats = ref(false)
const anaText = ref('')
const moreiraTex = ref('')
const anaTyping = ref(false)
const moreiraTyping = ref(false)

const ANA_FULL = 'Você completou todos os 7 mundos! De SELECT a JOINs complexos, seus conhecimentos em SQL agora são sólidos. Você é um verdadeiro Mestre SQL — tenho muito orgulho de você!'
const MOREIRA_FULL = 'Extraordinário! O estoque do Mercado Moreira nunca esteve tão organizado. Você salvou nossa empresa e ainda aprendeu SQL do zero. Parabéns — você está oficialmente contratado como DBA chefe!'

// SQL-themed particle characters
const SQL_CHARS = 'SELECT FROM WHERE INSERT UPDATE DELETE JOIN ORDER GROUP BY HAVING * > < = ; , ( )'.split(' ')
const particles = ref([])

let matrixInterval = null
let rafId = null

// --- Matrix rain ---
function initMatrix() {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight

  const cols = Math.floor(canvas.width / 20)
  const drops = Array(cols).fill(1)

  function draw() {
    ctx.fillStyle = 'rgba(1, 4, 9, 0.05)'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#0f4f1a'
    ctx.font = '14px monospace'
    for (let i = 0; i < drops.length; i++) {
      const char = String.fromCharCode(0x30a0 + Math.random() * 96)
      ctx.fillText(char, i * 20, drops[i] * 20)
      if (drops[i] * 20 > canvas.height && Math.random() > 0.975) drops[i] = 0
      drops[i]++
    }
  }

  matrixInterval = setInterval(draw, 50)
}

// --- Floating SQL particles ---
function spawnParticles() {
  const list = []
  for (let i = 0; i < 18; i++) {
    list.push({
      id: i,
      char: SQL_CHARS[Math.floor(Math.random() * SQL_CHARS.length)],
      style: {
        left: Math.random() * 100 + 'vw',
        animationDelay: (Math.random() * 6) + 's',
        animationDuration: (8 + Math.random() * 10) + 's',
        fontSize: (0.7 + Math.random() * 0.6) + 'rem',
        opacity: 0.12 + Math.random() * 0.2,
        color: Math.random() > 0.5 ? '#58a6ff' : '#3fb950',
      }
    })
  }
  particles.value = list
}

// --- Typewriter ---
function typewrite(fullText, target, typingFlag, cb) {
  typingFlag.value = true
  let i = 0
  const step = () => {
    if (i <= fullText.length) {
      target.value = fullText.slice(0, i)
      i++
      rafId = setTimeout(step, 28)
    } else {
      typingFlag.value = false
      cb && cb()
    }
  }
  step()
}

// --- Sequence ---
function runSequence() {
  setTimeout(() => { cardVisible.value = true }, 200)
  setTimeout(() => {
    showAna.value = true
    typewrite(ANA_FULL, anaText, anaTyping, () => {
      setTimeout(() => {
        showMoreira.value = true
        typewrite(MOREIRA_FULL, moreiraTex, moreiraTyping, () => {
          setTimeout(() => { showStats.value = true }, 400)
        })
      }, 600)
    })
  }, 900)
}

function playAgain() {
  try {
    localStorage.removeItem('sql-quest-progress')
  } catch { /* ignore */ }
  router.push('/')
}

function onResize() {
  if (canvasRef.value) {
    canvasRef.value.width = window.innerWidth
    canvasRef.value.height = window.innerHeight
  }
}

onMounted(() => {
  spawnParticles()
  initMatrix()
  runSequence()
  window.addEventListener('resize', onResize)
})

onUnmounted(() => {
  clearInterval(matrixInterval)
  clearTimeout(rafId)
  window.removeEventListener('resize', onResize)
})
</script>

<style scoped>
.victory-screen {
  position: fixed;
  inset: 0;
  background: #010409;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  font-family: 'Courier New', monospace;
}

.matrix-rain {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.6;
}

/* Floating SQL words */
.particles {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.particle {
  position: absolute;
  bottom: -2rem;
  font-family: 'Courier New', monospace;
  font-weight: 700;
  animation: floatUp linear infinite;
  white-space: nowrap;
}

@keyframes floatUp {
  0%   { transform: translateY(0) rotate(0deg); opacity: 0; }
  10%  { opacity: 1; }
  90%  { opacity: 0.8; }
  100% { transform: translateY(-110vh) rotate(20deg); opacity: 0; }
}

/* Card */
.victory-card {
  position: relative;
  z-index: 10;
  background: rgba(13, 17, 23, 0.92);
  border: 1px solid #30363d;
  border-radius: 16px;
  padding: 2.5rem 2rem;
  max-width: 560px;
  width: calc(100% - 2rem);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
  backdrop-filter: blur(12px);
  box-shadow: 0 0 60px rgba(88, 166, 255, 0.08), 0 0 120px rgba(63, 185, 80, 0.05);
  opacity: 0;
  transform: translateY(30px) scale(0.97);
  transition: opacity 0.6s ease, transform 0.6s ease;
}

.victory-card.visible {
  opacity: 1;
  transform: translateY(0) scale(1);
}

/* Trophy */
.trophy-wrap {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.trophy-glow {
  position: absolute;
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(210, 153, 34, 0.4) 0%, transparent 70%);
  animation: trophyPulse 2s ease-in-out infinite;
}

.trophy {
  font-size: 3.5rem;
  animation: trophyBounce 1s ease-out 0.8s both;
  filter: drop-shadow(0 0 16px rgba(210, 153, 34, 0.7));
}

@keyframes trophyBounce {
  0%   { transform: scale(0) rotate(-20deg); opacity: 0; }
  60%  { transform: scale(1.2) rotate(5deg); }
  80%  { transform: scale(0.95) rotate(-2deg); }
  100% { transform: scale(1) rotate(0deg); opacity: 1; }
}

@keyframes trophyPulse {
  0%, 100% { transform: scale(1); opacity: 0.6; }
  50%       { transform: scale(1.3); opacity: 1; }
}

/* Badge */
.badge {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  color: #d29922;
  background: rgba(210, 153, 34, 0.1);
  border: 1px solid rgba(210, 153, 34, 0.3);
  border-radius: 20px;
  padding: 0.2rem 0.9rem;
  text-transform: uppercase;
}

/* Title */
.title {
  margin: 0;
  display: flex;
  gap: 0.5rem;
  align-items: baseline;
  font-size: 2.2rem;
  font-weight: 900;
  line-height: 1;
}

.title-line {
  color: #c9d1d9;
  letter-spacing: -0.02em;
}

.title-highlight {
  color: #58a6ff;
  text-shadow: 0 0 20px rgba(88, 166, 255, 0.6);
  animation: titleGlow 3s ease-in-out infinite alternate;
}

@keyframes titleGlow {
  from { text-shadow: 0 0 12px rgba(88, 166, 255, 0.4); }
  to   { text-shadow: 0 0 28px rgba(88, 166, 255, 0.9), 0 0 50px rgba(88, 166, 255, 0.3); }
}

/* Dialog bubbles */
.dialogs {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.dialog-bubble {
  display: flex;
  gap: 0.75rem;
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 10px;
  padding: 0.85rem 1rem;
  opacity: 0;
  transform: translateX(-12px);
  transition: opacity 0.4s ease, transform 0.4s ease;
}

.dialog-bubble.show {
  opacity: 1;
  transform: translateX(0);
}

.dialog-bubble.ana {
  border-left: 3px solid #58a6ff;
}

.dialog-bubble.moreira {
  border-left: 3px solid #3fb950;
}

.dialog-avatar {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.15rem;
  flex-shrink: 0;
  min-width: 44px;
}

.avatar-icon { font-size: 1.5rem; }

.avatar-name {
  font-size: 0.6rem;
  color: #8b949e;
  text-align: center;
  white-space: nowrap;
}

.dialog-text {
  margin: 0;
  font-size: 0.82rem;
  line-height: 1.55;
  color: #c9d1d9;
  min-height: 1.2rem;
}

.cursor {
  display: inline-block;
  animation: blink 0.7s step-end infinite;
  color: #58a6ff;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0; }
}

/* Stats */
.stats {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 10px;
  padding: 0.85rem 1.5rem;
  opacity: 0;
  transform: translateY(10px);
  transition: opacity 0.5s ease 0.1s, transform 0.5s ease 0.1s;
}

.stats.show {
  opacity: 1;
  transform: translateY(0);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
}

.stat-val {
  font-size: 1.6rem;
  font-weight: 900;
  color: #58a6ff;
  line-height: 1;
}

.stat-val.gold {
  color: #d29922;
  text-shadow: 0 0 12px rgba(210, 153, 34, 0.5);
}

.stat-label {
  font-size: 0.65rem;
  color: #8b949e;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.stat-sep {
  color: #30363d;
  font-size: 1.2rem;
  font-weight: 300;
}

/* Thanks */
.thanks {
  margin: 0;
  font-size: 0.88rem;
  color: #8b949e;
  text-align: center;
  opacity: 0;
  transition: opacity 0.5s ease 0.3s;
}

.thanks.show { opacity: 1; }

.thanks strong { color: #c9d1d9; }

/* Actions */
.actions {
  opacity: 0;
  transform: translateY(8px);
  transition: opacity 0.5s ease 0.5s, transform 0.5s ease 0.5s;
}

.actions.show {
  opacity: 1;
  transform: translateY(0);
}

.btn-replay {
  background: linear-gradient(135deg, #1f6feb 0%, #388bfd 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 0.7rem 2.2rem;
  cursor: pointer;
  font-size: 0.95rem;
  font-weight: 700;
  font-family: 'Courier New', monospace;
  letter-spacing: 0.04em;
  transition: transform 0.15s, box-shadow 0.15s;
  box-shadow: 0 0 20px rgba(31, 111, 235, 0.35);
}

.btn-replay:hover {
  transform: translateY(-2px);
  box-shadow: 0 0 30px rgba(31, 111, 235, 0.55);
}

.btn-replay:active { transform: translateY(0); }

@media (max-width: 480px) {
  .victory-card { padding: 1.75rem 1.25rem; gap: 1rem; }
  .title { font-size: 1.7rem; }
  .trophy { font-size: 2.8rem; }
  .stats { gap: 0.75rem; padding: 0.7rem 1rem; }
  .stat-val { font-size: 1.3rem; }
}
</style>
