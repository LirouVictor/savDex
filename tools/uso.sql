-- Contagem de uso (functions/api/uso.js), no mesmo banco D1 dos pedidos. Só totais por dia: docs/USO.md.
CREATE TABLE IF NOT EXISTS uso (
  dia TEXT NOT NULL,     -- em UTC
  evento TEXT NOT NULL,  -- um dos itens de src/uso/eventos.js
  n INTEGER NOT NULL,    -- em quantos aparelhos aconteceu no dia
  PRIMARY KEY (dia, evento)
) WITHOUT ROWID;
