import { ref, shallowRef } from 'vue'
import initSqlJs from 'sql.js/dist/sql-wasm-browser.js'
import { SCHEMA_SQL } from '../data/schema.sql.js'

const db = shallowRef(null)
const isReady = ref(false)
const initError = ref(null)

let initPromise = null

export function useDatabase() {
  function initDb() {
    if (initPromise) return initPromise

    initPromise = initSqlJs({ locateFile: () => '/sql-wasm.wasm' })
      .then((SQL) => {
        const database = new SQL.Database()
        database.run(SCHEMA_SQL)
        db.value = database
        isReady.value = true
      })
      .catch((err) => {
        initError.value = err.message
        console.error('Erro ao inicializar sql.js:', err)
      })

    return initPromise
  }

  function resetDb() {
    if (db.value) {
      try { db.value.close() } catch { /* ignore */ }
    }
    db.value = null
    isReady.value = false
    initPromise = null
    initDb()
  }

  function runQuery(sql) {
    if (!db.value) return { columns: [], rows: [], error: 'Banco não inicializado.' }

    const trimmed = sql.trim()

    if (/^\s*(DROP|CREATE)\s+TABLE/i.test(trimmed)) {
      return { columns: [], rows: [], error: 'Comando não permitido neste ambiente. DROP TABLE e CREATE TABLE estão bloqueados para proteger o banco de dados do jogo.' }
    }

    if (/^DELETE\s+FROM\s+\w+\s*;?\s*$/i.test(trimmed)) {
      return { columns: [], rows: [], error: null, dangerousOperation: true, operationType: 'delete_without_where' }
    }

    if (/^UPDATE\s+\w+\s+SET\s+/i.test(trimmed) && !/WHERE/i.test(trimmed)) {
      return { columns: [], rows: [], error: null, dangerousOperation: true, operationType: 'update_without_where' }
    }

    try {
      const results = db.value.exec(trimmed)

      if (results.length === 0) {
        return { columns: [], rows: [], error: null, rowsAffected: true }
      }

      if (results.length > 1) {
        return {
          multiResults: results.map(r => ({ columns: r.columns, rows: r.values })),
          columns: [], rows: [], error: null,
        }
      }

      const { columns, values } = results[0]
      return { columns, rows: values, error: null }
    } catch (err) {
      return { columns: [], rows: [], error: err.message }
    }
  }

  function queryState(sql) {
    if (!db.value) return null
    try {
      const results = db.value.exec(sql)
      if (results.length === 0) return { columns: [], rows: [] }
      return { columns: results[0].columns, rows: results[0].values }
    } catch {
      return null
    }
  }

  return { db, isReady, initError, initDb, resetDb, runQuery, queryState }
}
