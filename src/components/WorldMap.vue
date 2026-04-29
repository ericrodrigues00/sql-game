<template>
  <Teleport to="body">
    <div class="overlay" @click.self="emit('close')">
      <div class="map-modal">
        <div class="map-header">
          <h2>Mapa de Fases</h2>
          <button class="close-btn" @click="emit('close')">✕</button>
        </div>

        <div class="worlds-list">
          <div v-for="world in WORLDS" :key="world.id" class="world-section">
            <div class="world-heading">
              <span class="world-num">Mundo {{ world.id }}</span>
              <span class="world-concept">{{ world.concept }}</span>
            </div>
            <div class="phases-grid">
              <button
                v-for="phase in getWorldPhases(world.id)"
                :key="phase.phase"
                class="phase-btn"
                :class="{
                  unlocked: isPhaseUnlocked(world.id, phase.phase),
                  current: currentWorld === world.id && currentPhase === phase.phase,
                  boss: phase.isBoss,
                  locked: !isPhaseUnlocked(world.id, phase.phase),
                }"
                :disabled="!isPhaseUnlocked(world.id, phase.phase)"
                @click="selectPhase(world.id, phase.phase)"
              >
                <span class="phase-icon">{{ phaseIcon(world.id, phase.phase, phase.isBoss) }}</span>
                <span class="phase-label">{{ world.id }}.{{ phase.phase }}</span>
                <span class="phase-name">{{ phase.title }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { WORLDS } from '../data/phases.js'

const props = defineProps({
  currentWorld: { type: Number, required: true },
  currentPhase: { type: Number, required: true },
  isPhaseUnlocked: { type: Function, required: true },
  getWorldPhases: { type: Function, required: true },
  progress: { type: Object, required: true },
})

const emit = defineEmits(['close', 'select'])

function selectPhase(world, phase) {
  emit('select', { world, phase })
}

function phaseIcon(world, phase, isBoss) {
  const isCurrent = props.currentWorld === world && props.currentPhase === phase
  if (isCurrent) return '▶'
  const unlockedKey = props.progress.unlockedWorld * 100 + props.progress.unlockedPhase
  const targetKey = world * 100 + phase
  if (targetKey < unlockedKey) return '✓'
  if (isBoss) return '⭐'
  return '○'
}
</script>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(1, 4, 9, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 1rem;
}

.map-modal {
  background: #0d1117;
  border: 2px solid #30363d;
  border-radius: 12px;
  width: 100%;
  max-width: 700px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.map-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  background: #161b22;
  border-bottom: 1px solid #30363d;
  flex-shrink: 0;
}

.map-header h2 { margin: 0; font-size: 1rem; color: #e6edf3; }

.close-btn {
  background: none;
  border: none;
  color: #8b949e;
  cursor: pointer;
  font-size: 1.1rem;
}
.close-btn:hover { color: #f85149; }

.worlds-list {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.world-section { display: flex; flex-direction: column; gap: 0.5rem; }

.world-heading {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding-bottom: 0.3rem;
  border-bottom: 1px solid #21262d;
}

.world-num {
  font-size: 0.75rem;
  color: #58a6ff;
  font-weight: 700;
  text-transform: uppercase;
}

.world-concept {
  font-size: 0.78rem;
  color: #8b949e;
  font-family: 'Courier New', monospace;
}

.phases-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.phase-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.15rem;
  padding: 0.5rem 0.6rem;
  min-width: 80px;
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s;
  text-align: center;
}

.phase-btn.unlocked { border-color: #30363d; }
.phase-btn.unlocked:hover { border-color: #58a6ff; background: #0d2042; }
.phase-btn.current { border-color: #58a6ff; background: #0d2042; }
.phase-btn.boss.unlocked { border-color: #f0883e44; }
.phase-btn.boss.current { border-color: #f0883e; background: #1a0f00; }
.phase-btn.locked { opacity: 0.35; cursor: not-allowed; }

.phase-icon {
  font-size: 1rem;
  color: #8b949e;
  line-height: 1;
}

.phase-btn.current .phase-icon { color: #58a6ff; }
.phase-btn.boss.current .phase-icon { color: #f0883e; }

.phase-label {
  font-size: 0.75rem;
  color: #8b949e;
  font-family: 'Courier New', monospace;
}

.phase-name {
  font-size: 0.65rem;
  color: #484f58;
  line-height: 1.2;
  max-width: 80px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.phase-btn.current .phase-name,
.phase-btn.unlocked:hover .phase-name { color: #8b949e; }
</style>
