-- Banco D1 dos pedidos de jogos (functions/api/pedidos.js). Como criar e consultar: docs/PEDIDOS.md.
CREATE TABLE IF NOT EXISTS pedidos (
  id INTEGER PRIMARY KEY,
  dia TEXT NOT NULL,
  quem TEXT NOT NULL,    -- marca que só vale no dia; não dá para voltar dela ao IP
  chave TEXT NOT NULL,   -- nome do jogo sem acento, espaço nem "Pokémon", para juntar os iguais
  jogo TEXT NOT NULL,
  versao TEXT, pagina TEXT, console TEXT, tamanho INTEGER, codigo TEXT, base TEXT, titulo TEXT, sha1 TEXT, idioma TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS um_por_dia ON pedidos (dia, quem, chave);
CREATE TABLE IF NOT EXISTS sal (dia TEXT PRIMARY KEY, sal TEXT NOT NULL);
-- Do mais pedido para o menos pedido
CREATE VIEW IF NOT EXISTS ranking AS
  SELECT max(jogo) AS jogo, count(*) AS pedidos, max(dia) AS ultimo, group_concat(DISTINCT versao) AS versoes,
    group_concat(DISTINCT base) AS bases, count(DISTINCT sha1) AS roms, max(pagina) AS pagina, chave
  FROM pedidos GROUP BY chave ORDER BY pedidos DESC, ultimo DESC;
