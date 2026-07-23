# Briefing — App Personal de Treino (V1)
### Prompt de execução para Claude Code + VS Code

---

## 0. Instruções de Execução (leia isso primeiro)

Este documento é o briefing completo do projeto. Antes de escrever qualquer linha de código de produto, siga esta ordem:

1. Salve este briefing como arquivo permanente no projeto (`BRIEFING.md` na raiz do repositório), para que o contexto não se perca conforme o projeto evolui.
2. Desenhe o modelo de dados no Supabase (tabelas descritas na seção 6) antes de tocar em UI.
3. Faça o scaffold do projeto usando Next.js (App Router) + Tailwind CSS, configurado como PWA instalável (manifest, service worker, ícones). Next.js é a escolha recomendada aqui porque integra nativamente com Vercel (deploy) e com Supabase (client SDK), e suporta PWA sem gambiarra.
4. Crie o repositório Git e conecte a um projeto Vercel o quanto antes — mesmo com só a tela inicial funcionando. Não espere o app estar "pronto" pra ter uma versão em produção. Eu quero acompanhar a evolução real, não só localhost.
5. A partir daí, trabalhe em ciclos curtos: rode em localhost pra iterar rápido, e suba pra produção (Vercel) a cada incremento funcional (ex: "perfil salva no banco", "diário registra um dia", "calendário sincroniza"), não só no final.

**Ambiente de desenvolvimento (obrigatório):**

- **Localhost:** configure `npm run dev` funcionando desde o primeiro commit, rodando em `localhost:3000`, para eu testar localmente a cada mudança.
- **Produção (Vercel):** crie o projeto na Vercel conectado ao repositório Git (GitHub) desde o início do projeto — não deixe isso pra depois. Cada push na branch principal deve gerar um deploy automático em produção; se usar branches de feature, configure também os Preview Deployments da Vercel.
- **Variáveis de ambiente:** as chaves do Supabase (URL e anon key) devem estar tanto no `.env.local` quanto configuradas nas Environment Variables do projeto na Vercel.
- Ao final de cada etapa concluída, me informe: (a) o que rodar em localhost pra testar, e (b) o link de produção atualizado na Vercel.

---

## 1. Visão Geral

Este não é um app de projeto único — é **um personal permanente**. O primeiro conteúdo dentro dele é o objetivo "Volta ao Campo", mas o app precisa sobreviver a esse objetivo: quando ele terminar ou mudar, o app continua sendo o personal do usuário, com histórico preservado e espaço pra novos objetivos.

**Usuário:** Ricardo (Rica), 25 anos, lateral direito / ala em futebol de várzea.

**Rotina para encaixar o app:**
- Segunda e terça: presencial no escritório (Av. Paulista)
- Quarta a sexta: remoto, mais flexibilidade de horário
- Sábado: jogo de várzea, 90 minutos
- Domingo: recuperação

---

## 2. Perfil do Usuário (dados corporais base)

| Medida | Valor atual | Meta / referência |
|---|---|---|
| Altura | 173 cm | — |
| Peso | 65 kg | 68–70 kg |
| IMC | ~21.7 | peso saudável/atlético — manter |
| Peito/tórax | 92 cm | — |
| Cintura | 77 cm | — |
| Quadril | 92 cm | — |
| Cintura/Quadril | 0.84 | < 0.90 — manter |
| Braço (bíceps) | 29 cm | 32–34 cm |
| Coxa | 50 cm | manter |
| Panturrilha | 34 cm | manter (simetria com coxa) |

Silhueta em V invertido, boa definição muscular, baixo percentual de gordura estimado. Ponto de atenção: cintura/quadril — não subir demais a cintura de roupas (isso é referência de estilo, não de treino, mas parte da mesma ficha de origem).

**Histórico atlético:** já teve uma fase de 6 meses treinando regularmente (academia + treino de futebol/explosão) há 1-2 anos — foi a melhor fase como atleta. Parou de frequentar academia com regularidade há ~2 anos por rotina de trabalho.

**Pontos de atenção física atual:** fraqueza relatada no joelho esquerdo e mobilidade da virilha, com cãibras e dor pós-jogo. **Isso deve estar visível no app como um aviso persistente:** avaliação com fisioterapeuta esportivo antes de qualquer progressão pesada de trabalho explosivo/pliométrico.

---

## 3. Arquitetura do App (4 módulos)

O app é dividido em módulos independentes que se conectam, mas não dependem uns dos outros para existir:

### 3.1 Perfil
Dados corporais fixos, atualizados ao longo do tempo (peso, medidas). É a "verdade atual" sobre o usuário — não pertence a nenhum objetivo específico.

### 3.2 Objetivos
Módulo de metas/projetos. Cada objetivo tem: nome, prazo, fases, métricas-alvo. Quando um objetivo é concluído ou substituído, ele fica arquivado como histórico — não é apagado nem "resetado". O usuário pode ter múltiplos objetivos ao longo do tempo sem precisar reconstruir o app.

**Primeiro objetivo cadastrado — "Volta ao Campo":**
- Duração: 12 semanas
- Meta: recuperar explosão de arranque, decisão rápida no 1x1, resistência a sprints repetidos; reduzir risco de reincidência no joelho/virilha
- Fases:
  1. **Semanas 1–4 — Base & Liberação:** avaliação de fisio, fortalecimento de adutor/joelho, mobilidade. Sem trabalho explosivo pesado.
  2. **Semanas 5–8 — Construção de Potência:** pliometria e sprints entram gradualmente, conforme liberação.
  3. **Semanas 9–12 — Pico & Transferência:** intensidade máxima nos treinos, transferência direta pro jogo de sábado.

**Plano semanal de referência (dentro do objetivo atual):**
- **Segunda** (escritório, curto, 30-40min): posterior de coxa, glúteo, core — sem explosão
- **Terça**: descanso ativo
- **Quarta** (remoto, sessão principal): força de perna + potência gradual
- **Quinta** (remoto): velocidade e reação — arranque, agilidade, mudança de direção (ataca diretamente a queixa de "telegrafar" no drible)
- **Sexta** (remoto): mobilidade e prevenção — adutor, quadril, tornozelo
- **Sábado**: jogo (90 min)
- **Domingo**: recuperação ativa

### 3.3 Diário (log diário)
Registro do dia a dia, **independente de qual objetivo está ativo**. Campos: água (contador de copos/ml), checklist de treino do dia (puxado do objetivo ativo, se houver), alimentação (tags rápidas: comida caseira / fast food / refrigerante / sem exceções), peso (opcional, ideal 1x/semana), observação livre.

Cada registro é gravado por data — permite editar dias passados sem perder o que já tinha sido salvo.

### 3.4 Evolução
Painéis e tendências que atravessam objetivos e não resetam quando um objetivo termina:
- Sequência de dias registrando (streak)
- % de aderência ao treino (últimos 7/14 dias)
- Média de hidratação
- Tendência de peso corporal (gráfico) com meta do objetivo ativo sobreposta
- Histórico dos últimos registros

---

## 4. Stack Técnica

- **Framework:** Next.js (App Router), TypeScript, Tailwind CSS
- **PWA:** manifest.json, service worker, ícone na identidade visual
- **Backend/dados:** Supabase (Postgres + Auth)
- **Autenticação:** Supabase Auth (uso pessoal, sem cadastro público)
- **Deploy:** Vercel via GitHub, deploy automático a cada push na branch principal, Preview Deployments para branches de feature
- **Integração de calendário:** Google Calendar API (OAuth 2.0) — ao aprovar os treinos programados da semana, o app cria os eventos automaticamente no Google Calendar do usuário, com duração e horário definidos, pra gerenciar os blocos de tempo de treino

---

## 5. Direção Visual

Referência: dashboards de fitness escuros com laranja/preto (não estética "HUD sci-fi" — descartada por ser tech demais).

- **Fundo:** cinza-carvão bem escuro (não preto puro)
- **Accent:** laranja, usado com moderação — números, barras, anéis de progresso (não em tudo)
- **Cards:** escuros, arredondados, com boa respiração (não apertados)
- **Indicadores circulares de progresso** (estilo anéis) para os KPIs principais: água, peso, aderência
- **Contador de streak** em destaque (dias seguidos de registro)
- **Gráfico de barras** para histórico semanal de peso
- **Conceito por trás do visual:** o corpo como um sistema sendo monitorado — sem virar linguagem de ficção científica, mas com a sensação de "estou acompanhando meus próprios dados de performance"

---

## 6. Modelo de Dados (Supabase) — ponto de partida sugerido

Tabelas:
- **profile** — dados corporais, histórico versionado por data
- **objectives** — nome, data_inicio, data_fim, status, fases
- **exercise_library** — nome, grupo_muscular, equipamento, tags_restricao (ex. "seguro_joelho"/"seguro_virilha"), descrição
- **workout_plan** — treinos programados, referenciando exercise_library, vinculados ao objetivo ativo
- **daily_log** — data, água, exercícios_feitos, alimentação, peso opcional, nota
- **progress_photos** — data + referência no Supabase Storage

A montagem de treino deve sempre escolher exercícios já existentes na `exercise_library` — nunca gerar nome de exercício novo em tempo real, eliminando risco de alucinação.

---

## 7. Funcionalidades — Escopo do V1

**Incluído no V1:**
1. Perfil com dados corporais (cadastro inicial + atualização ao longo do tempo)
2. Objetivo "Volta ao Campo" com as 3 fases e plano semanal
3. Diário: registro de água, treino (checklist), alimentação, peso opcional, nota
4. Evolução: streak, aderência, hidratação média, gráfico de peso, histórico
5. Aprovação de treinos da semana → sincronização com Google Calendar
6. Biblioteca de exercícios curada (banco fechado com tags: grupo muscular, equipamento, restrições — ex. "seguro pra joelho/virilha") — a montagem de treino escolhe **apenas** exercícios dessa biblioteca, de acordo com a fase do objetivo ativo e restrições do usuário. Isso evita qualquer alucinação de exercício inexistente: a "inteligência" do personal combina o que já existe e foi validado no banco, nunca gera nome novo do zero.
7. Lembrete/notificação do treino do dia
8. Fotos de progresso (upload + comparação ao longo do tempo)

**Fora do escopo do V1** (arquitetura já comporta adicionar depois, sem redesenho):
- Histórico de lesões/dores cruzado com desempenho
- Integração com o app/agente do Galeão FC

---

## 8. Referência de Protótipo

Já existe um protótipo funcional em HTML (visual anterior, verde campo + flare) com: registro diário persistente, dashboard de fases com slider de semana, cards de nutrição (água, proteína, creatina, whey), e engine de streak/aderência/tendência de peso. A lógica funcional desse protótipo (estrutura de dados do diário, cálculo de streak/aderência, sparkline de peso) pode ser usada como referência de comportamento — o visual será refeito na nova direção (laranja/preto) descrita na seção 5.
