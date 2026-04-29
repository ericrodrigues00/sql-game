import { ref, computed, reactive } from 'vue'
import { PHASES, WORLDS, getPhase, getWorldPhases, getNextPhase } from '../data/phases.js'
import { useDatabase } from './useDatabase.js'

const STORAGE_KEY = 'sql-quest-progress'

// Estado global singleton
const currentWorld = ref(1)
const currentPhaseNum = ref(1)
// 'lesson' → aula do mundo | 'playing' → missão ativa | 'result' → após execução
const gameStep = ref('lesson')
const lastResult = reactive({ columns: [], rows: [], error: null, dangerousOperation: false, multiResults: null, rowsAffected: false })
const isSuccess = ref(false)
const feedbackMessage = ref('')
const showDangerAlert = ref(false)
const queryInput = ref('')
const progress = reactive({ unlockedWorld: 1, unlockedPhase: 1 })

function loadProgress() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const p = JSON.parse(saved)
      progress.unlockedWorld = p.unlockedWorld || 1
      progress.unlockedPhase = p.unlockedPhase || 1
    }
  } catch { /* ignore */ }
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      unlockedWorld: progress.unlockedWorld,
      unlockedPhase: progress.unlockedPhase,
    }))
  } catch { /* ignore */ }
}

function unlockNext(world, phase) {
  const next = getNextPhase(world, phase)
  if (!next) return
  const currentUnlocked = progress.unlockedWorld * 100 + progress.unlockedPhase
  const nextKey = next.world * 100 + next.phase
  if (nextKey > currentUnlocked) {
    progress.unlockedWorld = next.world
    progress.unlockedPhase = next.phase
    saveProgress()
  }
}

function isPhaseUnlocked(world, phase) {
  const target = world * 100 + phase
  const unlocked = progress.unlockedWorld * 100 + progress.unlockedPhase
  return target <= unlocked
}

function resetResult() {
  lastResult.columns = []
  lastResult.rows = []
  lastResult.error = null
  lastResult.dangerousOperation = false
  lastResult.multiResults = null
  lastResult.rowsAffected = false
}

export function useGame() {
  const { runQuery, queryState, resetDb, initDb } = useDatabase()

  const currentPhase = computed(() => getPhase(currentWorld.value, currentPhaseNum.value))
  const currentWorldData = computed(() => WORLDS.find(w => w.id === currentWorld.value))

  // Exibe a aula do mundo quando é a primeira fase do mundo (e não é retry)
  function startPhase(world, phase, { skipLesson = false } = {}) {
    const phaseData = getPhase(world, phase)
    if (!phaseData) return

    currentWorld.value = world
    currentPhaseNum.value = phase
    isSuccess.value = false
    feedbackMessage.value = ''
    showDangerAlert.value = false
    queryInput.value = ''
    resetResult()

    // Mostra aula no início de cada mundo (fase 1), exceto no retry
    if (phase === 1 && !skipLesson) {
      gameStep.value = 'lesson'
    } else {
      gameStep.value = 'playing'
    }

    if (phaseData.resetOnEnter) {
      resetDb()
    }
  }

  // Usuário clica "Ir ao Trabalho" — sai da aula e entra na primeira missão
  function goToWork() {
    gameStep.value = 'playing'
  }

  function submitQuery(sql) {
    if (!sql.trim()) return

    queryInput.value = sql
    const phase = currentPhase.value
    if (!phase) return

    const result = runQuery(sql)
    lastResult.columns = result.columns || []
    lastResult.rows = result.rows || []
    lastResult.error = result.error || null
    lastResult.dangerousOperation = result.dangerousOperation || false
    lastResult.multiResults = result.multiResults || null
    lastResult.rowsAffected = result.rowsAffected || false

    gameStep.value = 'result'

    if (result.dangerousOperation && phase.special === 'danger_lesson') {
      showDangerAlert.value = true
      isSuccess.value = true
      feedbackMessage.value = 'Você viu o perigo! A Profª Ana te protegeu desta vez.'
      return
    }

    if (result.dangerousOperation) {
      showDangerAlert.value = true
      isSuccess.value = false
      feedbackMessage.value = 'Cuidado! Operação sem WHERE detectada. A Profª Ana bloqueou antes que algo grave acontecesse.'
      return
    }

    const valid = phase.validate(result, queryState)
    isSuccess.value = valid

    if (valid) {
      feedbackMessage.value = 'Correto! Query executada com sucesso.'
      unlockNext(currentWorld.value, currentPhaseNum.value)
    } else if (result.error) {
      feedbackMessage.value = `Erro SQL: ${result.error}`
    } else {
      feedbackMessage.value = 'O resultado não é o esperado. Verifique sua query e tente novamente.'
    }
  }

  function nextPhase() {
    const next = getNextPhase(currentWorld.value, currentPhaseNum.value)
    if (next) {
      // Se o próximo é o primeiro de um novo mundo, mostra a aula
      startPhase(next.world, next.phase)
    }
  }

  function retryPhase() {
    // Retry nunca mostra a aula novamente
    startPhase(currentWorld.value, currentPhaseNum.value, { skipLesson: true })
  }

  function init() {
    loadProgress()
    initDb()
  }

  return {
    currentWorld,
    currentPhaseNum,
    currentPhase,
    currentWorldData,
    gameStep,
    lastResult,
    isSuccess,
    feedbackMessage,
    showDangerAlert,
    queryInput,
    progress,
    WORLDS,
    PHASES,
    init,
    startPhase,
    goToWork,
    submitQuery,
    nextPhase,
    retryPhase,
    isPhaseUnlocked,
    getWorldPhases,
  }
}
