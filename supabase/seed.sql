-- Biblioteca de exercicios inicial, alinhada ao plano semanal do objetivo "Volta ao Campo"
-- (BRIEFING.md secao 3.2). fase_minima = fase do objetivo a partir da qual o exercicio pode
-- entrar no plano (1 = liberado desde o inicio, 2 = so apos Base & Liberacao, 3 = so no pico).

insert into exercise_library (nome, grupo_muscular, equipamento, tags_restricao, fase_minima, descricao) values
  ('Ponte de gluteo unilateral', 'gluteo', 'nenhum', array['seguro_joelho', 'seguro_virilha'], 1, 'Ponte de gluteo com uma perna apoiada, foco em ativacao sem carga axial no joelho.'),
  ('Elevacao pelvica com barra', 'gluteo', 'barra', array['seguro_joelho'], 1, 'Hip thrust tradicional para forca de gluteo e posterior de coxa.'),
  ('Mesa flexora', 'posterior de coxa', 'maquina', array['seguro_joelho', 'seguro_virilha'], 1, 'Flexao de joelho em maquina, baixo estresse em quadril/virilha.'),
  ('Stiff unilateral com halteres', 'posterior de coxa', 'halteres', array['seguro_virilha'], 1, 'Trabalho de cadeia posterior e equilibrio, atencao a estabilidade de joelho.'),
  ('Prancha abdominal', 'core', 'nenhum', array['seguro_joelho', 'seguro_virilha'], 1, 'Isometria de core, base para estabilidade de tronco.'),
  ('Prancha lateral', 'core', 'nenhum', array['seguro_joelho', 'seguro_virilha'], 1, 'Estabilidade lateral de tronco e quadril.'),
  ('Dead bug', 'core', 'nenhum', array['seguro_joelho', 'seguro_virilha'], 1, 'Controle de core com movimento contralateral de baixo impacto.'),
  ('Aducao de quadril na polia', 'adutor', 'polia', array['seguro_joelho'], 1, 'Fortalecimento isolado de adutor, progressao controlada de carga.'),
  ('Aducao isometrica com bola entre os joelhos', 'adutor', 'bola', array['seguro_joelho'], 1, 'Ativacao de adutor de baixo impacto, indicado na fase de liberacao.'),
  ('Mobilidade de quadril 90/90', 'quadril', 'nenhum', array['seguro_joelho', 'seguro_virilha'], 1, 'Mobilidade rotacional de quadril, sem carga.'),
  ('Agachamento goblet', 'perna', 'halteres', array['seguro_virilha'], 1, 'Padrao de agachamento com carga leve/moderada, foco em tecnica.'),
  ('Afundo estatico', 'perna', 'halteres', array['seguro_virilha'], 1, 'Forca unilateral de perna, baixo impacto articular.'),
  ('Leg press', 'perna', 'maquina', array['seguro_virilha'], 1, 'Forca de perna guiada, permite controle fino de amplitude para o joelho.'),
  ('Mobilidade de tornozelo em parede', 'tornozelo', 'nenhum', array['seguro_joelho', 'seguro_virilha'], 1, 'Ganho de dorsiflexao, relevante para arranque e mudanca de direcao.'),
  ('Caminhada com elastico (monster walk)', 'gluteo', 'elastico', array['seguro_joelho'], 1, 'Ativacao de gluteo medio, suporte para estabilidade de joelho.'),
  ('Agachamento com salto (squat jump)', 'perna', 'nenhum', array['seguro_virilha'], 2, 'Pliometria basica, entra apos liberacao da fase de Base.'),
  ('Skater jump', 'perna', 'nenhum', array[]::text[], 2, 'Potencia lateral e estabilidade de joelho em desaceleracao, requer base pronta.'),
  ('Sprint em rampa curta', 'velocidade', 'nenhum', array[]::text[], 2, 'Aceleracao em subida leve, menor impacto excentrico que sprint plano.'),
  ('Arranque com mudanca de direcao (5-10m)', 'velocidade', 'cones', array[]::text[], 2, 'Trabalho direto de arranque e decisao no 1x1.'),
  ('Escada de agilidade', 'agilidade', 'escada de agilidade', array['seguro_joelho', 'seguro_virilha'], 1, 'Coordenacao e frequencia de passo, baixo impacto.'),
  ('Corrida lateral com carioca', 'agilidade', 'nenhum', array['seguro_virilha'], 1, 'Padrao de movimento multiplanar controlado.'),
  ('Sprint repetido (RSA, 6x20m)', 'resistencia a sprint', 'cones', array[]::text[], 3, 'Trabalho de pico, resistencia a sprints repetidos para transferencia ao jogo.'),
  ('Salto em profundidade (drop jump)', 'perna', 'caixa pliometrica', array[]::text[], 3, 'Pliometria de alta intensidade, apenas na fase de pico e apos liberacao total.'),
  ('Mobilidade de virilha em cavaleiro (couch stretch adutor)', 'adutor', 'nenhum', array['seguro_joelho', 'seguro_virilha'], 1, 'Alongamento ativo de adutor para prevencao.'),
  ('Caminhada em avanco com rotacao de tronco', 'mobilidade', 'nenhum', array['seguro_joelho', 'seguro_virilha'], 1, 'Mobilidade geral de quadril e tronco para aquecimento/recuperacao.');
