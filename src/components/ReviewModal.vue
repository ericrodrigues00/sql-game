<template>
  <Teleport to="body">
    <div class="overlay" @click.self="emit('close')">
      <div class="review-modal">
        <div class="modal-header">
          <div class="header-left">
            <span class="header-icon">👩‍🏫</span>
            <div>
              <h2>Resumos</h2>
              <p class="header-sub">Profª Ana — Compilado de Conceitos</p>
            </div>
          </div>
          <button class="close-btn" @click="emit('close')">✕</button>
        </div>

        <div class="modal-body">
          <div class="worlds-nav">
            <button
              v-for="world in unlockedWorlds"
              :key="world.id"
              class="world-tab"
              :class="{ active: selectedWorld === world.id }"
              @click="selectedWorld = world.id"
            >
              <span class="tab-num">M{{ world.id }}</span>
              <span class="tab-concept">{{ world.concept }}</span>
            </button>
          </div>

          <div v-if="activeWorld" class="lesson-area">
            <div class="lesson-header">
              <span class="lesson-badge">Mundo {{ activeWorld.id }}</span>
              <h3>{{ activeWorld.concept }}</h3>
            </div>

            <div class="lesson-content">
              <div
                v-for="(line, i) in activeWorld.lesson"
                :key="i"
                class="lesson-block"
                :class="{ 'is-code': isCode(line) }"
              >
                <code v-if="isCode(line)">{{ line }}</code>
                <p v-else>{{ line }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed } from 'vue'
import { WORLDS } from '../data/phases.js'

const props = defineProps({
  unlockedWorldCount: { type: Number, required: true },
})
const emit = defineEmits(['close'])

const selectedWorld = ref(1)

const unlockedWorlds = computed(() => WORLDS.filter(w => w.id <= props.unlockedWorldCount))
const activeWorld = computed(() => WORLDS.find(w => w.id === selectedWorld.value))

function isCode(line) {
  return line.includes('\n') ||
    /^(SELECT|INSERT|UPDATE|DELETE|FROM|WHERE|JOIN|GROUP|ORDER|HAVING|CREATE)/i.test(line.trim())
}
</script>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(1, 4, 9, 0.88);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 1rem;
}

.review-modal {
  background: #0d1117;
  border: 2px solid #30363d;
  border-radius: 12px;
  width: 100%;
  max-width: 680px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  background: #161b22;
  border-bottom: 1px solid #30363d;
  flex-shrink: 0;
}

.header-left { display: flex; align-items: center; gap: 0.75rem; }

.header-icon {
  font-size: 2rem;
  background: #0d1117;
  border: 2px solid #58a6ff;
  border-radius: 50%;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.modal-header h2 { margin: 0; font-size: 1rem; color: #e6edf3; }
.header-sub { font-size: 0.7rem; color: #8b949e; margin: 0.1rem 0 0; }

.close-btn {
  background: none;
  border: none;
  color: #8b949e;
  cursor: pointer;
  font-size: 1.1rem;
}
.close-btn:hover { color: #f85149; }

.modal-body { display: flex; flex: 1; min-height: 0; overflow: hidden; }

.worlds-nav {
  width: 150px;
  flex-shrink: 0;
  border-right: 1px solid #30363d;
  overflow-y: auto;
  padding: 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.world-tab {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.15rem;
  padding: 0.55rem 0.7rem;
  background: none;
  border: 1px solid transparent;
  border-radius: 6px;
  cursor: pointer;
  text-align: left;
  width: 100%;
  transition: all 0.15s;
}

.world-tab:hover { background: #161b22; border-color: #30363d; }
.world-tab.active { background: #0d2042; border-color: #58a6ff; }

.tab-num { font-size: 0.68rem; color: #58a6ff; font-weight: 700; font-family: 'Courier New', monospace; }
.tab-concept { font-size: 0.7rem; color: #8b949e; line-height: 1.3; }
.world-tab.active .tab-concept { color: #c9d1d9; }

.lesson-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 1.25rem;
  gap: 0.75rem;
}

.lesson-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-shrink: 0;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid #21262d;
}

.lesson-badge {
  font-size: 0.68rem;
  color: #58a6ff;
  background: #0d2042;
  border: 1px solid #58a6ff44;
  padding: 0.2rem 0.6rem;
  border-radius: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.lesson-header h3 { font-size: 0.95rem; color: #e6edf3; margin: 0; font-family: 'Courier New', monospace; }

.lesson-content {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.lesson-block p { color: #c9d1d9; font-size: 0.87rem; line-height: 1.65; margin: 0; }

.lesson-block.is-code {
  background: #161b22;
  border-left: 3px solid #58a6ff;
  border-radius: 0 6px 6px 0;
  padding: 0.55rem 0.85rem;
}

.lesson-block.is-code code {
  color: #79c0ff;
  font-family: 'Courier New', monospace;
  font-size: 0.82rem;
  white-space: pre-wrap;
  display: block;
  line-height: 1.6;
}
</style>
