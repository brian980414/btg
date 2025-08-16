FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Exporta el build a /build-output
CMD ["sh", "-c", "cp -r dist/* /build-output && tail -f /dev/null"]