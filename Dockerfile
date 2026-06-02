# Build Angular (docker profile uses /api via nginx proxy)
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build -- --configuration=docker

# Serve static files (~45 MB image)
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/healthcare-app/browser /usr/share/nginx/html
EXPOSE 80
