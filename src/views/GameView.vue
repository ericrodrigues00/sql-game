<template>
  <div class="game-layout">
    <div v-if="debugMode" class="debug-banner">🛠 MODO DEBUG — todas as fases desbloqueadas</div>
    <PhaseHeader
      :phase="currentPhase"
      :worldData="currentWorldData"
      :gameStep="gameStep"
      @openMap="showMap = true"
      @openResumos="showReview = true"
    />

    <div v-if="!isReady" class="loading">
      <template v-if="initError">
        <span style="color:#f85149">✕ Erro: {{ initError }}</span>
      </template>
      <template v-else>
        <span class="loading-dot">●</span>
        <span>Inicializando banco de dados...</span>
      </template>
    </div>

    <template v-else>
      <div class="main-area">
        <!-- Painel esquerdo: Missão -->
        <div class="left-panel" :class="{ 'mobile-hidden': mobileTab !== 'mission' }">
          <MissionPanel
            v-if="currentPhase && gameStep !== 'lesson'"
            :phase="currentPhase"
            :forceShowHint="externalShowHint"
            @openResumos="showReview = true"
          />
        </div>

        <!-- Painel direito: Terminal + Resultado -->
        <div class="right-panel" :class="{ 'mobile-hidden': mobileTab !== 'terminal' }">
          <SqlTerminal v-model="queryInput" @submit="onSubmit" />
          <ResultTable
            :columns="lastResult.columns"
            :rows="lastResult.rows"
            :error="lastResult.error"
            :dangerousOperation="lastResult.dangerousOperation"
            :multiResults="lastResult.multiResults"
            :rowsAffected="lastResult.rowsAffected"
          />
        </div>
      </div>

      <!-- Mobile tab bar -->
      <div class="mobile-tabs">
        <button
          class="mobile-tab"
          :class="{ active: mobileTab === 'mission' }"
          @click="mobileTab = 'mission'"
        >
          📋 Missão
        </button>
        <button
          class="mobile-tab"
          :class="{ active: mobileTab === 'terminal' }"
          @click="mobileTab = 'terminal'"
        >
          💻 Terminal
        </button>
      </div>

      <!-- Alerta de DELETE sem WHERE (apenas na fase danger_lesson 5.4) -->
      <Transition name="slide-up">
        <div v-if="showDangerAlert" class="danger-overlay">
          <div class="danger-card">
            <div class="danger-header">
              <span class="danger-title">⚠️ ATENÇÃO — Profª Ana interrompeu!</span>
              <button @click="showDangerAlert = false">✕</button>
            </div>
            <p>Você digitou <code>{{ queryInput.trim() }}</code> <strong>sem WHERE</strong>.</p>
            <p>Se esse comando fosse executado, <strong>todos os registros seriam apagados permanentemente</strong>. Sem volta.</p>
            <p>No mundo real, isso pode destruir meses de dados em segundos.</p>
            <p class="danger-tip">Sempre use <code>WHERE</code> para especificar exatamente quais registros devem ser afetados.</p>
            <button class="btn-understand" @click="showDangerAlert = false">Entendi! Vou usar WHERE →</button>
          </div>
        </div>
      </Transition>

      <!-- Feedback -->
      <FeedbackPanel
        :visible="gameStep === 'result' && !showDangerAlert"
        :success="isSuccess"
        :message="feedbackMessage"
        :hasNext="!!getNextPhaseData()"
        @next="nextPhase"
        @retry="retryPhase"
        @showHint="onShowHint"
        @finish="$router.push('/victory')"
      />
    </template>

    <!-- Fullscreen lesson (above everything except modals) -->
    <LessonView
      v-if="gameStep === 'lesson'"
      :worldData="currentWorldData"
      @goToWork="goToWork"
    />

    <WorldMap
      v-if="showMap"
      :currentWorld="currentWorld"
      :currentPhase="currentPhaseNum"
      :isPhaseUnlocked="debugMode ? () => true : isPhaseUnlocked"
      :getWorldPhases="getWorldPhases"
      :progress="progress"
      @close="showMap = false"
      @select="onSelectPhase"
    />

    <ReviewModal
      v-if="showReview"
      :unlockedWorldCount="progress.unlockedWorld"
      @close="showReview = false"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import PhaseHeader from '../components/PhaseHeader.vue'
import MissionPanel from '../components/MissionPanel.vue'
import SqlTerminal from '../components/SqlTerminal.vue'
import ResultTable from '../components/ResultTable.vue'
import FeedbackPanel from '../components/FeedbackPanel.vue'
import WorldMap from '../components/WorldMap.vue'
import ReviewModal from '../components/ReviewModal.vue'
import LessonView from '../components/LessonView.vue'
import { useGame } from '../composables/useGame.js'
import { useDatabase } from '../composables/useDatabase.js'
import { getNextPhase } from '../data/phases.js'

const route = useRoute()
const { isReady, initError } = useDatabase()

const {
  currentWorld, currentPhaseNum, currentPhase, currentWorldData,
  gameStep, lastResult, isSuccess, feedbackMessage,
  showDangerAlert, queryInput, progress,
  init, startPhase, goToWork, submitQuery, nextPhase, retryPhase,
  isPhaseUnlocked, getWorldPhases,
} = useGame()

const showMap = ref(false)
const showReview = ref(false)
const mobileTab = ref('mission') // 'mission' | 'terminal'
const externalShowHint = ref(false)
const debugMode = ref(false)

function onSubmit(sql) {
  submitQuery(sql)
}

function onShowHint() {
  externalShowHint.value = !externalShowHint.value
  mobileTab.value = 'mission'
}

function onSelectPhase({ world, phase }) {
  showMap.value = false
  startPhase(world, phase, { skipLesson: debugMode.value })
}

function getNextPhaseData() {
  return getNextPhase(currentWorld.value, currentPhaseNum.value)
}

onMounted(() => {
  debugMode.value = route.query.debug === '1'
  init()
  const w = parseInt(route.query.world) || 1
  const p = parseInt(route.query.phase) || 1
  startPhase(w, p, { skipLesson: debugMode.value })
})
</script>

<style scoped>
.game-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #010409;
  color: #c9d1d9;
  overflow: hidden;
}

.loading {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  color: #8b949e;
  font-family: 'Courier New', monospace;
}

.loading-dot {
  color: #58a6ff;
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

.main-area {
  flex: 1;
  display: flex;
  min-height: 0;
  overflow: hidden;
}

.left-panel {
  width: 340px;
  flex-shrink: 0;
  border-right: 1px solid #30363d;
  overflow: hidden;
  padding: 0.75rem;
}

.right-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.75rem;
  min-height: 0;
  overflow: hidden;
  transition: opacity 0.2s;
}

.mobile-tabs {
  display: none;
}

@media (max-width: 640px) {
  .main-area {
    flex-direction: column;
  }

  .left-panel {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid #30363d;
    padding: 0.5rem;
    overflow: hidden;
    flex: 1;
    min-height: 0;
  }

  .right-panel {
    flex: 1;
    min-height: 0;
    padding: 0.5rem;
  }

  .left-panel.mobile-hidden,
  .right-panel.mobile-hidden {
    display: none;
  }

  .mobile-tabs {
    display: flex;
    flex-shrink: 0;
    border-top: 1px solid #30363d;
    background: #161b22;
  }

  .mobile-tab {
    flex: 1;
    background: none;
    border: none;
    color: #8b949e;
    font-size: 0.82rem;
    padding: 0.6rem;
    cursor: pointer;
    transition: color 0.15s, background 0.15s;
    font-weight: 600;
  }

  .mobile-tab.active {
    color: #58a6ff;
    background: #0d2042;
  }
}

/* Alerta de operação perigosa */
.danger-overlay {
  position: fixed;
  inset: 0;
  background: rgba(1, 4, 9, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
  padding: 1rem;
}

.danger-card {
  background: #1a0f00;
  border: 2px solid #f0883e;
  border-radius: 12px;
  padding: 1.5rem;
  max-width: 480px;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.danger-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.danger-title { font-size: 0.95rem; font-weight: 700; color: #f0883e; }

.danger-header button {
  background: none;
  border: none;
  color: #8b949e;
  cursor: pointer;
  font-size: 1rem;
}

.danger-card p {
  color: #c9d1d9;
  font-size: 0.9rem;
  line-height: 1.5;
  margin: 0;
}

.danger-card code {
  background: #0d1117;
  color: #f85149;
  padding: 0.1rem 0.3rem;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
}

.danger-tip {
  color: #d29922 !important;
  background: #1a1400;
  padding: 0.6rem 0.75rem;
  border-radius: 6px;
  border-left: 3px solid #d29922;
}

.btn-understand {
  background: #f0883e;
  color: #0d1117;
  border: none;
  border-radius: 6px;
  padding: 0.5rem 1.25rem;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 700;
  width: 100%;
  transition: background 0.15s;
}
.btn-understand:hover { background: #fb8f44; }

.slide-up-enter-active,
.slide-up-leave-active { transition: all 0.25s ease; }
.slide-up-enter-from { opacity: 0; transform: translateY(10px); }
.slide-up-leave-to { opacity: 0; transform: translateY(10px); }

.debug-banner {
  background: #2d1b00;
  border-bottom: 1px solid #f0883e;
  color: #f0883e;
  font-size: 0.75rem;
  font-family: 'Courier New', monospace;
  padding: 0.25rem 1rem;
  text-align: center;
  flex-shrink: 0;
}
</style>
