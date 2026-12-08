# Calculadora Tributária NAF

React com React Router e Context API no front-end. API Express com Prisma e PostgreSQL no back-end.

## Instalação local

Requisitos: Node.js 22.12 ou mais recente e PostgreSQL em execução.

1. Crie um banco chamado `calculadora_naf` pelo pgAdmin ou execute `CREATE DATABASE calculadora_naf;` no PostgreSQL.
2. Na raiz do projeto, execute `npm install`. Copie `.env.example` para `.env` e ajuste `DATABASE_URL` com seu usuário, senha e porta do PostgreSQL. Codifique caracteres reservados da senha como parte da URL.
3. Execute `npm run db:generate`, `npm run db:migrate` e `npm run db:seed`.
4. Em um terminal, execute `npm start`. Em outro, rode `npm run dev`. Acesse `http://localhost:5173`.

O seed preserva parâmetros que já tenham sido alterados no banco. Para as funções de e-mail, defina `EMAIL_USER` e `EMAIL_PASS` com uma conta Gmail e senha de app. Defina também `NAF_EMAIL` para o formulário de contato. O login preexistente requer `JWT_SECRET`.

## API REST

Use a URL da API, por padrão `http://localhost:3000`. Nas rotas de simulação, envie `X-Client-Id` com um UUID do navegador. Use o mesmo UUID para criar, consultar e excluir registros do próprio histórico. POSTs com corpo JSON usam `Content-Type: application/json`.

| Método e caminho | Requisição | Resposta |
| --- | --- | --- |
| `GET /health` | Sem corpo | 200 `{"status":"ok"}` |
| `GET /api/profissoes` | Sem corpo | 200 `[{"id":"medico","nome":"Médico(a)","usaFatorR":true}, ...]` |
| `GET /api/parametros?ano=2026` | Ano opcional, padrão 2026 | 200 com `ano` e `regras` (tabelas do IRPF, Simples, INSS e transição) |
| `POST /api/simulacoes` | `{"profissao":"medico","renda":10000,"custos":500,"folha":2800}` | 201 com resultado, memória de cálculo, série do ponto de equilíbrio e `id` |
| `POST /api/simulacoes/previa` | Mesmo corpo da criação | 200 com o comparativo e a memória de cálculo, sem gravação no histórico |
| `GET /api/simulacoes` | Sem corpo | 200 com lista de resultados resumidos, do mais recente ao mais antigo |
| `GET /api/simulacoes/1` | Sem corpo | 200 com resultado completo da simulação |
| `DELETE /api/simulacoes/1` | Sem corpo | 204, sem conteúdo |
| `POST /api/simulacoes/1/email` | `{"email":"pessoa@example.com"}` | 200 `{"message":"Comparativo enviado por e-mail."}` |
| `POST /api/contato` | `{"nome":"Ana","email":"ana@example.com","mensagem":"Tenho uma dúvida sobre a simulação."}` | 200 `{"message":"Mensagem enviada ao NAF."}` |

O exemplo de simulação para médico resulta em `"fatorR":0.28` e `"anexo":"Anexo III"`. Cada item de `pf.memoria` ou `pj.memoria` tem `tributo`, `base`, `aliquota` e `valor`, com deduções ou alíquotas de referência quando aplicáveis.

Erros seguem o formato `{"message":"Descrição do erro."}`. A API retorna 400 para entradas inválidas, 404 para recursos inexistentes ou fora do histórico do identificador, e 500 para falhas inesperadas.

## Parâmetros da simulação

A projeção anual usa as médias mensais informadas. O perfil das três profissões da versão anterior mantém as regras de enquadramento da calculadora original. Médico e dentista seguem o Fator R fornecido para o trabalho. A tabela do IRPF e seu redutor usam os valores oficiais de 2026. Para o Simples Nacional, as alíquotas de transição de CBS e IBS aparecem como referência, sem acréscimo ao DAS neste modelo.

O link compartilhado leva os parâmetros no endereço e abre diretamente o comparativo, calculado com os parâmetros tributários vigentes no banco. A abertura do link não grava histórico. A instalação local gera links para o endereço local. O histórico fica vinculado ao navegador que criou a simulação.
