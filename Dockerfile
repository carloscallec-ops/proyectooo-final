FROM node:20-alpine

WORKDIR /app

# Copiar archivos raíz de dependencias
COPY package*.json ./

# Instalar dependencias backend
RUN npm install --omit=dev

# Copiar directorio del cliente
COPY client ./client

# Instalar dependencias del cliente y compilar interfaz React
WORKDIR /app/client
RUN npm install
RUN npm run build

# Volver a directorio de trabajo principal
WORKDIR /app

# Copiar código del servidor
COPY server.js ./

# Puerto expuesto por Railway (usa variable de entorno PORT)
ENV PORT=3001
ENV NODE_ENV=production

EXPOSE 3001

CMD ["npm", "start"]
