-- Bugs e sugestões (functions/api/recados.js), no mesmo banco dos pedidos de jogos. Como criar e consultar: docs/PEDIDOS.md.
-- A tabela "sal", de tools/pedidos.sql, precisa existir.
CREATE TABLE IF NOT EXISTS recados (
  id INTEGER PRIMARY KEY,
  dia TEXT NOT NULL,
  quem TEXT NOT NULL,    -- marca que só vale no dia, diferente da dos pedidos; não dá para voltar dela ao IP
  tipo TEXT NOT NULL,    -- bug ou ideia
  texto TEXT NOT NULL,
  repetir TEXT, jogo TEXT, lugar TEXT, navegador TEXT, tela TEXT, idioma TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS recado_uma_vez ON recados (dia, quem, tipo, texto);
