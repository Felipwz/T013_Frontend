# Sistema de Chat com WebSocket e RabbitMQ

## 🎯 Descrição

Sistema de chat em tempo real com múltiplas salas independentes, utilizando WebSocket e RabbitMQ (com fallback para broadcast direto).

## 🚀 Funcionalidades Implementadas

### ✅ Duas Salas Independentes
- **Sala Aula** (`sala_aula`)
- **Sala Trabalho** (`sala_trabalho`)

Cada sala opera de forma completamente isolada:
- Mensagens enviadas na Sala A não aparecem na Sala B
- Cada sala possui seu próprio exchange fanout no RabbitMQ (quando disponível)
- Usuários podem trocar de sala a qualquer momento

### ✅ Seleção de Sala pelo Usuário
1. O usuário define seu nome ao entrar
2. Escolhe em qual sala deseja participar
3. Recebe apenas mensagens da sala selecionada
4. Pode sair e entrar em outra sala

### ✅ Arquitetura com RabbitMQ
- **Com RabbitMQ**: Cada sala tem seu exchange fanout independente
- **Sem RabbitMQ**: Sistema funciona com broadcast direto via WebSocket
- Reconexão automática do WebSocket em caso de desconexão

### ✅ Interface Visual
- Identificação clara da sala atual
- Exibição de mensagens em tempo real
- Notificações de entrada/saída de usuários
- Diferenciação visual entre mensagens próprias e de outros
- Design responsivo com Bootstrap 5

## 📦 Tecnologias Utilizadas

### Backend
- **Node.js** com Express
- **ws** - WebSocket Server
- **amqplib** - Cliente RabbitMQ
- **Chalk** - Logs coloridos

### Frontend
- **React 19** com TypeScript
- **Vite** - Build tool
- **Bootstrap 5** - UI Framework
- **Font Awesome** - Ícones

### Infraestrutura
- **RabbitMQ** - Message broker (opcional)
- **Docker** - Containerização

## 🔧 Como Executar

### 1. Instalar Dependências
\`\`\`bash
npm install
\`\`\`

### 2. Compilar Frontend
\`\`\`bash
npm run watch
\`\`\`

### 3. Iniciar Servidor
\`\`\`bash
npm run dev
\`\`\`

O servidor estará disponível em: http://localhost:3000

### 4. (Opcional) Iniciar RabbitMQ

Para usar o RabbitMQ (recomendado para produção):

\`\`\`bash
# Iniciar Docker Desktop primeiro

# Iniciar container RabbitMQ
docker-compose up -d rabbitmq-container
\`\`\`

Acesse o painel de gerenciamento: http://localhost:15672
- Usuário: admin
- Senha: admin

## 🧪 Como Testar

### Teste Básico (1 Usuário)
1. Acesse http://localhost:3000/chat
2. Digite seu nome e clique em "Entrar"
3. Escolha uma sala (Sala Aula ou Sala Trabalho)
4. Envie algumas mensagens

### Teste Completo (Múltiplos Usuários)

#### Teste 1: Mesma Sala
1. Abra http://localhost:3000/chat em **duas abas/janelas** diferentes
2. Na **Aba 1**: Entre como "Alice" e escolha "Sala Aula"
3. Na **Aba 2**: Entre como "Bob" e escolha "Sala Aula"
4. Envie mensagens de ambas as abas
5. ✅ **Resultado**: As mensagens devem aparecer nas duas abas

#### Teste 2: Salas Diferentes (Isolamento)
1. Abra http://localhost:3000/chat em **duas abas/janelas** diferentes
2. Na **Aba 1**: Entre como "Alice" e escolha "Sala Aula"
3. Na **Aba 2**: Entre como "Bob" e escolha "Sala Trabalho"
4. Envie mensagens de ambas as abas
5. ✅ **Resultado**: As mensagens NÃO devem aparecer na outra aba (salas isoladas)

#### Teste 3: Trocar de Sala
1. Entre em uma sala e envie algumas mensagens
2. Clique em "Trocar Sala"
3. Escolha a outra sala
4. ✅ **Resultado**: 
   - As mensagens antigas não devem aparecer
   - Você recebe notificação de entrada na nova sala
   - Começa a receber apenas mensagens da nova sala

#### Teste 4: Múltiplos Usuários (3+)
1. Abra http://localhost:3000/chat em **3 ou mais abas/janelas**
2. Configure:
   - **Aba 1**: "Alice" → Sala Aula
   - **Aba 2**: "Bob" → Sala Aula
   - **Aba 3**: "Carol" → Sala Trabalho
3. Envie mensagens de todas as abas
4. ✅ **Resultado**:
   - Alice e Bob veem mensagens um do outro
   - Carol não vê mensagens de Alice/Bob
   - Alice/Bob não veem mensagens de Carol

## 📋 Estrutura de Mensagens

### Tipos de Mensagens (type)

#### 1. join_room (Cliente → Servidor)
\`\`\`json
{
  "type": "join_room",
  "room": "sala_aula"
}
\`\`\`

#### 2. joined_room (Servidor → Cliente)
\`\`\`json
{
  "type": "joined_room",
  "room": "sala_aula",
  "timestamp": "2025-11-26T14:30:00.000Z"
}
\`\`\`

#### 3. chat_message (Cliente → Servidor)
\`\`\`json
{
  "type": "chat_message",
  "username": "Alice",
  "message": "Olá, pessoal!"
}
\`\`\`

#### 4. chat_message (Servidor → Clientes)
\`\`\`json
{
  "type": "chat_message",
  "room": "sala_aula",
  "username": "Alice",
  "message": "Olá, pessoal!",
  "timestamp": "2025-11-26T14:30:00.000Z"
}
\`\`\`

#### 5. user_joined (Servidor → Clientes)
\`\`\`json
{
  "type": "user_joined",
  "room": "sala_aula",
  "message": "Um usuário entrou na sala",
  "timestamp": "2025-11-26T14:30:00.000Z"
}
\`\`\`

#### 6. user_left (Servidor → Clientes)
\`\`\`json
{
  "type": "user_left",
  "room": "sala_aula",
  "message": "Um usuário saiu da sala",
  "timestamp": "2025-11-26T14:30:00.000Z"
}
\`\`\`

## 📁 Arquivos Criados/Modificados

### Novos Arquivos
- `config/websocket.js` - Servidor WebSocket com RabbitMQ
- `resources/js/React/hooks/useWebSocket.ts` - Hook React para WebSocket
- `resources/js/React/Pages/Chat/Chat.tsx` - Componente principal do chat
- `app/Http/Controllers/ViewChatController.js` - Controller da view
- `resources/views/chat.ejs` - Template EJS
- `CHAT_README.md` - Esta documentação

### Arquivos Modificados
- `server.js` - Integração do WebSocket Server
- `routes/web.js` - Rota /chat
- `docker-compose.yml` - Serviço RabbitMQ
- `package.json` - Dependências (ws, amqplib, nodemon)

## 🔍 Detalhes Técnicos

### Fluxo de Comunicação

#### Com RabbitMQ:
1. Cliente envia mensagem → WebSocket Server
2. Servidor publica no Exchange da sala → RabbitMQ
3. RabbitMQ distribui para todas as filas conectadas
4. Consumidores recebem → WebSocket Server
5. Servidor envia para todos os clientes da sala

#### Sem RabbitMQ (Fallback):
1. Cliente envia mensagem → WebSocket Server
2. Servidor faz broadcast direto para todos os WebSockets da sala
3. Mensagem chega instantaneamente aos clientes

### Vantagens do RabbitMQ
- ✅ Escalabilidade horizontal (múltiplos servidores)
- ✅ Persistência de mensagens (opcional)
- ✅ Garantia de entrega
- ✅ Load balancing automático

### Vantagens do Broadcast Direto
- ✅ Mais rápido (sem overhead de rede)
- ✅ Mais simples (sem dependências externas)
- ✅ Ideal para desenvolvimento local

## 🐛 Troubleshooting

### WebSocket não conecta
- Verifique se o servidor está rodando na porta 3000
- Confirme que o frontend foi compilado (`npm run watch`)
- Verifique no console do navegador por erros

### Mensagens não aparecem
- Confirme que ambos os usuários estão na **mesma sala**
- Verifique no console do servidor se as mensagens estão sendo recebidas
- Recarregue a página e tente novamente

### RabbitMQ não conecta
- Verifique se o Docker Desktop está rodando
- Execute: `docker-compose up -d rabbitmq-container`
- Aguarde ~10 segundos para o RabbitMQ inicializar
- O sistema funciona normalmente sem RabbitMQ (modo fallback)

## ✅ Checklist de Funcionalidades

- [x] Duas salas independentes (sala_aula e sala_trabalho)
- [x] Cada sala com seu próprio exchange fanout
- [x] Seleção de sala pelo usuário
- [x] Mensagens isoladas por sala
- [x] Registro visual da sala atual
- [x] Interface de chat completa
- [x] Hook useWebSocket funcionando
- [x] Padrões de mensagens JSON mantidos
- [x] Suporte a múltiplos usuários simultâneos
- [x] Trocar de sala sem recarregar página
- [x] Notificações de entrada/saída
- [x] Fallback sem RabbitMQ

## 🎓 Conceitos Demonstrados

1. **WebSocket** - Comunicação bidirecional em tempo real
2. **RabbitMQ** - Message broker com padrão fanout
3. **Exchange Fanout** - Broadcast para múltiplos consumidores
4. **React Hooks** - Custom hooks (useWebSocket)
5. **TypeScript** - Tipagem forte no frontend
6. **Docker** - Containerização de serviços
7. **Arquitetura Multi-Room** - Isolamento de contextos
8. **Fallback Strategy** - Sistema funcional sem dependências

---

**Autor:** Sistema implementado para aula de WebSocket + RabbitMQ  
**Data:** 26/11/2025
