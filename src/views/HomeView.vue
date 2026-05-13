<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const showContent = ref(false)
const showButton = ref(false)
const bootLines = ref([])

const lines = [
  'SQL_QUEST.EXE v1.0.0',
  'Inicializando banco de dados...',
  'Tabelas carregadas: produtos, funcionarios, fornecedores, movimentacoes',
  'DICA: durante o jogo, clique em "Tabelas" no painel esquerdo para ver colunas e tipos.',
  'Bem-vindo, estagiário.',
]

onMounted(async () => {
  for (let i = 0; i < lines.length; i++) {
    await delay(380)
    bootLines.value.push(lines[i])
  }
  await delay(500)
  showContent.value = true
  await delay(800)
  showButton.value = true

  window.addEventListener('keydown', onKeydown)
})

function onKeydown(e) {
  if (e.key === 'Enter' && showButton.value) {
    window.removeEventListener('keydown', onKeydown)
    jogar()
  }
}

function delay(ms) {
  return new Promise(r => setTimeout(r, ms))
}

function jogar() {
  router.push('/game')
}
</script>

<template>
  <div class="screen">
    <div class="scanlines" />
    <div class="noise" />

    <div class="boot-log" :class="{ hidden: showContent }">
      <p v-for="(line, i) in bootLines" :key="i" class="boot-line">
        <span class="prompt">&gt;</span> {{ line }}
      </p>
      <span v-if="!showContent" class="cursor">_</span>
    </div>

    <Transition name="fade-up">
      <div v-if="showContent" class="hero">
        <div class="badge">
          <span>FATEC ESTÁGIO SIM. v1.0</span>
        </div>

        <h1 class="title">
          <span class="title-sql">SQL</span>
          <span class="title-quest">QUEST</span>
        </h1>

        <p class="tagline">
          Aprenda SQL resolvendo os problemas reais do
          <em>Mercado Pirapora</em> — um estagiário, um banco de dados e um gerente exigente.
        </p>

        <div class="divider">
          <span>── ◆ ──</span>
        </div>

        <Transition name="pop">
          <button v-if="showButton" class="btn-jogar" @click="jogar">
            <span class="btn-bracket">[</span>
            JOGAR
            <span class="btn-bracket">]</span>
          </button>
        </Transition>

        <p class="hint">PRESSIONE ENTER OU CLIQUE EM JOGAR</p>
      </div>
    </Transition>

    <div class="corner corner-tl" />
    <div class="corner corner-tr" />
    <div class="corner corner-bl" />
    <div class="corner corner-br" />

    <div class="footer-bar">
      <span>© FATEC STUDENT SIMULATION</span>
      <span class="blink">■</span>
      <span>MODO DEMO</span>
    </div>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&family=Share+Tech+Mono&display=swap');

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

.screen {
  min-height: 100vh;
  width: 100%;
  background-color: #050a05;
  background-image:
    radial-gradient(ellipse 80% 60% at 50% 40%, rgba(0, 255, 65, 0.06) 0%, transparent 70%),
    repeating-linear-gradient(
      0deg,
      transparent,
      transparent 2px,
      rgba(0, 0, 0, 0.15) 2px,
      rgba(0, 0, 0, 0.15) 4px
    );
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  font-family: 'Share Tech Mono', monospace;
}

/* CRT scanlines */
.scanlines {
  position: fixed;
  inset: 0;
  background: repeating-linear-gradient(
    to bottom,
    transparent 0px,
    transparent 3px,
    rgba(0, 0, 0, 0.18) 3px,
    rgba(0, 0, 0, 0.18) 4px
  );
  pointer-events: none;
  z-index: 10;
}

/* Noise texture overlay */
.noise {
  position: fixed;
  inset: 0;
  opacity: 0.03;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 200px 200px;
  pointer-events: none;
  z-index: 9;
}

/* Corner brackets */
.corner {
  position: fixed;
  width: 28px;
  height: 28px;
  border-color: rgba(0, 255, 65, 0.35);
  border-style: solid;
  z-index: 20;
}
.corner-tl { top: 16px; left: 16px; border-width: 2px 0 0 2px; }
.corner-tr { top: 16px; right: 16px; border-width: 2px 2px 0 0; }
.corner-bl { bottom: 16px; left: 16px; border-width: 0 0 2px 2px; }
.corner-br { bottom: 16px; right: 16px; border-width: 0 2px 2px 0; }

/* Boot sequence */
.boot-log {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
  max-width: 560px;
  padding: 0 2rem;
  transition: opacity 0.4s;
}
.boot-log.hidden {
  opacity: 0;
  pointer-events: none;
}
.boot-line {
  color: rgba(0, 255, 65, 0.75);
  font-family: 'Share Tech Mono', monospace;
  font-size: 0.95rem;
  line-height: 2;
  letter-spacing: 0.04em;
}
.prompt {
  color: #00ff41;
  margin-right: 0.4rem;
}

/* Hero */
.hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 1.6rem;
  padding: 2rem;
  position: relative;
  z-index: 5;
}

.badge {
  font-family: 'Share Tech Mono', monospace;
  font-size: 0.6rem;
  letter-spacing: 0.25em;
  color: rgba(0, 255, 65, 0.45);
  border: 1px solid rgba(0, 255, 65, 0.2);
  padding: 0.3rem 0.9rem;
  text-transform: uppercase;
}

/* Title */
.title {
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1;
  gap: 0.1em;
}
.title-sql {
  font-family: 'Press Start 2P', monospace;
  font-size: clamp(3rem, 12vw, 6.5rem);
  color: #00ff41;
  text-shadow:
    0 0 20px rgba(0, 255, 65, 0.9),
    0 0 50px rgba(0, 255, 65, 0.5),
    0 0 90px rgba(0, 255, 65, 0.2);
  animation: glitch 6s infinite;
  letter-spacing: -0.02em;
}
.title-quest {
  font-family: 'Press Start 2P', monospace;
  font-size: clamp(1.1rem, 4vw, 2rem);
  color: rgba(0, 255, 65, 0.55);
  letter-spacing: 0.55em;
  text-shadow: 0 0 15px rgba(0, 255, 65, 0.3);
}

/* Tagline */
.tagline {
  font-family: 'VT323', monospace;
  font-size: clamp(1.1rem, 3vw, 1.45rem);
  color: rgba(0, 255, 65, 0.7);
  max-width: 480px;
  line-height: 1.55;
  letter-spacing: 0.03em;
}
.tagline em {
  color: #ffd700;
  font-style: normal;
  text-shadow: 0 0 10px rgba(255, 215, 0, 0.4);
}

.divider {
  font-family: 'Share Tech Mono', monospace;
  color: rgba(0, 255, 65, 0.3);
  font-size: 1rem;
  letter-spacing: 0.3em;
}

/* Button */
.btn-jogar {
  font-family: 'Press Start 2P', monospace;
  font-size: clamp(0.7rem, 2vw, 0.9rem);
  color: #050a05;
  background: #00ff41;
  border: none;
  padding: 1rem 2.8rem;
  cursor: pointer;
  letter-spacing: 0.2em;
  position: relative;
  clip-path: polygon(6px 0%, 100% 0%, calc(100% - 6px) 100%, 0% 100%);
  transition: all 0.15s;
  box-shadow: 0 0 20px rgba(0, 255, 65, 0.5), 0 0 40px rgba(0, 255, 65, 0.2);
}
.btn-jogar:hover {
  background: #50ff80;
  box-shadow: 0 0 30px rgba(0, 255, 65, 0.8), 0 0 70px rgba(0, 255, 65, 0.4);
  transform: scale(1.04);
}
.btn-jogar:active {
  transform: scale(0.97);
}
.btn-bracket {
  color: rgba(5, 10, 5, 0.5);
  font-size: 0.7em;
}

.hint {
  font-family: 'Share Tech Mono', monospace;
  font-size: 0.6rem;
  color: rgba(0, 255, 65, 0.25);
  letter-spacing: 0.2em;
  animation: blink-slow 2s step-end infinite;
}

/* Footer */
.footer-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
  padding: 0.5rem 1rem;
  font-family: 'Share Tech Mono', monospace;
  font-size: 0.58rem;
  color: rgba(0, 255, 65, 0.2);
  letter-spacing: 0.18em;
  border-top: 1px solid rgba(0, 255, 65, 0.08);
  z-index: 20;
}

/* Animations */
.cursor {
  display: inline-block;
  color: #00ff41;
  animation: blink 0.8s step-end infinite;
  font-size: 1.1rem;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

@keyframes blink-slow {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

.blink {
  animation: blink 1.1s step-end infinite;
}

@keyframes glitch {
  0%, 92%, 100% { text-shadow: 0 0 20px rgba(0,255,65,0.9), 0 0 50px rgba(0,255,65,0.5), 0 0 90px rgba(0,255,65,0.2); transform: none; }
  93% { text-shadow: -3px 0 rgba(255,0,100,0.7), 3px 0 rgba(0,200,255,0.7), 0 0 20px rgba(0,255,65,0.5); transform: translate(-2px, 0) skew(-1deg); }
  94% { text-shadow: 3px 0 rgba(255,0,100,0.7), -3px 0 rgba(0,200,255,0.7), 0 0 20px rgba(0,255,65,0.5); transform: translate(2px, 0) skew(1deg); }
  95% { text-shadow: 0 0 20px rgba(0,255,65,0.9), 0 0 50px rgba(0,255,65,0.5); transform: none; }
  96% { text-shadow: -2px 0 rgba(255,0,100,0.5), 2px 0 rgba(0,200,255,0.5); transform: translate(-1px, 1px); }
  97% { text-shadow: 0 0 20px rgba(0,255,65,0.9); transform: none; }
}

/* Transitions */
.fade-up-enter-active {
  transition: all 0.7s cubic-bezier(0.22, 1, 0.36, 1);
}
.fade-up-enter-from {
  opacity: 0;
  transform: translateY(24px);
}

.pop-enter-active {
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.pop-enter-from {
  opacity: 0;
  transform: scale(0.8);
}
</style>
