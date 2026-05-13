// ─── Utilitários de validação ──────────────────────────────────────────────
function normalizeRows(rows) {
  return rows.map(r => r.map(v => (v === null ? null : String(v).trim().toLowerCase())))
}
function rowsEqual(a, b, ordered = true) {
  const na = normalizeRows(a)
  const nb = normalizeRows(b)
  if (na.length !== nb.length) return false
  if (ordered) return na.every((row, i) => row.every((cell, j) => cell === nb[i]?.[j]))
  const sa = na.map(r => r.join('|')).sort()
  const sb = nb.map(r => r.join('|')).sort()
  return sa.every((r, i) => r === sb[i])
}
function colsMatch(resultCols, requiredCols) {
  const r = resultCols.map(c => c.toLowerCase())
  return requiredCols.every(c => r.includes(c.toLowerCase()))
}

// ─── Resumos compactos (modal Resumos) ────────────────────────────────────
const LESSONS = {
  1: [
    'SQL é a linguagem usada para conversar com bancos de dados relacionais.',
    'O comando SELECT serve para CONSULTAR (visualizar) dados — ele nunca altera nada.',
    'A estrutura básica é:\nSELECT [colunas] FROM [tabela]',
    'O símbolo * significa "todas as colunas".',
    'Exemplo:\nSELECT * FROM clientes\nRetorna todas as colunas de todos os clientes.',
    'Cada banco tem várias tabelas. Troque o nome para consultar tabelas diferentes:\nSELECT * FROM pedidos\nSELECT * FROM vendedores',
    'Execute vários SELECTs de uma vez separando com ponto e vírgula (;).',
  ],
  2: [
    'Liste colunas específicas em vez de * para trazer só o que precisa:\nSELECT nome, email FROM clientes',
    'WHERE filtra linhas — só aparecem registros que satisfazem a condição:\nSELECT * FROM clientes WHERE cidade = \'São Paulo\'',
    'Texto entre aspas simples. Números sem aspas:\nWHERE nome = \'Ana\'\nWHERE idade = 30',
    'Operadores: = != < > <= >=',
    'Datas no formato AAAA-MM-DD, comparadas como texto:\nWHERE data < \'2025-01-01\'',
    'AND: ambas as condições verdadeiras.\nOR: pelo menos uma verdadeira.',
  ],
  3: [
    'ORDER BY define a ordem de exibição dos resultados.',
    'ASC (crescente, padrão): menor → maior, A → Z, mais antigo → mais recente.',
    'DESC (decrescente): maior → menor, Z → A, mais recente → mais antigo.',
    'Exemplo:\nSELECT * FROM produtos ORDER BY preco DESC',
    'Múltiplos critérios separados por vírgula:\nORDER BY categoria ASC, preco ASC',
    'Ordem dos clauses: SELECT → FROM → WHERE → ORDER BY',
  ],
  4: [
    'INSERT INTO adiciona uma nova linha:\nINSERT INTO clientes (nome, cidade) VALUES (\'João\', \'Campinas\')',
    'Múltiplas linhas de uma vez:\nINSERT INTO clientes (nome) VALUES (\'Ana\'), (\'Carlos\')',
    'UPDATE modifica linhas existentes:\nUPDATE clientes SET cidade = \'SP\' WHERE id = 5',
    'REGRA CRÍTICA: sempre use WHERE no UPDATE! Sem ele, todos os registros são alterados.',
    'Calcule com o valor atual:\nUPDATE estoque SET qtd = qtd + 50 WHERE id = 3',
  ],
  5: [
    'DELETE remove linhas permanentemente — sem desfazer.',
    'Sintaxe: DELETE FROM tabela WHERE condição',
    'REGRA DE OURO: SEMPRE use WHERE! Sem ele, você apaga a tabela inteira.',
    'Verifique com SELECT antes: SELECT * FROM produtos WHERE id = 12\nDepois: DELETE FROM produtos WHERE id = 12',
    'OR no DELETE: DELETE FROM produtos WHERE validade < \'2025-01-01\' OR quantidade = 0',
  ],
  6: [
    'COUNT(*) conta linhas:\nSELECT COUNT(*) FROM clientes',
    'SUM() soma valores:\nSELECT SUM(preco * quantidade) FROM produtos',
    'AVG() calcula a média:\nSELECT AVG(salario) FROM funcionarios',
    'GROUP BY agrupa para agregar por categoria:\nSELECT cidade, COUNT(*) FROM clientes GROUP BY cidade',
    'HAVING filtra grupos (não use WHERE com agregações):\nGROUP BY departamento HAVING COUNT(*) > 5',
  ],
  7: [
    'JOIN cruza dados de tabelas relacionadas por uma coluna em comum.',
    'INNER JOIN: só retorna linhas com correspondência nas duas tabelas:\nSELECT p.nome, f.nome FROM produtos p INNER JOIN fornecedores f ON p.fornecedor_id = f.id',
    'LEFT JOIN: retorna TODOS da tabela da esquerda, NULL onde não há correspondência.',
    'Encontrar "órfãos":\nLEFT JOIN ... WHERE tabela_b.id IS NULL',
    'JOINs encadeados:\nFROM pedidos p JOIN clientes c ON p.cliente_id = c.id JOIN produtos pr ON p.produto_id = pr.id',
  ],
}

// ─── Slides das aulas (tela cheia, didático para iniciantes) ──────────────
const SLIDES = {
  1: [
    {
      title: 'Bem-vindo ao SQL Quest!',
      text: [
        'Você é um aluno da Fatec que acabou de conseguir um estágio no Mercado Pirapora. Parabéns!',
        'Sua função: ajudar a gerenciar o estoque usando um sistema de banco de dados.',
        'Mas antes de ir trabalhar, a Profª Ana vai te ensinar o que você precisa saber.',
        'Neste primeiro mundo, você vai aprender a CONSULTAR dados — ou seja, a perguntar ao banco "o que você tem?".',
      ],
    },
    {
      title: 'O que é um Banco de Dados?',
      text: [
        'Um banco de dados é um sistema organizado para guardar e recuperar informações.',
        'Pense em uma planilha do Excel — mas muito mais poderosa, rápida e segura.',
        'Enquanto uma planilha fica limitada a uma aba com algumas colunas, um banco de dados pode gerenciar milhões de registros com eficiência.',
        'Exemplos do dia a dia: o cadastro de clientes de uma loja, o controle de estoque de um mercado, o histórico de transações de um banco.',
      ],
      tip: 'Praticamente todo sistema que você usa — aplicativos, sites, e-commerce — tem um banco de dados por trás.',
    },
    {
      title: 'Tabelas: onde os dados ficam',
      text: [
        'Dentro de um banco de dados, os dados são organizados em TABELAS.',
        'Cada tabela tem um nome e guarda um tipo específico de informação.',
        'Exemplo: num sistema de mercado, podemos ter:',
        '→ Tabela "produtos": todos os produtos do estoque\n→ Tabela "funcionarios": as pessoas que trabalham aqui\n→ Tabela "fornecedores": as empresas que entregam mercadorias',
        'Um banco de dados pode ter dezenas ou centenas de tabelas diferentes.',
      ],
      tip: 'É como ter várias planilhas em uma pasta, cada uma com um assunto diferente.',
    },
    {
      title: 'Linhas e Colunas',
      text: [
        'Dentro de cada tabela, os dados são organizados em LINHAS e COLUNAS — exatamente como uma planilha.',
        'COLUNA = um tipo de informação. Exemplos: nome, preço, quantidade, validade.',
        'LINHA = um registro completo. Exemplo: todos os dados de um produto específico.',
        'Cada cruzamento de linha + coluna guarda um único valor.',
      ],
      code: 'id  | nome          | categoria  | preco | quantidade\n----+---------------+------------+-------+-----------\n1   | Arroz 5kg     | Alimentos  | 22.90 | 48\n2   | Detergente    | Limpeza    | 3.50  | 25\n3   | Refrigerante  | Bebidas    | 9.50  | 18',
      tip: 'Cada linha é um produto. Cada coluna é uma característica desse produto.',
    },
    {
      title: 'Tipos de Dados',
      text: [
        'Cada coluna armazena um tipo específico de dado. Os mais comuns são:',
        'TEXTO (TEXT): nomes, descrições, categorias. Vai entre aspas simples: \'Alimentos\'',
        'NÚMERO (INTEGER / REAL): quantidades, preços, idades. Sem aspas: 22.90 ou 48',
        'DATA (TEXT no SQLite): armazenada no formato AAAA-MM-DD. Ex: \'2025-06-15\'',
        'NULL: valor especial que significa "sem informação" ou "não preenchido".',
      ],
      warning: 'O banco é rígido com tipos: você não pode guardar texto em uma coluna numérica. Isso gera erros!',
    },
    {
      title: 'O que é SQL?',
      text: [
        'SQL significa Structured Query Language — Linguagem de Consulta Estruturada.',
        'É a linguagem padrão usada para se comunicar com bancos de dados relacionais.',
        'Com SQL você pode fazer 4 operações fundamentais:',
        '→ SELECT: consultar (ler) dados\n→ INSERT: inserir novos dados\n→ UPDATE: modificar dados existentes\n→ DELETE: remover dados',
        'Neste jogo você vai aprender todas elas na prática!',
      ],
      tip: 'SQL é uma das linguagens mais usadas no mercado de trabalho. Aprender SQL abre portas em tecnologia, análise de dados, finanças e muito mais.',
    },
    {
      title: 'O comando SELECT',
      text: [
        'SELECT é o comando para CONSULTAR dados — ele apenas lê, nunca altera nada.',
        'É o comando mais usado no SQL. A estrutura básica é:',
        'O asterisco (*) é um atalho que significa "todas as colunas".',
        'Exemplo: se tivéssemos uma tabela de clientes, poderíamos ver todos os dados assim:',
      ],
      code: 'SELECT * FROM clientes\n\n-- Isso retorna TODAS as colunas\n-- de TODOS os clientes cadastrados',
      tip: 'SELECT nunca altera dados. É completamente seguro executar quantas vezes quiser.',
    },
    {
      title: 'Trocando o nome da tabela',
      text: [
        'O mesmo comando SELECT funciona para qualquer tabela — basta trocar o nome.',
        'No banco do mercado, você tem acesso a estas tabelas:',
        '→ produtos\n→ funcionarios\n→ fornecedores\n→ movimentacoes',
        'Experimente na sua cabeça: o que cada SELECT abaixo traria?',
      ],
      code: 'SELECT * FROM funcionarios\n-- Traz todos os funcionários\n\nSELECT * FROM fornecedores\n-- Traz todos os fornecedores',
    },
    {
      title: 'Múltiplos comandos de uma vez',
      text: [
        'Você pode executar mais de um comando SQL de uma vez.',
        'Basta separar cada comando com ; (ponto e vírgula).',
        'Cada comando gera seu próprio resultado separado.',
        'Isso é útil quando você precisa consultar várias tabelas em sequência.',
      ],
      code: 'SELECT * FROM produtos;\nSELECT * FROM funcionarios;\nSELECT * FROM fornecedores',
      tip: 'Pronto para ir trabalhar! Agora o Sr. Moreira vai te passar as primeiras missões.',
    },
  ],

  2: [
    {
      title: 'O problema do excesso de informação',
      text: [
        'Você já sabe usar SELECT * para ver tudo de uma tabela.',
        'Mas imagine uma tabela com 10.000 produtos e 20 colunas cada — ver tudo de uma vez é inviável!',
        'No Mundo 2 você aprende a ser mais preciso: trazer só as colunas que quer e só as linhas que satisfazem uma condição.',
        'Esses dois recursos — seleção de colunas e o WHERE — são os mais usados no dia a dia.',
      ],
    },
    {
      title: 'Escolhendo colunas específicas',
      text: [
        'Em vez do *, você pode listar exatamente quais colunas quer ver, separadas por vírgula.',
        'A estrutura fica assim: SELECT coluna1, coluna2 FROM tabela',
        'Exemplo: em vez de trazer todas as 8 colunas de produtos, traga só nome e preço:',
      ],
      code: 'SELECT nome, preco FROM produtos\n\n-- Resultado: só essas duas colunas\n-- para todos os produtos',
      tip: 'Menos colunas = resultado mais limpo e fácil de ler.',
    },
    {
      title: 'O WHERE — a cláusula de condição',
      text: [
        'WHERE significa literalmente "ONDE" em inglês.',
        'Funciona como um filtro: "me mostra os registros ONDE tal condição é verdadeira".',
        'Registros que não satisfazem a condição simplesmente não aparecem no resultado.',
        'Exemplo: consultar só os clientes de São Paulo:',
      ],
      code: 'SELECT * FROM clientes WHERE cidade = \'São Paulo\'\n\n-- Só os clientes de SP aparecem\n-- Clientes de outras cidades são ignorados',
      tip: 'O WHERE é como um porteiro que só deixa entrar quem satisfaz a regra.',
    },
    {
      title: 'Comparando texto',
      text: [
        'Para comparar valores de texto no WHERE, use aspas simples ao redor do valor.',
        '= (igual): WHERE categoria = \'Limpeza\' — só registros onde categoria é exatamente "Limpeza"',
        '!= (diferente): WHERE status != \'cancelado\' — registros onde status NÃO é "cancelado"',
        'Atenção: o SQLite diferencia maiúsculas de minúsculas. \'limpeza\' ≠ \'Limpeza\'!',
      ],
      code: 'SELECT * FROM produtos WHERE categoria = \'Limpeza\'\n\nSELECT * FROM pedidos WHERE status != \'cancelado\'',
      warning: 'Sempre use aspas simples para texto, nunca aspas duplas. Isso é padrão SQL.',
    },
    {
      title: 'Comparando números',
      text: [
        'Para números, não use aspas — escreva o valor diretamente.',
        'Os operadores de comparação numérica são:',
        '= igual a   /   != diferente de',
        '< menor que   /   > maior que',
        '<= menor ou igual   /   >= maior ou igual',
      ],
      code: 'SELECT * FROM produtos WHERE preco > 10\n-- Produtos acima de R$10\n\nSELECT * FROM produtos WHERE quantidade <= 5\n-- Produtos com 5 ou menos unidades',
    },
    {
      title: 'Comparando datas',
      text: [
        'Datas no SQLite são guardadas como texto no formato AAAA-MM-DD (ano-mês-dia).',
        'Esse formato é inteligente: a ordem alfabética coincide com a ordem cronológica.',
        'Exemplo: \'2025-12-31\' vem depois de \'2025-01-01\' — tanto alfabeticamente quanto cronologicamente.',
        'Por isso, você pode usar os mesmos operadores < > = com datas!',
      ],
      code: 'SELECT * FROM produtos WHERE validade < \'2025-01-01\'\n-- Produtos com validade ANTES de 01/01/2025\n-- (ou seja, vencidos antes dessa data)',
      tip: 'Sempre escreva a data com aspas simples, no formato AAAA-MM-DD.',
    },
    {
      title: 'AND — duas condições ao mesmo tempo',
      text: [
        'E se você precisar filtrar por duas condições ao mesmo tempo?',
        'Use AND: ambas as condições precisam ser verdadeiras para o registro aparecer.',
        'Exemplo: produtos de Limpeza E com preço abaixo de R$10:',
      ],
      code: 'SELECT nome, preco FROM produtos\nWHERE categoria = \'Limpeza\' AND preco < 10\n\n-- Só aparecem produtos que são\n-- de Limpeza E custam menos de R$10',
      tip: 'Se um produto é de Limpeza mas custa R$15, ele NÃO aparece. Precisa satisfazer as DUAS condições.',
    },
    {
      title: 'OR — uma ou outra condição',
      text: [
        'OR é o oposto do AND: pelo menos UMA das condições precisa ser verdadeira.',
        'Exemplo: trazer clientes de SP ou de RJ:',
        'Qualquer cliente de SP aparece. Qualquer cliente de RJ também aparece.',
        'Clientes de MG não aparecem (não satisfazem nenhuma das condições).',
      ],
      code: 'SELECT * FROM clientes\nWHERE cidade = \'São Paulo\' OR cidade = \'Rio de Janeiro\'\n\n-- Clientes de SP + clientes de RJ\n-- no mesmo resultado',
    },
  ],

  3: [
    {
      title: 'Por que a ordem importa?',
      text: [
        'Quando você executa um SELECT, o banco retorna os registros em uma ordem interna imprevisível.',
        'Para relatórios e listas que as pessoas vão ler, a ordem faz toda a diferença.',
        '"Lista do produto mais barato ao mais caro" — precisa estar em ordem!',
        '"Últimos pedidos feitos" — as datas precisam estar ordenadas!',
        'O ORDER BY resolve isso.',
      ],
    },
    {
      title: 'ORDER BY básico',
      text: [
        'ORDER BY define por qual coluna ordenar o resultado.',
        'Fica sempre NO FINAL do SELECT, depois do FROM (e do WHERE, se houver).',
        'Você escreve: ORDER BY nome_da_coluna',
        'Por padrão, a ordenação é crescente (do menor para o maior).',
      ],
      code: 'SELECT * FROM produtos ORDER BY preco\n\n-- Produtos do mais barato ao mais caro\n-- (crescente é o padrão)',
    },
    {
      title: 'ASC e DESC',
      text: [
        'Você pode ser explícito sobre a direção da ordenação:',
        'ASC (Ascending = Crescente): do menor para o maior, de A a Z, do mais antigo ao mais recente.',
        'DESC (Descending = Decrescente): do maior para o menor, de Z a A, do mais recente ao mais antigo.',
        'Escreva ASC ou DESC logo após o nome da coluna.',
      ],
      code: 'SELECT * FROM produtos ORDER BY preco ASC\n-- R$2, R$5, R$10, R$25... (crescente)\n\nSELECT * FROM produtos ORDER BY preco DESC\n-- R$50, R$25, R$10, R$5... (decrescente)',
      tip: 'Se não escrever nada, ASC é assumido automaticamente. Mas escrever deixa o código mais claro.',
    },
    {
      title: 'Ordenando diferentes tipos de dado',
      text: [
        'ORDER BY funciona com qualquer tipo de coluna:',
        'NÚMEROS: ORDER BY preco ASC → do mais barato ao mais caro',
        'TEXTO: ORDER BY nome ASC → ordem alfabética A→Z',
        'DATAS: ORDER BY data_entrada DESC → as entradas mais recentes primeiro',
        'O banco sabe automaticamente como ordenar cada tipo.',
      ],
      code: 'SELECT * FROM produtos ORDER BY nome ASC\n-- Amaciante, Arroz, Água, Biscoito...\n\nSELECT * FROM produtos ORDER BY data_entrada DESC\n-- Produto mais recente primeiro',
    },
    {
      title: 'Múltiplos critérios de ordenação',
      text: [
        'Você pode ordenar por mais de uma coluna — separe-as por vírgula.',
        'O banco usa o primeiro critério. Se houver empate, usa o segundo como desempate.',
        'Exemplo: ordenar por categoria (A→Z), e dentro de cada categoria, por preço (menor→maior).',
        'Todos os produtos de "Alimentos" aparecem juntos, ordenados por preço. Depois "Bebidas", etc.',
      ],
      code: 'SELECT * FROM produtos\nORDER BY categoria ASC, preco ASC\n\n-- Alimentos: R$4, R$8, R$22...\n-- Bebidas: R$2, R$9, R$14...\n-- Limpeza: R$3, R$9, R$18...',
    },
    {
      title: 'WHERE + ORDER BY juntos',
      text: [
        'WHERE e ORDER BY podem ser usados no mesmo SELECT.',
        'A ordem dos clauses é importante e deve ser seguida sempre:',
        '1. SELECT (quais colunas)\n2. FROM (qual tabela)\n3. WHERE (filtro de linhas)\n4. ORDER BY (ordenação)',
        'Primeiro filtra as linhas, depois ordena o resultado filtrado.',
      ],
      code: 'SELECT * FROM produtos\nWHERE quantidade < 10\nORDER BY quantidade ASC\n\n-- Só produtos com menos de 10 unidades,\n-- ordenados do estoque mais crítico ao menos',
      tip: 'Seguir essa ordem é obrigatório. Inverter WHERE e ORDER BY causa erro!',
    },
  ],

  4: [
    {
      title: 'De leitor a escritor',
      text: [
        'Até agora você só leu dados com SELECT. Agora a coisa fica mais séria!',
        'No Mundo 4 você vai MODIFICAR o banco de dados de verdade.',
        'INSERT: adiciona novos registros a uma tabela.',
        'UPDATE: modifica registros que já existem.',
        'Esses comandos alteram os dados permanentemente — não há desfazer automático!',
      ],
      warning: 'Com grande poder vem grande responsabilidade. Sempre revise seu comando antes de executar.',
    },
    {
      title: 'INSERT INTO — adicionando dados',
      text: [
        'INSERT INTO adiciona uma nova LINHA a uma tabela.',
        'Você especifica quais colunas vai preencher e os valores correspondentes.',
        'As colunas e valores devem estar na mesma ordem.',
        'Colunas não listadas ficam com valor NULL (ou com um valor padrão do banco, como o ID automático).',
      ],
      code: 'INSERT INTO clientes (nome, email, cidade)\nVALUES (\'Maria Silva\', \'maria@email.com\', \'Campinas\')\n\n-- Uma nova linha é criada na tabela clientes\n-- com esses três valores preenchidos',
    },
    {
      title: 'INSERT na prática — detalhes',
      text: [
        'Texto: sempre entre aspas simples.',
        'Números: sem aspas.',
        'Datas: texto no formato AAAA-MM-DD, entre aspas simples.',
        'O ID geralmente não é listado — o banco gera automaticamente o próximo número.',
      ],
      code: 'INSERT INTO produtos (nome, categoria, preco, quantidade)\nVALUES (\'Sal 1kg\', \'Alimentos\', 2.50, 30)\n\n-- id é gerado automaticamente\n-- validade não foi informada → fica NULL',
    },
    {
      title: 'Inserindo múltiplos registros',
      text: [
        'Para inserir vários registros de uma vez, separe os grupos de VALUES por vírgula.',
        'Ou execute INSERTs separados por ponto e vírgula — o resultado é o mesmo.',
        'A primeira opção é mais eficiente para muitos registros.',
      ],
      code: '-- Opção 1: um INSERT com múltiplos VALUES\nINSERT INTO clientes (nome, cidade)\nVALUES (\'Ana\', \'SP\'), (\'Carlos\', \'RJ\'), (\'Pedro\', \'MG\')\n\n-- Opção 2: INSERTs separados\nINSERT INTO clientes (nome, cidade) VALUES (\'Ana\', \'SP\');\nINSERT INTO clientes (nome, cidade) VALUES (\'Carlos\', \'RJ\')',
    },
    {
      title: 'UPDATE — modificando dados',
      text: [
        'UPDATE modifica linhas que JÁ EXISTEM na tabela.',
        'A estrutura é: UPDATE tabela SET coluna = novo_valor WHERE condição',
        'SET define qual coluna alterar e qual será o novo valor.',
        'WHERE define QUAIS linhas serão alteradas.',
      ],
      code: 'UPDATE clientes SET cidade = \'São Paulo\' WHERE id = 5\n\n-- Só o cliente com id=5 é alterado\n-- Os outros clientes não são tocados',
    },
    {
      title: 'A regra mais importante do UPDATE',
      text: [
        'SEMPRE use WHERE no UPDATE. Sempre. Sem exceção.',
        'Sem WHERE, o UPDATE altera TODOS os registros da tabela de uma vez.',
        'Exemplo do desastre:',
      ],
      code: '-- ✓ CORRETO: altera só o produto id=3\nUPDATE produtos SET preco = 5.00 WHERE id = 3\n\n-- ✗ ERRADO: altera o preço de TODOS os produtos!\nUPDATE produtos SET preco = 5.00',
      warning: 'Sem WHERE no UPDATE, você pode corromper todos os dados de uma tabela em milissegundos.',
    },
    {
      title: 'Calculando o novo valor',
      text: [
        'No SET, você pode usar o valor atual da própria coluna para calcular o novo valor.',
        'Isso é muito útil para incrementar ou decrementar um valor existente.',
        'Exemplo: chegaram 50 unidades do produto id=3. Somar ao estoque atual:',
      ],
      code: 'UPDATE produtos\nSET quantidade = quantidade + 50\nWHERE id = 3\n\n-- Se quantidade era 3, agora vira 53\n-- Se não tivesse WHERE, TODOS os produtos\n-- receberiam +50. Catástrofe!',
      tip: 'Você também pode alterar múltiplas colunas de uma vez: SET preco = 9.90, categoria = \'Bebidas\'',
    },
  ],

  5: [
    {
      title: 'O comando mais perigoso',
      text: [
        'Chegamos ao DELETE — o comando que remove dados permanentemente.',
        'Não existe lixeira. Não existe CTRL+Z. Não existe desfazer automático.',
        'Uma vez executado, o registro sumiu.',
        'Mas não precisa ter medo: com o uso correto do WHERE, o DELETE é completamente seguro e essencial.',
      ],
      warning: 'Sempre faça um SELECT com o mesmo WHERE antes de deletar. Confirme os registros antes de removê-los.',
    },
    {
      title: 'Sintaxe do DELETE',
      text: [
        'A estrutura é simples: DELETE FROM tabela WHERE condição',
        'Você não lista colunas — o DELETE sempre remove a linha inteira.',
        'Exemplo: remover o pedido de id=15:',
      ],
      code: 'DELETE FROM pedidos WHERE id = 15\n\n-- A linha com id=15 é removida completamente\n-- Todas as colunas desse registro somem\n-- Os outros pedidos ficam intactos',
    },
    {
      title: 'O WHERE é obrigatório (de verdade)',
      text: [
        'A diferença entre DELETE com e sem WHERE é catastrófica.',
        'Com WHERE: remove só os registros que satisfazem a condição.',
        'Sem WHERE: remove TODOS os registros da tabela de uma vez.',
        'Imagine apagar 10 anos de histórico de vendas por esquecer o WHERE...',
      ],
      code: '-- ✓ SEGURO: remove só produtos vencidos\nDELETE FROM produtos WHERE validade < \'2025-01-01\'\n\n-- ✗ DESASTRE: apaga TODOS os produtos!\nDELETE FROM produtos',
    },
    {
      title: 'O que acontece sem WHERE na vida real',
      text: [
        'Em sistemas reais, um DELETE sem WHERE pode:',
        '→ Derrubar o site/app imediatamente (sem dados para exibir)',
        '→ Gerar prejuízo financeiro enorme (dados de clientes, pedidos, pagamentos perdidos)',
        '→ Exigir horas de restauração de backup — se houver um backup recente',
        '→ Ser irreversível se o backup estiver desatualizado',
        'Por isso, empresas sérias têm políticas rígidas sobre o uso de DELETE.',
      ],
      tip: 'Dica profissional: antes de qualquer DELETE, execute um SELECT com o mesmo WHERE para confirmar exatamente o que será removido.',
    },
    {
      title: 'DELETE com diferentes condições',
      text: [
        'O WHERE do DELETE funciona igual ao WHERE do SELECT.',
        'Você pode usar todos os operadores que aprendeu: =, <, >, !=, datas, texto...',
        'Exemplo: remover produtos vencidos com uma condição de data:',
      ],
      code: 'DELETE FROM produtos WHERE validade < \'2025-01-01\'\n-- Remove todos com validade anterior a 2025\n\nDELETE FROM clientes WHERE cidade = \'São Paulo\'\n-- Remove todos os clientes de SP',
    },
    {
      title: 'DELETE com OR — múltiplas condições',
      text: [
        'Assim como no SELECT e UPDATE, você pode combinar condições com AND e OR no DELETE.',
        'OR: remove o registro se QUALQUER UMA das condições for verdadeira.',
        'AND: remove o registro só se TODAS as condições forem verdadeiras.',
        'Exemplo: remover produtos vencidos OU com estoque zero:',
      ],
      code: 'DELETE FROM produtos\nWHERE validade < \'2025-01-01\' OR quantidade = 0\n\n-- Remove produtos vencidos\n-- E TAMBÉM remove produtos sem estoque\n-- (qualquer um dos dois critérios já basta)',
      tip: 'Pronto! Agora você sabe tudo sobre DELETE. Use com responsabilidade!',
    },
  ],

  6: [
    {
      title: 'Do detalhe ao panorama',
      text: [
        'Até agora você trabalhava com registros individuais: este produto, aquele cliente.',
        'Mas às vezes o gerente não quer ver produto por produto — ele quer o RESUMO.',
        '"Quantos produtos temos no total?" "Quanto vale o estoque inteiro?" "Qual categoria tem o maior estoque?"',
        'Funções de agregação respondem essas perguntas com uma única query.',
      ],
    },
    {
      title: 'COUNT — contando registros',
      text: [
        'COUNT(*) conta quantas linhas existem no resultado.',
        'Retorna um único número — o total de registros.',
        'Você pode combinar com WHERE para contar só os registros que satisfazem uma condição.',
      ],
      code: 'SELECT COUNT(*) FROM produtos\n-- Retorna: 15 (total de produtos)\n\nSELECT COUNT(*) FROM produtos WHERE categoria = \'Limpeza\'\n-- Retorna: 4 (só os produtos de Limpeza)',
      tip: 'O resultado de COUNT(*) é sempre uma única linha com um único número.',
    },
    {
      title: 'SUM — somando valores',
      text: [
        'SUM() soma todos os valores de uma coluna numérica.',
        'Retorna um único número — a soma total.',
        'Você pode fazer cálculos DENTRO do SUM. Por exemplo, o valor total do estoque é preço × quantidade de cada produto somado:',
      ],
      code: 'SELECT SUM(quantidade) FROM produtos\n-- Soma todas as quantidades em estoque\n\nSELECT SUM(preco * quantidade) FROM produtos\n-- Valor total do estoque:\n-- (preco × qtd do produto 1) + (preco × qtd do produto 2) + ...',
    },
    {
      title: 'AVG — calculando médias',
      text: [
        'AVG() calcula a média aritmética dos valores de uma coluna.',
        'Soma todos os valores e divide pela quantidade de registros.',
        'Muito útil para relatórios gerenciais e análise de dados.',
      ],
      code: 'SELECT AVG(preco) FROM produtos\n-- Preço médio de todos os produtos\n\nSELECT AVG(salario) FROM funcionarios\n-- Salário médio da empresa',
    },
    {
      title: 'GROUP BY — agrupando para comparar',
      text: [
        'E se você quiser a contagem, soma ou média POR GRUPO?',
        '"Quantos produtos há em cada categoria?" — não é um único número, é um número por categoria.',
        'GROUP BY agrupa os registros pelo valor de uma coluna e aplica a agregação dentro de cada grupo.',
      ],
      code: 'SELECT categoria, COUNT(*) FROM produtos\nGROUP BY categoria\n\n-- Resultado:\n-- Alimentos  | 6\n-- Bebidas    | 4\n-- Limpeza    | 5',
      tip: 'Regra importante: toda coluna no SELECT que não é uma função de agregação DEVE estar no GROUP BY.',
    },
    {
      title: 'GROUP BY com ORDER BY',
      text: [
        'Você pode combinar GROUP BY com ORDER BY para criar rankings.',
        'Basta usar a função de agregação no ORDER BY.',
        'Exemplo: categorias ordenadas da que tem mais valor em estoque para a que tem menos:',
      ],
      code: 'SELECT categoria, SUM(preco * quantidade) AS valor_total\nFROM produtos\nGROUP BY categoria\nORDER BY SUM(preco * quantidade) DESC\n\n-- Ranking de valor por categoria',
    },
    {
      title: 'HAVING — filtrando grupos',
      text: [
        'WHERE filtra LINHAS antes de agrupar.',
        'HAVING filtra GRUPOS depois de agrupar.',
        'Você não pode usar WHERE com funções de agregação — use HAVING para isso.',
        'Exemplo: mostrar só as categorias com estoque total abaixo de 20:',
      ],
      code: '-- ✗ ERRADO: WHERE não aceita funções de agregação\nSELECT categoria, SUM(quantidade) FROM produtos\nWHERE SUM(quantidade) < 20 GROUP BY categoria\n\n-- ✓ CORRETO: use HAVING\nSELECT categoria, SUM(quantidade) FROM produtos\nGROUP BY categoria HAVING SUM(quantidade) < 20',
      warning: 'HAVING vem DEPOIS do GROUP BY na query. Essa ordem é obrigatória.',
    },
  ],

  7: [
    {
      title: 'Por que múltiplas tabelas?',
      text: [
        'Em um banco de dados bem projetado, cada tipo de informação fica em sua própria tabela.',
        'No mercado: produtos em "produtos", fornecedores em "fornecedores", movimentações em "movimentacoes".',
        'Isso evita repetição: em vez de repetir o nome do fornecedor em cada produto, guardamos apenas o ID do fornecedor.',
        'Mas às vezes você precisa de informações das duas tabelas ao mesmo tempo. É aí que entra o JOIN.',
      ],
    },
    {
      title: 'Relacionamentos entre tabelas',
      text: [
        'As tabelas se conectam através de CHAVES (keys).',
        'Chave Primária (Primary Key): identifica unicamente cada linha. Geralmente é o campo "id".',
        'Chave Estrangeira (Foreign Key): campo em uma tabela que referencia o id de outra tabela.',
        'Na tabela de produtos, o campo "fornecedor_id" é uma chave estrangeira que aponta para o "id" da tabela de fornecedores.',
      ],
      code: '-- Tabela produtos:\n-- id | nome        | fornecedor_id\n--  1 | Arroz 5kg   | 2   ← aponta para fornecedor id=2\n\n-- Tabela fornecedores:\n-- id | nome\n--  2 | Alimentos Sul Ltda',
      tip: 'O JOIN usa essa ligação para cruzar os dados das duas tabelas.',
    },
    {
      title: 'INNER JOIN — a interseção',
      text: [
        'INNER JOIN retorna apenas as linhas que têm CORRESPONDÊNCIA nas DUAS tabelas.',
        'Se um produto não tem fornecedor_id válido, ele NÃO aparece no resultado.',
        'Se um fornecedor não fornece nenhum produto, ele NÃO aparece no resultado.',
        'Use aliases (apelidos curtos) para referenciar cada tabela: FROM produtos p significa "p = produtos".',
      ],
      code: 'SELECT p.nome, f.nome AS fornecedor\nFROM produtos p\nINNER JOIN fornecedores f ON p.fornecedor_id = f.id\n\n-- O ON define a ligação:\n-- "junte onde o fornecedor_id de produtos\n--  for igual ao id de fornecedores"',
    },
    {
      title: 'Entendendo o ON',
      text: [
        'O ON é o coração do JOIN — define COMO as tabelas se conectam.',
        'ON tabela_a.coluna = tabela_b.coluna',
        'Você está dizendo: "conecte as linhas onde esses dois valores são iguais".',
        'A coluna da esquerda é da primeira tabela, a da direita é da segunda.',
      ],
      code: 'FROM produtos p\nINNER JOIN fornecedores f\nON p.fornecedor_id = f.id\n--  ↑ coluna de produtos   ↑ coluna de fornecedores\n\n-- Produto 1 tem fornecedor_id=2\n-- Fornecedor com id=2 é "Alimentos Sul"\n-- Resultado: "Arroz 5kg | Alimentos Sul"',
    },
    {
      title: 'LEFT JOIN — todos da esquerda',
      text: [
        'LEFT JOIN retorna TODOS os registros da tabela da ESQUERDA (a do FROM).',
        'Mesmo se não houver correspondência na tabela da direita, a linha aparece.',
        'Onde não há correspondência, as colunas da tabela direita ficam NULL.',
        'Útil quando você quer ver todos os registros, mesmo os "sem par".',
      ],
      code: 'SELECT p.nome, f.nome AS fornecedor\nFROM produtos p\nLEFT JOIN fornecedores f ON p.fornecedor_id = f.id\n\n-- Produtos com fornecedor → aparece o nome\n-- Produtos sem fornecedor → fornecedor = NULL\n-- (INNER JOIN não mostraria esses produtos)',
    },
    {
      title: 'Encontrando "órfãos" com LEFT JOIN',
      text: [
        'Uma técnica muito usada: LEFT JOIN + WHERE IS NULL.',
        'Identifica registros que NÃO têm correspondência na outra tabela.',
        'Exemplo: encontrar produtos que não têm fornecedor cadastrado:',
      ],
      code: 'SELECT p.nome FROM produtos p\nLEFT JOIN fornecedores f ON p.fornecedor_id = f.id\nWHERE f.id IS NULL\n\n-- Só os produtos "órfãos" aparecem\n-- aqueles cujo fornecedor_id não existe\n-- na tabela de fornecedores',
      tip: 'IS NULL testa se um valor é nulo. IS NOT NULL testa o oposto.',
    },
    {
      title: 'JOINs encadeados e com GROUP BY',
      text: [
        'Você pode juntar 3 ou mais tabelas encadeando JOINs um após o outro.',
        'Cada JOIN adiciona uma nova tabela ao resultado.',
        'Combine com GROUP BY para agregar os dados cruzados.',
        'Exemplo: total entregue por cada fornecedor, cruzando três tabelas:',
      ],
      code: 'SELECT f.nome, SUM(m.quantidade) AS total\nFROM fornecedores f\nJOIN movimentacoes m ON f.id = m.fornecedor_id\nGROUP BY f.nome\n\n-- Para 3 tabelas, adicione mais um JOIN:\nFROM produtos p\nJOIN fornecedores f ON p.fornecedor_id = f.id\nJOIN movimentacoes m ON p.id = m.produto_id',
      tip: 'Você chegou ao último mundo! O Sr. Moreira tem os maiores desafios esperando por você.',
    },
  ],
}

export const WORLDS = [
  { id: 1, title: 'Mundo 1', concept: 'SELECT *', lesson: LESSONS[1], slides: SLIDES[1] },
  { id: 2, title: 'Mundo 2', concept: 'SELECT + WHERE', lesson: LESSONS[2], slides: SLIDES[2] },
  { id: 3, title: 'Mundo 3', concept: 'ORDER BY', lesson: LESSONS[3], slides: SLIDES[3] },
  { id: 4, title: 'Mundo 4', concept: 'INSERT / UPDATE', lesson: LESSONS[4], slides: SLIDES[4] },
  { id: 5, title: 'Mundo 5', concept: 'DELETE', lesson: LESSONS[5], slides: SLIDES[5] },
  { id: 6, title: 'Mundo 6', concept: 'COUNT / SUM / AVG / GROUP BY', lesson: LESSONS[6], slides: SLIDES[6] },
  { id: 7, title: 'Mundo 7', concept: 'JOIN', lesson: LESSONS[7], slides: SLIDES[7] },
]

// ─── Fases ────────────────────────────────────────────────────────────────
export const PHASES = [
  // MUNDO 1
  {
    world: 1, phase: 1, title: 'O que tem no estoque?', isBoss: false,
    managerDialog: ['Ei, novo! Sou o Sr. Moreira, gerente aqui do Mercado Pirapora.', 'Antes de qualquer coisa, preciso saber o que temos cadastrado.', 'Me mostra TODOS os produtos do estoque.'],
    missionDescription: 'Veja todos os produtos cadastrados no sistema de estoque.',
    hint: 'Use SELECT com o símbolo * para trazer todas as colunas. Pense em qual tabela guarda os produtos.',
    resetOnEnter: false,
    validate(result, queryState) {
      if (result.error) return false
      const state = queryState('SELECT * FROM produtos')
      return result.rows.length === state.rows.length && result.columns.length >= 7
    },
  },
  {
    world: 1, phase: 2, title: 'Quais são os funcionários?', isBoss: false,
    managerDialog: ['O RH precisa de uma lista de todos os funcionários cadastrados.', 'Me traz essa lista, por favor.'],
    missionDescription: 'Liste todos os funcionários cadastrados no sistema.',
    hint: 'Use SELECT * e pense em qual tabela guarda as pessoas que trabalham aqui.',
    resetOnEnter: false,
    validate(result) {
      if (result.error) return false
      return result.rows.length === 4 && colsMatch(result.columns, ['id', 'nome', 'cargo'])
    },
  },
  {
    world: 1, phase: 3, title: 'Me mostra os fornecedores', isBoss: false,
    managerDialog: ['Precisamos checar quem nos fornece produtos.', 'Me mostra a lista de fornecedores cadastrados.'],
    missionDescription: 'Liste todos os fornecedores do mercado.',
    hint: 'Qual tabela guarda informações sobre as empresas que entregam mercadorias?',
    resetOnEnter: false,
    validate(result) {
      if (result.error) return false
      return result.rows.length === 4 && colsMatch(result.columns, ['id', 'nome'])
    },
  },
  {
    world: 1, phase: 4, title: 'Inventário completo', isBoss: true,
    managerDialog: ['Antes do balanço mensal, preciso de um panorama completo.', 'Quero ver produtos, funcionários e fornecedores — tudo de uma vez!'],
    missionDescription: 'Execute SELECT * nas três tabelas: produtos, funcionarios e fornecedores (em sequência, separadas por ;).',
    hint: 'Execute um SELECT * para cada tabela, separando os comandos com ponto e vírgula (;).',
    resetOnEnter: false,
    validate(result) {
      if (result.error) return false
      if (result.multiResults) return result.multiResults.length === 3 && result.multiResults.every(r => r.rows.length > 0)
      return false
    },
  },

  // MUNDO 2
  {
    world: 2, phase: 1, title: 'Só o nome e o preço', isBoss: false,
    managerDialog: ['Preciso de uma lista simples para colocar na vitrine.', 'Só o nome do produto e o preço — nada mais.'],
    missionDescription: 'Mostre apenas o nome e o preço de todos os produtos.',
    hint: 'Liste as colunas que quer ver separadas por vírgula, sem usar *.',
    resetOnEnter: false,
    validate(result) {
      if (result.error) return false
      return result.columns.length === 2 && colsMatch(result.columns, ['nome', 'preco']) && result.rows.length > 0
    },
  },
  {
    world: 2, phase: 2, title: 'Produtos de limpeza', isBoss: false,
    managerDialog: ['A seção de limpeza precisa de inventário.', 'Me traz só os produtos da categoria Limpeza.'],
    missionDescription: 'Liste todos os produtos da categoria Limpeza.',
    hint: 'Use WHERE para filtrar por texto. Valores de texto ficam entre aspas simples: WHERE coluna = \'valor\'.',
    resetOnEnter: false,
    validate(result, queryState) {
      if (result.error) return false
      const expected = queryState("SELECT * FROM produtos WHERE categoria = 'Limpeza'")
      return rowsEqual(result.rows, expected.rows, false)
    },
  },
  {
    world: 2, phase: 3, title: 'Estoque baixo', isBoss: false,
    managerDialog: ['Quero saber o que está quase acabando!', 'Me mostra os produtos com menos de 10 unidades.'],
    missionDescription: 'Liste os produtos com quantidade menor que 10.',
    hint: 'Use WHERE com um operador de comparação numérica. Qual operador representa "menor que"?',
    resetOnEnter: false,
    validate(result, queryState) {
      if (result.error) return false
      const expected = queryState('SELECT * FROM produtos WHERE quantidade < 10')
      return rowsEqual(result.rows, expected.rows, false)
    },
  },
  {
    world: 2, phase: 4, title: 'Produtos vencidos', isBoss: false,
    managerDialog: ['Fiscalização pode aparecer a qualquer hora!', 'Preciso saber quais produtos têm validade anterior a 2025-01-01.'],
    missionDescription: "Liste os produtos com validade anterior a '2025-01-01'.",
    hint: 'Datas são texto no formato AAAA-MM-DD. Use < para filtrar datas anteriores a um valor. Use aspas simples.',
    resetOnEnter: false,
    validate(result, queryState) {
      if (result.error) return false
      const expected = queryState("SELECT * FROM produtos WHERE validade < '2025-01-01'")
      return rowsEqual(result.rows, expected.rows, false)
    },
  },
  {
    world: 2, phase: 5, title: 'Relatório do chefe', isBoss: true,
    managerDialog: ['Preciso de um relatório urgente!', 'Quero nome, preço e quantidade dos produtos de Limpeza com menos de 5 unidades.'],
    missionDescription: 'Mostre nome, preco e quantidade dos produtos de Limpeza com menos de 5 unidades.',
    hint: 'Liste apenas as três colunas pedidas (não use *). Use WHERE com AND para combinar os dois filtros.',
    resetOnEnter: false,
    validate(result) {
      if (result.error) return false
      return result.columns.length === 3 && colsMatch(result.columns, ['nome', 'preco', 'quantidade']) && result.rows.length > 0 &&
        result.rows.every(r => { const i = result.columns.findIndex(c => c.toLowerCase() === 'quantidade'); return Number(r[i]) < 5 })
    },
  },

  // MUNDO 3
  {
    world: 3, phase: 1, title: 'Do mais barato ao mais caro', isBoss: false,
    managerDialog: ['Um cliente perguntou qual é o produto mais em conta.', 'Me traz a lista ordenada do mais barato ao mais caro.'],
    missionDescription: 'Liste todos os produtos ordenados pelo preço do menor para o maior.',
    hint: 'Use ORDER BY ao final da query com a coluna de preço. Qual palavra-chave ordena do menor para o maior?',
    resetOnEnter: false,
    validate(result, queryState) {
      if (result.error || result.rows.length === 0) return false
      const expected = queryState('SELECT * FROM produtos ORDER BY preco ASC')
      return rowsEqual(result.rows, expected.rows, true)
    },
  },
  {
    world: 3, phase: 2, title: 'Quem está acabando primeiro?', isBoss: false,
    managerDialog: ['Preciso saber o que vai acabar primeiro para fazer reposição urgente.', 'Me ordena do menor estoque para o maior.'],
    missionDescription: 'Liste todos os produtos do menor estoque para o maior.',
    hint: 'Use ORDER BY com a coluna de quantidade e a direção crescente (ASC).',
    resetOnEnter: false,
    validate(result, queryState) {
      if (result.error) return false
      const expected = queryState('SELECT * FROM produtos ORDER BY quantidade ASC')
      return rowsEqual(result.rows, expected.rows, true)
    },
  },
  {
    world: 3, phase: 3, title: 'Entregas mais recentes', isBoss: false,
    managerDialog: ['Quero ver as últimas mercadorias que entraram aqui.', 'Me lista as mais recentes primeiro.'],
    missionDescription: 'Liste todos os produtos ordenados pela data de entrada, da mais recente à mais antiga.',
    hint: 'Para ver as mais recentes primeiro, use ORDER BY com a coluna de data de entrada e direção decrescente (DESC).',
    resetOnEnter: false,
    validate(result, queryState) {
      if (result.error) return false
      const expected = queryState('SELECT * FROM produtos ORDER BY data_entrada DESC')
      return rowsEqual(result.rows, expected.rows, true)
    },
  },
  {
    world: 3, phase: 4, title: 'Por categoria e preço', isBoss: false,
    managerDialog: ['Preciso de um relatório organizado por seção.', 'Dentro de cada seção, quero ver do mais barato para o mais caro.'],
    missionDescription: 'Liste os produtos ordenados por categoria (A-Z) e, dentro de cada categoria, por preço (menor ao maior).',
    hint: 'ORDER BY aceita múltiplas colunas separadas por vírgula, cada uma com sua direção.',
    resetOnEnter: false,
    validate(result, queryState) {
      if (result.error) return false
      const expected = queryState('SELECT * FROM produtos ORDER BY categoria ASC, preco ASC')
      return rowsEqual(result.rows, expected.rows, true)
    },
  },
  {
    world: 3, phase: 5, title: 'Lista de reposição de emergência', isBoss: true,
    managerDialog: ['Situação de emergência! Preciso da lista de reposição agora.', 'Só produtos com menos de 5 unidades, do mais crítico ao menos.', 'Em caso de empate no estoque, o mais caro tem prioridade.'],
    missionDescription: 'Produtos com menos de 5 unidades, ordenados por quantidade crescente e, em empate, por preço decrescente.',
    hint: 'Primeiro filtre com WHERE, depois ordene com ORDER BY usando dois critérios separados por vírgula.',
    resetOnEnter: false,
    validate(result, queryState) {
      if (result.error) return false
      const expected = queryState('SELECT * FROM produtos WHERE quantidade < 5 ORDER BY quantidade ASC, preco DESC')
      return rowsEqual(result.rows, expected.rows, true)
    },
  },

  // MUNDO 4
  {
    world: 4, phase: 1, title: 'Produto novo chegou', isBoss: false,
    managerDialog: [
      'Chegou um produto que nunca tivemos aqui: Sal 1kg!',
      'Cadastra ele no sistema com os dados abaixo:',
      'nome: \'Sal 1kg\' | categoria: \'Alimentos\' | preco: 2.50 | quantidade: 30',
    ],
    missionDescription: "Insira o produto 'Sal 1kg' na tabela produtos com: categoria='Alimentos', preco=2.50, quantidade=30. Os campos validade, data_entrada e fornecedor_id podem ser omitidos (NULL).",
    hint: "INSERT INTO produtos (nome, categoria, preco, quantidade) VALUES ('Sal 1kg', 'Alimentos', 2.50, 30)",
    resetOnEnter: true,
    validate(result, queryState) {
      if (result.error) return false
      const check = queryState("SELECT * FROM produtos WHERE nome = 'Sal 1kg'")
      return check && check.rows.length > 0
    },
  },
  {
    world: 4, phase: 2, title: 'Repondo o estoque', isBoss: false,
    managerDialog: [
      'Chegou mais Óleo de Soja! São 50 unidades a mais.',
      'O produto está cadastrado com id=3 e atualmente tem 3 unidades.',
      'Atualiza somando as 50 novas unidades à quantidade atual.',
    ],
    missionDescription: 'Atualize o produto id=3 (Óleo de Soja 900ml): some 50 à coluna quantidade. A quantidade atual é 3; o resultado deve ser 53.',
    hint: 'UPDATE produtos SET quantidade = quantidade + 50 WHERE id = 3',
    resetOnEnter: true,
    validate(result, queryState) {
      if (result.error) return false
      const check = queryState('SELECT quantidade FROM produtos WHERE id = 3')
      return check && check.rows.length > 0 && Number(check.rows[0][0]) === 53
    },
  },
  {
    world: 4, phase: 3, title: 'Preço errado', isBoss: false,
    managerDialog: [
      'Cometeram um erro! O Desinfetante 1L foi cadastrado com preço errado.',
      'Dados do produto: id=7 | nome=\'Desinfetante 1L\'',
      'Preço atual: 9.90 → Preço correto: 12.90',
    ],
    missionDescription: 'Corrija o preço do produto id=7 (Desinfetante 1L): atualize a coluna preco para 12.90.',
    hint: 'UPDATE produtos SET preco = 12.90 WHERE id = 7',
    resetOnEnter: true,
    validate(result, queryState) {
      if (result.error) return false
      const check = queryState('SELECT preco FROM produtos WHERE id = 7')
      return check && check.rows.length > 0 && Number(check.rows[0][0]) === 12.90
    },
  },
  {
    world: 4, phase: 4, title: 'Lote da semana', isBoss: false,
    managerDialog: [
      'Chegou o lote da semana! Três produtos novos para cadastrar:',
      '1) nome=\'Vinagre 500ml\'    | categoria=\'Alimentos\' | preco=3.20  | quantidade=25',
      '2) nome=\'Água Sanitária 1L\' | categoria=\'Limpeza\'   | preco=4.80  | quantidade=20',
      '3) nome=\'Energético 250ml\'  | categoria=\'Bebidas\'   | preco=7.50  | quantidade=35',
    ],
    missionDescription: 'Insira os três produtos acima na tabela produtos. Você pode usar três INSERTs separados por ; ou um único INSERT com múltiplos grupos de VALUES.',
    hint: "INSERT INTO produtos (nome, categoria, preco, quantidade) VALUES\n  ('Vinagre 500ml', 'Alimentos', 3.20, 25),\n  ('Água Sanitária 1L', 'Limpeza', 4.80, 20),\n  ('Energético 250ml', 'Bebidas', 7.50, 35)",
    resetOnEnter: true,
    validate(result, queryState) {
      if (result.error) return false
      const v = queryState("SELECT * FROM produtos WHERE nome = 'Vinagre 500ml'")
      const a = queryState("SELECT * FROM produtos WHERE nome LIKE '%Sanit%'")
      const e = queryState("SELECT * FROM produtos WHERE nome LIKE '%Energ%'")
      return v?.rows.length > 0 && a?.rows.length > 0 && e?.rows.length > 0
    },
  },
  {
    world: 4, phase: 5, title: 'Conferência pós-entrega', isBoss: true,
    managerDialog: [
      'Conferência pós-entrega! Três operações para fazer:',
      '1) INSERT: nome=\'Molho de Tomate 300g\' | categoria=\'Alimentos\' | preco=4.20 | quantidade=40',
      '2) UPDATE id=1 (Arroz 5kg):   quantidade atual=48  → somar +100  (resultado: 148)',
      '3) UPDATE id=2 (Feijão 1kg):  quantidade atual=30  → somar +60   (resultado: 90)',
    ],
    missionDescription: 'Execute três comandos separados por ;: um INSERT de produto novo e dois UPDATEs somando quantidade nos produtos id=1 e id=2.',
    hint: "INSERT INTO produtos (nome, categoria, preco, quantidade) VALUES ('Molho de Tomate 300g', 'Alimentos', 4.20, 40);\nUPDATE produtos SET quantidade = quantidade + 100 WHERE id = 1;\nUPDATE produtos SET quantidade = quantidade + 60 WHERE id = 2",
    resetOnEnter: true,
    validate(result, queryState) {
      if (result.error) return false
      const molho = queryState("SELECT * FROM produtos WHERE nome LIKE '%Molho%'")
      const arroz = queryState('SELECT quantidade FROM produtos WHERE id = 1')
      const feijao = queryState('SELECT quantidade FROM produtos WHERE id = 2')
      return molho?.rows.length > 0 && arroz?.rows.length > 0 && Number(arroz.rows[0][0]) >= 148 && feijao?.rows.length > 0 && Number(feijao.rows[0][0]) >= 90
    },
  },

  // MUNDO 5
  {
    world: 5, phase: 1, title: 'Produto descontinuado', isBoss: false,
    managerDialog: ['O Biscoito Cream 200g (id=12) foi descontinuado pelo fabricante.', 'Remove ele do sistema.'],
    missionDescription: 'Remova o produto com id=12 do sistema.',
    hint: 'Use DELETE FROM com WHERE. Qual coluna identifica unicamente cada produto?',
    resetOnEnter: true,
    validate(result, queryState) {
      if (result.error) return false
      const check = queryState('SELECT * FROM produtos WHERE id = 12')
      return check && check.rows.length === 0
    },
  },
  {
    world: 5, phase: 2, title: 'Lote vencido', isBoss: false,
    managerDialog: ['Fiscalização passou aqui! Todos os produtos com validade anterior a 2025 precisam sair.', 'Remove todos eles agora.'],
    missionDescription: "Remova todos os produtos com validade anterior a '2025-01-01'.",
    hint: 'Use DELETE com WHERE e comparação de data. O mesmo raciocínio do SELECT com datas se aplica aqui.',
    resetOnEnter: true,
    validate(result, queryState) {
      if (result.error) return false
      const check = queryState("SELECT * FROM produtos WHERE validade < '2025-01-01'")
      return check && check.rows.length === 0
    },
  },
  {
    world: 5, phase: 3, title: 'Fornecedor cancelado', isBoss: false,
    managerDialog: ['A Bebidas Express (id=4) encerrou o contrato conosco.', 'Remove o fornecedor do sistema.'],
    missionDescription: 'Remova o fornecedor com id=4 do sistema.',
    hint: 'DELETE FROM funciona em qualquer tabela. Identifique a tabela correta e use WHERE com o id.',
    resetOnEnter: true,
    validate(result, queryState) {
      if (result.error) return false
      const check = queryState('SELECT * FROM fornecedores WHERE id = 4')
      return check && check.rows.length === 0
    },
  },
  {
    world: 5, phase: 4, title: 'E se esquecer o WHERE?', isBoss: false, special: 'danger_lesson',
    managerDialog: ['Ei, alguém me disse que dá pra limpar a tabela de vez...', 'Tenta rodar DELETE FROM produtos sem nenhuma condição. Só pra ver.', '(A Profª Ana tá olhando. Confia nela.)'],
    missionDescription: 'Tente executar DELETE FROM produtos sem WHERE e veja o que acontece.',
    hint: 'Digite: DELETE FROM produtos (sem nenhuma condição WHERE) e execute.',
    resetOnEnter: true,
    validate(result) { return result.dangerousOperation === true },
  },
  {
    world: 5, phase: 5, title: 'Limpeza do fim do mês', isBoss: true,
    managerDialog: ['Fim do mês, hora da limpeza geral!', 'Remove todos os produtos vencidos (antes de 2025) E todos com quantidade zero.'],
    missionDescription: "Remova produtos com validade anterior a '2025-01-01' OU com quantidade igual a zero.",
    hint: 'Use DELETE com WHERE combinando duas condições com OR.',
    resetOnEnter: true,
    validate(result, queryState) {
      if (result.error) return false
      const vencidos = queryState("SELECT * FROM produtos WHERE validade < '2025-01-01'")
      const zerados = queryState('SELECT * FROM produtos WHERE quantidade = 0')
      return vencidos?.rows.length === 0 && zerados?.rows.length === 0
    },
  },

  // MUNDO 6
  {
    world: 6, phase: 1, title: 'Quantos produtos temos?', isBoss: false,
    managerDialog: ['Pergunta simples: quantos produtos diferentes temos cadastrados?'],
    missionDescription: 'Conte o total de produtos cadastrados.',
    hint: 'Use a função COUNT(*) para contar registros. Ela retorna um único número.',
    resetOnEnter: false,
    validate(result, queryState) {
      if (result.error) return false
      const expected = queryState('SELECT COUNT(*) FROM produtos')
      return result.rows.length === 1 && String(result.rows[0][0]) === String(expected.rows[0][0])
    },
  },
  {
    world: 6, phase: 2, title: 'Valor total do estoque', isBoss: false,
    managerDialog: ['Quanto vale tudo que está aqui no estoque?', 'Calcula o valor total pra mim.'],
    missionDescription: 'Calcule o valor total do estoque (soma de preço × quantidade de cada produto).',
    hint: 'Use SUM() com uma expressão que multiplica preço pela quantidade. SUM pode receber cálculos dentro dele.',
    resetOnEnter: false,
    validate(result, queryState) {
      if (result.error) return false
      const expected = queryState('SELECT SUM(preco * quantidade) FROM produtos')
      return result.rows.length === 1 && Math.abs(Number(result.rows[0][0]) - Number(expected.rows[0][0])) < 0.01
    },
  },
  {
    world: 6, phase: 3, title: 'Produtos por categoria', isBoss: false,
    managerDialog: ['Quantos itens tem em cada seção do mercado?', 'Me dá um resumo por categoria.'],
    missionDescription: 'Conte quantos produtos existem em cada categoria.',
    hint: 'Use GROUP BY com a coluna de categoria e COUNT(*) para contar dentro de cada grupo.',
    resetOnEnter: false,
    validate(result) {
      if (result.error) return false
      return result.columns.length >= 2 && colsMatch(result.columns, ['categoria']) && result.rows.length >= 3
    },
  },
  {
    world: 6, phase: 4, title: 'Categoria mais cara em média', isBoss: false,
    managerDialog: ['Qual seção tem o ticket médio mais alto?', 'Ordenado da mais cara para a mais barata.'],
    missionDescription: 'Mostre o preço médio por categoria, da mais cara para a mais barata.',
    hint: 'Use AVG() com GROUP BY para calcular a média por grupo. Combine com ORDER BY usando a função AVG para rankear.',
    resetOnEnter: false,
    validate(result) {
      if (result.error || !colsMatch(result.columns, ['categoria'])) return false
      const values = result.rows.map(r => Number(r[1]))
      return values.every((v, i) => i === 0 || v <= values[i - 1]) && result.rows.length >= 3
    },
  },
  {
    world: 6, phase: 5, title: 'Categorias com estoque baixo', isBoss: false,
    managerDialog: ['Quais seções estão precisando de reposição?', 'Mostra as categorias com estoque total abaixo de 20 unidades.'],
    missionDescription: 'Liste categorias cuja soma de quantidade total seja menor que 20.',
    hint: 'Use SUM(quantidade) com GROUP BY e HAVING para filtrar grupos com soma abaixo do valor pedido.',
    resetOnEnter: false,
    validate(result, queryState) {
      if (result.error) return false
      const expected = queryState('SELECT categoria, SUM(quantidade) FROM produtos GROUP BY categoria HAVING SUM(quantidade) < 20')
      return result.rows.length === expected.rows.length && result.rows.every(r => Number(r[1]) < 20)
    },
  },
  {
    world: 6, phase: 6, title: 'Relatório gerencial completo', isBoss: true,
    managerDialog: ['Preciso do relatório gerencial completo antes da reunião!', 'Por categoria: total de produtos, valor em estoque e preço médio.'],
    missionDescription: 'Por categoria: COUNT de produtos, SUM de preço×quantidade e AVG de preço.',
    hint: 'Você pode usar COUNT(*), SUM() e AVG() no mesmo SELECT. Agrupe pelo mesmo GROUP BY.',
    resetOnEnter: false,
    validate(result) {
      if (result.error) return false
      return result.columns.length >= 4 && colsMatch(result.columns, ['categoria']) && result.rows.length >= 3
    },
  },

  // MUNDO 7
  {
    world: 7, phase: 1, title: 'Qual fornecedor entregou o quê?', isBoss: false,
    managerDialog: ['Preciso saber qual fornecedor entrega cada produto.', 'Cruza a tabela de produtos com a de fornecedores.'],
    missionDescription: 'Mostre o nome de cada produto e o nome do seu fornecedor.',
    hint: 'Identifique qual coluna de produtos referencia fornecedores. Use essa ligação no ON do JOIN.',
    resetOnEnter: false,
    validate(result) {
      if (result.error) return false
      return result.columns.length >= 2 && result.rows.length > 0
    },
  },
  {
    world: 7, phase: 2, title: 'Produtos sem fornecedor cadastrado', isBoss: false,
    managerDialog: ['Precisamos identificar produtos sem fornecedor cadastrado.', 'Quais produtos não têm fornecedor no sistema?'],
    missionDescription: 'Liste os produtos que não têm fornecedor cadastrado.',
    hint: 'Use LEFT JOIN para incluir todos os produtos. Filtre com WHERE onde o id do fornecedor é NULL.',
    resetOnEnter: false,
    validate(result) { return !result.error },
  },
  {
    world: 7, phase: 3, title: 'Funcionário responsável por categoria', isBoss: false,
    managerDialog: ['Quem cuida de qual seção do mercado?', 'Cruza funcionários com as categorias de produtos.'],
    missionDescription: 'Mostre o nome do funcionário e a categoria de produto pela qual é responsável.',
    hint: 'Pense em qual coluna de funcionarios corresponde a alguma coluna de produtos para fazer a ligação.',
    resetOnEnter: false,
    validate(result) {
      if (result.error) return false
      return result.columns.length >= 2 && result.rows.length > 0
    },
  },
  {
    world: 7, phase: 4, title: 'Histórico por fornecedor', isBoss: false,
    managerDialog: ['Quanto cada fornecedor nos entregou no total?', 'Cruza fornecedores com as movimentações e soma as quantidades.'],
    missionDescription: 'Mostre o nome de cada fornecedor e o total de itens entregues (soma das movimentações).',
    hint: 'Faça JOIN entre fornecedores e movimentações pelo id do fornecedor. Agrupe por nome do fornecedor e use SUM.',
    resetOnEnter: false,
    validate(result) {
      if (result.error) return false
      return result.columns.length >= 2 && result.rows.length > 0 && result.rows.every(r => Number(r[1]) > 0)
    },
  },
  {
    world: 7, phase: 5, title: 'Auditoria final do mercado', isBoss: true,
    managerDialog: ['Inventário anual! Preciso do relatório mais completo que já fizemos.', 'Para cada produto: nome, fornecedor e total entregue nas movimentações.', 'É o relatório final. Você chegou até aqui — sei que consegue!'],
    missionDescription: 'Relatório: nome do produto, nome do fornecedor e total de unidades entregues (3 tabelas com GROUP BY).',
    hint: 'Encadeie dois JOINs: produtos → fornecedores → movimentações. Agrupe por produto e fornecedor.',
    resetOnEnter: false,
    validate(result) {
      if (result.error) return false
      return result.columns.length >= 3 && result.rows.length > 0
    },
  },
]

export function getPhase(world, phase) { return PHASES.find(p => p.world === world && p.phase === phase) }
export function getWorldPhases(world) { return PHASES.filter(p => p.world === world) }
export function getTotalPhases() { return PHASES.length }
export function getNextPhase(world, phase) {
  const wp = getWorldPhases(world)
  const idx = wp.findIndex(p => p.phase === phase)
  if (idx < wp.length - 1) return { world, phase: wp[idx + 1].phase }
  const nw = world + 1
  if (nw <= WORLDS.length) { const nwp = getWorldPhases(nw); if (nwp.length > 0) return { world: nw, phase: nwp[0].phase } }
  return null
}
