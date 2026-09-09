# ==========================================
# ETAPA 1: Instalação de Dev e Build (Compilação)
# ==========================================
FROM node:22-alpine AS builder
WORKDIR /app

LABEL org.opencontainers.image.source="https://github.com/LuisFelipeMarrote/fin"

# Copia os arquivos de gerenciamento de pacotes
COPY package*.json ./

# Copia a pasta do Prisma para gerar o Client (necessário ANTES do build)
COPY prisma ./prisma/

# Instala TODAS as dependências (incluindo devDependencies como typescript)
RUN npm ci

# Copia o restante do código-fonte e o arquivo tsconfig.json
COPY . .

# Executa o Prisma Generate (cria os tipos e o client do banco)
# Não é completamente necessário uma vez que o generate já ta dentro do projeto
RUN npx prisma generate

# Executa o script "build" (tsc) definido no seu package.json
RUN npm run build

# Remove as devDependencies para economizar espaço antes de copiar para a produção
RUN npm prune --omit=dev

# ==========================================
# ETAPA 2: Imagem Final de Produção (Apenas o Artefato)
# ==========================================
FROM node:22-alpine
WORKDIR /app

# Copia APENAS o código JavaScript compilado (pasta dist)
COPY --from=builder /app/dist ./dist

# Copia os módulos de produção limpos (sem typescript, nodemon, etc)
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/prisma ./prisma/
COPY --from=builder /app/prisma.config.ts ./prisma.config.ts

# Define a variável de ambiente para o Node rodar em modo de produção otimizado
ENV NODE_ENV=production

# Executa o script "start" (node dist/index.js)
CMD ["npm", "run", "start"]