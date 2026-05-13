<template>
  <div class="mission-panel">

    <div class="mission-header">
        <span class="mission-tag" :class="{ boss: phase?.isBoss }">
          {{ phase?.isBoss ? '⭐ FASE CHEFE' : `Missão ${phase?.world}.${phase?.phase}` }}
        </span>
        <h2 class="mission-title">{{ phase?.title }}</h2>
      </div>

      <!-- Abas: Missão | Tabelas -->
      <div class="panel-tabs">
        <button class="panel-tab" :class="{ active: activeTab === 'mission' }" @click="activeTab = 'mission'">Missão</button>
        <button class="panel-tab" :class="{ active: activeTab === 'tables' }" @click="activeTab = 'tables'">Tabelas</button>
      </div>

      <!-- Aba Missão -->
      <template v-if="activeTab === 'mission'">
        <div class="manager-speech">
          <span class="manager-icon">👨‍💼</span>
          <div class="speech-bubble">
            <p v-for="(line, i) in phase?.managerDialog" :key="i">{{ line }}</p>
          </div>
        </div>

        <div class="mission-desc">
          <h3>Objetivo</h3>
          <p>{{ phase?.missionDescription }}</p>
        </div>

        <div class="mission-actions">
          <div class="hint-area">
            <button class="btn-hint" @click="showHint = !showHint">
              {{ showHint ? '🙈 Esconder dica' : '💡 Dica' }}
            </button>
            <Transition name="hint-fade">
              <div v-if="showHint" class="hint-box">
                <p>{{ phase?.hint }}</p>
              </div>
            </Transition>
          </div>

          <button class="btn-resumos" @click="emit('openResumos')">
            📖 Resumos
          </button>
        </div>
      </template>

      <!-- Aba Tabelas -->
      <div v-else class="tables-tab">
        <p class="tables-intro">Consulte a estrutura do banco sempre que precisar lembrar nomes de colunas ou tabelas.</p>
        <div v-for="table in SCHEMA_INFO" :key="table.name" class="table-card">
          <button class="table-card-header" @click="toggleTable(table.name)">
            <span class="table-name">{{ table.name }}</span>
            <span class="table-toggle">{{ openTables.includes(table.name) ? '▲' : '▼' }}</span>
          </button>
          <div v-if="openTables.includes(table.name)" class="table-columns">
            <div v-for="col in table.columns" :key="col.name" class="col-row">
              <span class="col-name">{{ col.name }}</span>
              <span class="col-type">{{ col.type }}</span>
              <span v-if="col.note" class="col-note">{{ col.note }}</span>
            </div>
          </div>
        </div>
      </div>

  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { SCHEMA_INFO } from '../data/schema.sql.js'

const props = defineProps({
  phase: { type: Object, default: null },
  forceShowHint: { type: Boolean, default: false },
})
const emit = defineEmits(['openResumos'])

const showHint = ref(false)
const activeTab = ref('mission')
const openTables = ref(['produtos'])

// Reseta dica e aba ao trocar de fase
watch(() => props.phase, () => {
  showHint.value = false
  activeTab.value = 'mission'
})

// Abre dica quando acionado externamente (botão "Ver dica" no FeedbackPanel)
watch(() => props.forceShowHint, (val) => {
  if (val) {
    activeTab.value = 'mission'
    showHint.value = true
  }
})

function toggleTable(name) {
  const idx = openTables.value.indexOf(name)
  if (idx === -1) openTables.value.push(name)
  else openTables.value.splice(idx, 1)
}
</script>

<style scoped>
.mission-panel {
  background: #0d1117;
  border: 2px solid #30363d;
  border-radius: 8px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: 100%;
  overflow-y: auto;
}

/* ── MISSÃO ── */
.mission-header { display: flex; flex-direction: column; gap: 0.3rem; }

.mission-tag {
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #58a6ff;
  text-transform: uppercase;
}
.mission-tag.boss { color: #f0883e; }

.mission-title { font-size: 1.05rem; color: #e6edf3; margin: 0; }

.manager-speech {
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
}

.manager-icon {
  font-size: 1.8rem;
  background: #161b22;
  border: 2px solid #f0883e;
  border-radius: 50%;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.speech-bubble {
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 8px;
  padding: 0.7rem 0.9rem;
  flex: 1;
}

.speech-bubble p {
  color: #c9d1d9;
  font-size: 0.86rem;
  line-height: 1.55;
  margin: 0.2rem 0;
}
.speech-bubble p:first-child { margin-top: 0; }
.speech-bubble p:last-child { margin-bottom: 0; }

.mission-desc {
  background: #161b22;
  border-left: 3px solid #58a6ff;
  padding: 0.65rem 0.9rem;
  border-radius: 0 6px 6px 0;
}

.mission-desc h3 {
  font-size: 0.68rem;
  color: #58a6ff;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin: 0 0 0.3rem 0;
}

.mission-desc p {
  color: #c9d1d9;
  font-size: 0.87rem;
  line-height: 1.5;
  margin: 0;
}

.mission-actions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: auto;
}

.hint-area { display: flex; flex-direction: column; gap: 0.4rem; }

.btn-hint {
  background: none;
  border: 1px solid #30363d;
  color: #8b949e;
  border-radius: 6px;
  padding: 0.35rem 0.8rem;
  cursor: pointer;
  font-size: 0.8rem;
  width: fit-content;
  transition: color 0.15s, border-color 0.15s;
}
.btn-hint:hover { color: #c9d1d9; border-color: #58a6ff; }

.hint-box {
  background: #161b22;
  border: 1px solid #30363d;
  border-left: 3px solid #d29922;
  border-radius: 0 6px 6px 0;
  padding: 0.55rem 0.85rem;
}

.hint-box p {
  color: #d29922;
  font-size: 0.83rem;
  line-height: 1.5;
  margin: 0;
}

.btn-resumos {
  background: none;
  border: 1px solid #30363d;
  color: #8b949e;
  border-radius: 6px;
  padding: 0.35rem 0.8rem;
  cursor: pointer;
  font-size: 0.8rem;
  width: fit-content;
  transition: color 0.15s, border-color 0.15s;
}
.btn-resumos:hover { color: #f0883e; border-color: #f0883e; }

.hint-fade-enter-active,
.hint-fade-leave-active { transition: all 0.2s ease; }
.hint-fade-enter-from,
.hint-fade-leave-to { opacity: 0; transform: translateY(-4px); }

/* ── Abas ── */
.panel-tabs {
  display: flex;
  gap: 0.25rem;
  border-bottom: 1px solid #30363d;
  padding-bottom: 0.5rem;
  flex-shrink: 0;
}

.panel-tab {
  background: none;
  border: 1px solid transparent;
  border-radius: 6px 6px 0 0;
  color: #8b949e;
  cursor: pointer;
  font-size: 0.78rem;
  padding: 0.3rem 0.75rem;
  transition: color 0.15s, border-color 0.15s;
}
.panel-tab:hover { color: #c9d1d9; }
.panel-tab.active {
  color: #58a6ff;
  border-color: #30363d;
  border-bottom-color: #0d1117;
  background: #0d1117;
  font-weight: 600;
}

/* ── Aba Tabelas ── */
.tables-tab {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  overflow-y: auto;
  flex: 1;
}

.tables-intro {
  color: #8b949e;
  font-size: 0.78rem;
  line-height: 1.4;
  margin: 0;
}

.table-card {
  border: 1px solid #30363d;
  border-radius: 6px;
  overflow: hidden;
}

.table-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding: 0.45rem 0.75rem;
  background: #161b22;
  border: none;
  cursor: pointer;
  color: #c9d1d9;
}
.table-card-header:hover { background: #1c2128; }

.table-name {
  font-family: 'Courier New', monospace;
  font-size: 0.82rem;
  color: #58a6ff;
  font-weight: 700;
}

.table-toggle { font-size: 0.65rem; color: #8b949e; }

.table-columns {
  padding: 0.35rem 0;
  background: #0d1117;
}

.col-row {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  padding: 0.2rem 0.75rem;
  font-size: 0.78rem;
}
.col-row:hover { background: #161b22; }

.col-name {
  font-family: 'Courier New', monospace;
  color: #e6edf3;
  min-width: 120px;
}

.col-type {
  color: #d29922;
  font-family: 'Courier New', monospace;
  font-size: 0.73rem;
}

.col-note {
  color: #8b949e;
  font-size: 0.72rem;
  font-style: italic;
}
</style>
