<template>
  <div class="lesson-overlay">
    <div class="lesson-container">

      <!-- Header -->
      <div class="lesson-header">
        <div class="teacher-info">
          <span class="teacher-avatar">👩‍🏫</span>
          <div>
            <span class="teacher-name">Profª Ana</span>
            <span class="teacher-sub">Professora de Banco de Dados</span>
          </div>
        </div>
        <div class="world-info">
          <span class="world-tag">{{ worldData?.title }}</span>
          <span class="progress-indicator">{{ currentSlide + 1 }} / {{ slides.length }}</span>
        </div>
      </div>

      <!-- Progress bar -->
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
      </div>

      <!-- Slide content -->
      <div class="slide-body">
        <transition :name="slideDirection" mode="out-in">
          <div :key="currentSlide" class="slide-content">
            <h2 class="slide-title">{{ slide.title }}</h2>

            <div class="slide-text">
              <p v-for="(para, i) in slide.text" :key="i">{{ para }}</p>
            </div>

            <div v-if="slide.code" class="code-block">
              <pre><code>{{ slide.code }}</code></pre>
            </div>

            <div v-if="slide.tip" class="tip-box">
              <span class="tip-icon">💡</span>
              <p>{{ slide.tip }}</p>
            </div>

            <div v-if="slide.warning" class="warning-box">
              <span class="tip-icon">⚠️</span>
              <p>{{ slide.warning }}</p>
            </div>
          </div>
        </transition>
      </div>

      <!-- Navigation -->
      <div class="lesson-nav">
        <button
          class="nav-btn prev"
          :disabled="currentSlide === 0"
          @click="prev"
        >
          ← Anterior
        </button>

        <div class="slide-dots">
          <button
            v-for="(_, i) in slides"
            :key="i"
            class="dot"
            :class="{ active: i === currentSlide, visited: i < currentSlide }"
            @click="goTo(i)"
          ></button>
        </div>

        <button
          v-if="currentSlide < slides.length - 1"
          class="nav-btn next"
          @click="next"
        >
          Próximo →
        </button>
        <button
          v-else
          class="nav-btn finish"
          @click="emit('goToWork')"
        >
          Ir ao Trabalho →
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  worldData: { type: Object, default: null },
})
const emit = defineEmits(['goToWork'])

const currentSlide = ref(0)
const slideDirection = ref('slide-left')

const slides = computed(() => props.worldData?.slides ?? [])
const slide = computed(() => slides.value[currentSlide.value] ?? {})
const progressPercent = computed(() => ((currentSlide.value + 1) / slides.value.length) * 100)

watch(() => props.worldData, () => { currentSlide.value = 0 })

function next() {
  if (currentSlide.value < slides.value.length - 1) {
    slideDirection.value = 'slide-left'
    currentSlide.value++
  }
}

function prev() {
  if (currentSlide.value > 0) {
    slideDirection.value = 'slide-right'
    currentSlide.value--
  }
}

function goTo(i) {
  slideDirection.value = i > currentSlide.value ? 'slide-left' : 'slide-right'
  currentSlide.value = i
}
</script>

<style scoped>
.lesson-overlay {
  position: fixed;
  inset: 0;
  background: #010409;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  padding: 1rem;
}

.lesson-container {
  width: 100%;
  max-width: 720px;
  height: 100%;
  max-height: 640px;
  background: #0d1117;
  border: 2px solid #30363d;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Header */
.lesson-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.85rem 1.25rem;
  background: #161b22;
  border-bottom: 1px solid #30363d;
  flex-shrink: 0;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.teacher-info {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.teacher-avatar {
  font-size: 1.6rem;
  background: #0d1117;
  border: 2px solid #58a6ff;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.teacher-name {
  display: block;
  font-size: 0.88rem;
  color: #e6edf3;
  font-weight: 600;
}

.teacher-sub {
  display: block;
  font-size: 0.7rem;
  color: #8b949e;
}

.world-info {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.world-tag {
  font-size: 0.7rem;
  color: #58a6ff;
  background: #0d2042;
  border: 1px solid #58a6ff44;
  padding: 0.2rem 0.6rem;
  border-radius: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.progress-indicator {
  font-size: 0.75rem;
  color: #8b949e;
  font-family: 'Courier New', monospace;
  white-space: nowrap;
}

/* Progress bar */
.progress-bar {
  height: 3px;
  background: #21262d;
  flex-shrink: 0;
}

.progress-fill {
  height: 100%;
  background: #58a6ff;
  transition: width 0.3s ease;
}

/* Slide body */
.slide-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 1.75rem;
  min-height: 0;
}

.slide-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.slide-title {
  font-size: 1.25rem;
  color: #e6edf3;
  margin: 0;
  font-weight: 700;
  line-height: 1.35;
}

.slide-text p {
  color: #c9d1d9;
  font-size: 0.95rem;
  line-height: 1.75;
  margin: 0;
}

.slide-text {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.code-block {
  background: #161b22;
  border-left: 3px solid #58a6ff;
  border-radius: 0 8px 8px 0;
  padding: 0.85rem 1rem;
}

.code-block pre {
  margin: 0;
  overflow-x: auto;
}

.code-block code {
  color: #79c0ff;
  font-family: 'Courier New', monospace;
  font-size: 0.88rem;
  white-space: pre-wrap;
  line-height: 1.65;
}

.tip-box {
  display: flex;
  gap: 0.65rem;
  background: #1a1400;
  border: 1px solid #d2992244;
  border-left: 3px solid #d29922;
  border-radius: 0 8px 8px 0;
  padding: 0.75rem 1rem;
  align-items: flex-start;
}

.warning-box {
  display: flex;
  gap: 0.65rem;
  background: #1a0800;
  border: 1px solid #f0883e44;
  border-left: 3px solid #f0883e;
  border-radius: 0 8px 8px 0;
  padding: 0.75rem 1rem;
  align-items: flex-start;
}

.tip-icon {
  font-size: 1rem;
  flex-shrink: 0;
  margin-top: 0.05rem;
}

.tip-box p {
  color: #d29922;
  font-size: 0.88rem;
  line-height: 1.6;
  margin: 0;
}

.warning-box p {
  color: #f0883e;
  font-size: 0.88rem;
  line-height: 1.6;
  margin: 0;
}

/* Navigation */
.lesson-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.85rem 1.25rem;
  background: #161b22;
  border-top: 1px solid #30363d;
  flex-shrink: 0;
  gap: 0.75rem;
}

.nav-btn {
  border: 1px solid #30363d;
  border-radius: 6px;
  padding: 0.45rem 1rem;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 600;
  transition: all 0.15s;
  white-space: nowrap;
}

.nav-btn.prev {
  background: none;
  color: #8b949e;
}
.nav-btn.prev:hover:not(:disabled) { color: #c9d1d9; border-color: #58a6ff; }
.nav-btn.prev:disabled { opacity: 0.3; cursor: default; }

.nav-btn.next {
  background: #21262d;
  color: #c9d1d9;
}
.nav-btn.next:hover { background: #30363d; color: #e6edf3; }

.nav-btn.finish {
  background: #238636;
  color: #fff;
  border-color: #238636;
}
.nav-btn.finish:hover { background: #2ea043; border-color: #2ea043; }

.slide-dots {
  display: flex;
  gap: 0.35rem;
  flex-wrap: wrap;
  justify-content: center;
  flex: 1;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #30363d;
  border: none;
  cursor: pointer;
  padding: 0;
  transition: all 0.15s;
}
.dot:hover { background: #58a6ff88; }
.dot.visited { background: #58a6ff44; }
.dot.active { background: #58a6ff; transform: scale(1.25); }

/* Slide transitions */
.slide-left-enter-active,
.slide-left-leave-active,
.slide-right-enter-active,
.slide-right-leave-active {
  transition: all 0.22s ease;
}
.slide-left-enter-from { opacity: 0; transform: translateX(24px); }
.slide-left-leave-to  { opacity: 0; transform: translateX(-24px); }
.slide-right-enter-from { opacity: 0; transform: translateX(-24px); }
.slide-right-leave-to  { opacity: 0; transform: translateX(24px); }

/* Mobile */
@media (max-width: 640px) {
  .lesson-overlay { padding: 0; }

  .lesson-container {
    border-radius: 0;
    border: none;
    max-height: 100%;
    height: 100%;
  }

  .slide-body {
    padding: 1.1rem 1rem;
  }

  .lesson-header {
    padding: 0.7rem 1rem;
  }

  .slide-title { font-size: 1.1rem; }
  .slide-text p { font-size: 0.9rem; }

  .lesson-nav {
    padding: 0.7rem 1rem;
  }

  .nav-btn {
    padding: 0.4rem 0.75rem;
    font-size: 0.82rem;
  }
}
</style>
