<template>
  <div class="terminal">
    <div class="terminal-header">
      <span class="terminal-title">▶ SQL Terminal</span>
      <button class="clear-btn" @click="clearQuery" title="Limpar">✕</button>
    </div>
    <textarea
      ref="textareaRef"
      v-model="query"
      class="terminal-input"
      placeholder="Digite sua query SQL aqui..."
      spellcheck="false"
      autocomplete="off"
      autocorrect="off"
      autocapitalize="off"
      @keydown.ctrl.enter.prevent="submit"
      @keydown.meta.enter.prevent="submit"
    />
    <div class="terminal-footer">
      <span class="terminal-hint">Ctrl+Enter para executar</span>
      <button class="run-btn" @click="submit" :disabled="!query.trim()">
        Executar ▶
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
})
const emit = defineEmits(['submit', 'update:modelValue'])

const query = ref(props.modelValue)
const textareaRef = ref(null)

watch(() => props.modelValue, (v) => { query.value = v })
watch(query, (v) => emit('update:modelValue', v))

function submit() {
  if (!query.value.trim()) return
  emit('submit', query.value)
}

function clearQuery() {
  query.value = ''
  textareaRef.value?.focus()
}
</script>

<style scoped>
.terminal {
  background: #0d1117;
  border: 2px solid #30363d;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.terminal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0.75rem;
  background: #161b22;
  border-bottom: 1px solid #21262d;
}

.terminal-title {
  font-size: 0.8rem;
  color: #3fb950;
  font-family: 'Courier New', monospace;
  letter-spacing: 0.05em;
}

.clear-btn {
  background: none;
  border: none;
  color: #8b949e;
  cursor: pointer;
  font-size: 0.9rem;
  padding: 0 0.2rem;
  line-height: 1;
}
.clear-btn:hover { color: #f85149; }

.terminal-input {
  flex: 1;
  background: #0d1117;
  color: #79c0ff;
  border: none;
  padding: 1rem;
  font-family: 'Courier New', monospace;
  font-size: 0.95rem;
  resize: none;
  min-height: 90px;
  outline: none;
  line-height: 1.6;
}

.terminal-input::placeholder { color: #484f58; }

.terminal-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0.75rem;
  background: #161b22;
  border-top: 1px solid #21262d;
}

.terminal-hint {
  font-size: 0.75rem;
  color: #484f58;
  font-family: 'Courier New', monospace;
}

.run-btn {
  background: #238636;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 0.4rem 1rem;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 600;
  transition: background 0.15s;
}
.run-btn:hover:not(:disabled) { background: #2ea043; }
.run-btn:disabled { opacity: 0.4; cursor: not-allowed; }
</style>
