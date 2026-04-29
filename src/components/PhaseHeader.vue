<template>
  <div class="phase-header">
    <div class="world-badge">
      <span class="world-label">{{ worldData?.title }}</span>
      <span class="world-concept">{{ worldData?.concept }}</span>
    </div>

    <div class="phase-info">
      <template v-if="gameStep !== 'lesson'">
        <span class="phase-num" :class="{ boss: phase?.isBoss }">
          {{ phase?.isBoss ? '⭐' : '' }} {{ phase?.world }}.{{ phase?.phase }}
        </span>
        <span class="phase-title">{{ phase?.title }}</span>
      </template>
      <template v-else>
        <span class="phase-num lesson-badge">📚 Aula</span>
        <span class="phase-title">{{ worldData?.concept }}</span>
      </template>
    </div>

    <div class="header-actions">
      <button class="icon-btn" @click="emit('openResumos')" title="Resumos">
        📖 Resumos
      </button>
      <button class="icon-btn" @click="emit('openMap')" title="Mapa de fases">
        ☰ Fases
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  phase: { type: Object, default: null },
  worldData: { type: Object, default: null },
  gameStep: { type: String, default: 'playing' },
})
const emit = defineEmits(['openMap', 'openResumos'])
</script>

<style scoped>
.phase-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.55rem 1rem;
  background: #161b22;
  border-bottom: 1px solid #30363d;
  flex-shrink: 0;
}

.world-badge {
  display: flex;
  flex-direction: column;
  min-width: 110px;
}

.world-label {
  font-size: 0.68rem;
  color: #58a6ff;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.world-concept {
  font-size: 0.78rem;
  color: #8b949e;
  font-family: 'Courier New', monospace;
}

.phase-info {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.phase-num {
  font-size: 0.72rem;
  color: #8b949e;
  background: #21262d;
  padding: 0.15rem 0.5rem;
  border-radius: 12px;
  white-space: nowrap;
  font-family: 'Courier New', monospace;
}

.phase-num.boss { color: #f0883e; background: #1a0f00; border: 1px solid #f0883e44; }
.phase-num.lesson-badge { color: #58a6ff; background: #0d2042; }

.phase-title {
  font-size: 0.88rem;
  color: #e6edf3;
  font-weight: 600;
}

.header-actions { display: flex; gap: 0.4rem; flex-shrink: 0; }

.icon-btn {
  background: #21262d;
  color: #8b949e;
  border: 1px solid #30363d;
  border-radius: 6px;
  padding: 0.28rem 0.7rem;
  cursor: pointer;
  font-size: 0.78rem;
  white-space: nowrap;
  transition: color 0.15s, border-color 0.15s;
}
.icon-btn:hover { color: #c9d1d9; border-color: #58a6ff; }
</style>
