<template>
  <Transition name="slide-up">
    <div v-if="visible" class="feedback" :class="success ? 'success' : 'error'">
      <div class="feedback-icon">{{ success ? '✓' : '✕' }}</div>
      <div class="feedback-body">
        <p class="feedback-message">{{ message }}</p>
      </div>
      <div class="feedback-actions">
        <button v-if="success && hasNext" class="btn-next" @click="emit('next')">
          Próxima Fase →
        </button>
        <button v-if="success && !hasNext" class="btn-next" @click="emit('finish')">
          🏆 Finalizar Jogo!
        </button>
        <button v-if="!success" class="btn-retry" @click="emit('retry')">
          Tentar novamente
        </button>
        <button v-if="!success" class="btn-hint" @click="emit('showHint')">
          Ver dica
        </button>
      </div>
    </div>
  </Transition>
</template>

<script setup>
defineProps({
  visible: { type: Boolean, default: false },
  success: { type: Boolean, default: false },
  message: { type: String, default: '' },
  hasNext: { type: Boolean, default: true },
})
const emit = defineEmits(['next', 'retry', 'showHint', 'finish'])
</script>

<style scoped>
.feedback {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  border: 2px solid;
  flex-shrink: 0;
}

.feedback.success {
  background: #0a1a0f;
  border-color: #238636;
  color: #3fb950;
}

.feedback.error {
  background: #1c0a0a;
  border-color: #da3633;
  color: #f85149;
}

.feedback-icon {
  font-size: 1.4rem;
  font-weight: 700;
  flex-shrink: 0;
}

.feedback-body { flex: 1; }

.feedback-message {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.4;
}

.feedback-actions {
  display: flex;
  gap: 0.5rem;
  flex-shrink: 0;
}

.btn-next {
  background: #238636;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 0.4rem 1rem;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 600;
  white-space: nowrap;
  transition: background 0.15s;
}
.btn-next:hover { background: #2ea043; }

.btn-retry {
  background: #21262d;
  color: #c9d1d9;
  border: 1px solid #30363d;
  border-radius: 6px;
  padding: 0.4rem 0.9rem;
  cursor: pointer;
  font-size: 0.85rem;
  white-space: nowrap;
  transition: background 0.15s;
}
.btn-retry:hover { background: #30363d; }

.btn-hint {
  background: none;
  color: #8b949e;
  border: 1px solid #30363d;
  border-radius: 6px;
  padding: 0.4rem 0.9rem;
  cursor: pointer;
  font-size: 0.85rem;
  white-space: nowrap;
  transition: color 0.15s;
}
.btn-hint:hover { color: #f0883e; border-color: #f0883e; }

.slide-up-enter-active,
.slide-up-leave-active { transition: all 0.25s ease; }
.slide-up-enter-from { opacity: 0; transform: translateY(10px); }
.slide-up-leave-to { opacity: 0; transform: translateY(10px); }
</style>
