export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS produtos (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  categoria TEXT NOT NULL,
  preco REAL NOT NULL,
  quantidade INTEGER NOT NULL,
  validade TEXT,
  data_entrada TEXT,
  fornecedor_id INTEGER
);

CREATE TABLE IF NOT EXISTS funcionarios (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  cargo TEXT NOT NULL,
  categoria_responsavel TEXT
);

CREATE TABLE IF NOT EXISTS fornecedores (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  contato TEXT
);

CREATE TABLE IF NOT EXISTS movimentacoes (
  id INTEGER PRIMARY KEY,
  fornecedor_id INTEGER,
  produto_id INTEGER,
  quantidade INTEGER,
  data TEXT
);

INSERT INTO fornecedores VALUES
  (1, 'Distribuidora Norte', 'norte@dist.com'),
  (2, 'Alimentos Sul Ltda', 'sul@alimentos.com'),
  (3, 'Limpeza Total', 'contato@limpezatotal.com'),
  (4, 'Bebidas Express', 'vendas@bebidasexpress.com');

INSERT INTO funcionarios VALUES
  (1, 'Carlos Silva',   'Repositor',  'Alimentos'),
  (2, 'Marina Costa',  'Caixa',       NULL),
  (3, 'Pedro Alves',   'Repositor',  'Limpeza'),
  (4, 'Julia Ramos',   'Supervisor', 'Bebidas');

INSERT INTO produtos VALUES
  (1,  'Arroz 5kg',           'Alimentos', 22.90,  48, '2026-03-01', '2025-01-10', 2),
  (2,  'Feijão 1kg',          'Alimentos', 8.50,   30, '2026-06-15', '2025-01-12', 2),
  (3,  'Óleo de Soja 900ml',  'Alimentos', 7.20,   3,  '2026-01-20', '2025-01-08', 2),
  (4,  'Macarrão 500g',       'Alimentos', 4.80,   60, '2026-09-10', '2025-01-15', 2),
  (5,  'Sabão em Pó 1kg',     'Limpeza',   11.90,  2,  '2028-05-01', '2025-01-05', 3),
  (6,  'Detergente 500ml',    'Limpeza',   3.50,   25, '2028-12-01', '2025-01-05', 3),
  (7,  'Desinfetante 1L',     'Limpeza',   9.90,   12, '2028-08-20', '2025-01-06', 3),
  (8,  'Água Mineral 1,5L',   'Bebidas',   2.20,   0,  '2025-06-01', '2024-12-01', 4),
  (9,  'Refrigerante 2L',     'Bebidas',   9.50,   18, '2025-08-10', '2025-01-03', 4),
  (10, 'Suco de Uva 1L',      'Bebidas',   14.90,  4,  '2025-11-30', '2025-01-07', NULL),
  (11, 'Leite Integral 1L',   'Alimentos', 5.40,   22, '2024-12-15', '2024-12-15', 2),
  (12, 'Biscoito Cream 200g', 'Alimentos', 3.20,   0,  '2024-11-01', '2024-11-01', 1),
  (13, 'Amaciante 2L',        'Limpeza',   18.90,  9,  '2028-03-01', '2025-01-09', 3),
  (14, 'Cerveja Lata 350ml',  'Bebidas',   4.50,   40, '2025-07-20', '2025-01-14', 4),
  (15, 'Queijo Mussarela 1kg','Alimentos', 39.90,  7,  '2025-02-01', '2025-01-16', 1);

INSERT INTO movimentacoes VALUES
  (1, 2, 1,  100, '2025-01-10'),
  (2, 2, 2,   50, '2025-01-12'),
  (3, 3, 5,   30, '2025-01-05'),
  (4, 4, 9,   40, '2025-01-03'),
  (5, 1, 15,  20, '2025-01-16'),
  (6, 2, 4,  120, '2025-01-15'),
  (7, 3, 6,   60, '2025-01-05'),
  (8, 4, 14, 100, '2025-01-14');
`

// Estado inicial limpo do banco para resetar entre fases mutantes
export const SEED_RESET_SQL = SCHEMA_SQL

// Estrutura do banco para exibição no painel "Tabelas"
export const SCHEMA_INFO = [
  {
    name: 'produtos',
    columns: [
      { name: 'id', type: 'INTEGER', note: 'chave primária' },
      { name: 'nome', type: 'TEXT' },
      { name: 'categoria', type: 'TEXT', note: 'Alimentos / Limpeza / Bebidas' },
      { name: 'preco', type: 'REAL' },
      { name: 'quantidade', type: 'INTEGER' },
      { name: 'validade', type: 'TEXT', note: 'formato YYYY-MM-DD' },
      { name: 'data_entrada', type: 'TEXT', note: 'formato YYYY-MM-DD' },
      { name: 'fornecedor_id', type: 'INTEGER', note: 'ref. fornecedores.id' },
    ],
  },
  {
    name: 'funcionarios',
    columns: [
      { name: 'id', type: 'INTEGER', note: 'chave primária' },
      { name: 'nome', type: 'TEXT' },
      { name: 'cargo', type: 'TEXT', note: 'Repositor / Caixa / Supervisor' },
      { name: 'categoria_responsavel', type: 'TEXT', note: 'pode ser NULL' },
    ],
  },
  {
    name: 'fornecedores',
    columns: [
      { name: 'id', type: 'INTEGER', note: 'chave primária' },
      { name: 'nome', type: 'TEXT' },
      { name: 'contato', type: 'TEXT' },
    ],
  },
  {
    name: 'movimentacoes',
    columns: [
      { name: 'id', type: 'INTEGER', note: 'chave primária' },
      { name: 'fornecedor_id', type: 'INTEGER', note: 'ref. fornecedores.id' },
      { name: 'produto_id', type: 'INTEGER', note: 'ref. produtos.id' },
      { name: 'quantidade', type: 'INTEGER' },
      { name: 'data', type: 'TEXT', note: 'formato YYYY-MM-DD' },
    ],
  },
]
