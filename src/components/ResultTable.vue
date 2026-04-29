<template>
  <div class="result-container">
    <div class="result-header">
      <span class="result-title">Resultado</span>
      <span v-if="!error && rows.length > 0" class="result-count">
        {{ rows.length }} linha{{ rows.length !== 1 ? 's' : '' }}
      </span>
    </div>

    <div class="result-body">
      <!-- Erro SQL -->
      <div v-if="error" class="result-error">
        <span class="error-icon">✕</span>
        <span>{{ error }}</span>
      </div>

      <!-- Operação perigosa detectada -->
      <div v-else-if="dangerousOperation" class="result-danger">
        <span class="danger-icon">⚠️</span>
        <div>
          <strong>OPERAÇÃO BLOQUEADA!</strong>
          <p>Você tentou executar um DELETE ou UPDATE sem cláusula WHERE.</p>
          <p>Isso afetaria TODAS as linhas da tabela. A Profª Ana bloqueou a operação.</p>
        </div>
      </div>

      <!-- Múltiplos resultados (fase 1.4) -->
      <template v-else-if="multiResults && multiResults.length > 0">
        <div v-for="(res, idx) in multiResults" :key="idx" class="multi-result">
          <div class="multi-header">Resultado {{ idx + 1 }} — {{ res.rows.length }} linha{{ res.rows.length !== 1 ? 's' : '' }}</div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th v-for="col in res.columns" :key="col">{{ col }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, ri) in res.rows" :key="ri">
                  <td v-for="(cell, ci) in row" :key="ci">{{ cell ?? 'NULL' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>

      <!-- Operação de escrita (INSERT/UPDATE/DELETE) -->
      <div v-else-if="rowsAffected" class="result-ok">
        <span class="ok-icon">✓</span>
        <span>Operação executada com sucesso.</span>
      </div>

      <!-- Resultado vazio -->
      <div v-else-if="!error && rows.length === 0 && columns.length === 0" class="result-empty">
        <span>Execute uma query para ver o resultado</span>
      </div>

      <!-- Resultado sem linhas -->
      <div v-else-if="rows.length === 0" class="result-empty">
        <span>Nenhuma linha retornada</span>
      </div>

      <!-- Tabela normal -->
      <div v-else class="table-wrap">
        <table>
          <thead>
            <tr>
              <th v-for="col in columns" :key="col">{{ col }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, ri) in rows" :key="ri">
              <td v-for="(cell, ci) in row" :key="ci">{{ cell ?? 'NULL' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  columns: { type: Array, default: () => [] },
  rows: { type: Array, default: () => [] },
  error: { type: String, default: null },
  dangerousOperation: { type: Boolean, default: false },
  multiResults: { type: Array, default: null },
  rowsAffected: { type: Boolean, default: false },
})
</script>

<style scoped>
.result-container {
  background: #0d1117;
  border: 2px solid #30363d;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  flex: 1;
  min-height: 0;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0.75rem;
  background: #161b22;
  border-bottom: 1px solid #21262d;
  flex-shrink: 0;
}

.result-title {
  font-size: 0.8rem;
  color: #8b949e;
  font-family: 'Courier New', monospace;
}

.result-count {
  font-size: 0.75rem;
  color: #3fb950;
  font-family: 'Courier New', monospace;
}

.result-body {
  flex: 1;
  overflow: auto;
  padding: 0.5rem;
}

.result-error {
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
  color: #f85149;
  padding: 0.75rem;
  background: #1c0a0a;
  border-radius: 6px;
  font-family: 'Courier New', monospace;
  font-size: 0.85rem;
}

.error-icon { font-weight: 700; flex-shrink: 0; }

.result-danger {
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
  color: #f0883e;
  padding: 0.75rem;
  background: #1a0f00;
  border-radius: 6px;
  border: 1px solid #f0883e44;
  font-size: 0.88rem;
}

.danger-icon { font-size: 1.5rem; flex-shrink: 0; }

.result-danger p { margin: 0.25rem 0; color: #d29922; }
.result-danger strong { color: #f0883e; }

.result-ok {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  color: #3fb950;
  padding: 0.75rem;
  background: #0a1a0f;
  border-radius: 6px;
  font-size: 0.88rem;
}

.ok-icon { font-weight: 700; }

.result-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 80px;
  color: #484f58;
  font-size: 0.85rem;
  font-family: 'Courier New', monospace;
}

.table-wrap { overflow: auto; }

table {
  border-collapse: collapse;
  width: 100%;
  font-size: 0.83rem;
  font-family: 'Courier New', monospace;
}

th {
  background: #161b22;
  color: #58a6ff;
  padding: 0.4rem 0.75rem;
  text-align: left;
  border-bottom: 1px solid #30363d;
  white-space: nowrap;
  position: sticky;
  top: 0;
}

td {
  padding: 0.35rem 0.75rem;
  color: #c9d1d9;
  border-bottom: 1px solid #21262d;
  white-space: nowrap;
}

tr:last-child td { border-bottom: none; }
tr:hover td { background: #161b22; }

.multi-result { margin-bottom: 1rem; }

.multi-header {
  font-size: 0.75rem;
  color: #8b949e;
  margin-bottom: 0.4rem;
  font-family: 'Courier New', monospace;
}
</style>
