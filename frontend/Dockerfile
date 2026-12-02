# frontend/Dockerfile

# --- Étape 1 : Build ---
FROM node:22-alpine AS builder

WORKDIR /app

ARG VITE_API_URL=https://ebeno-backend.onrender.com/api
ENV VITE_API_URL=$VITE_API_URL

COPY frontend/package*.json ./
RUN npm ci --legacy-peer-deps

COPY frontend/ .
COPY GUIDE_DEPLOIEMENT_UNIVERSITE.md /GUIDE_DEPLOIEMENT_UNIVERSITE.md
COPY INSTALL_SELF_HOSTED.md /INSTALL_SELF_HOSTED.md
RUN npm run build

# --- Étape 2 : Serveur Nginx ---
FROM nginx:alpine

# Copier le build dans Nginx
COPY --from=builder /app/build /usr/share/nginx/html

# Copier une config Nginx personnalisée pour le routing React
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
