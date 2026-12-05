
# Stage 1: Build React application
FROM node:22.19-alpine AS base

WORKDIR /app

# Update Alpine packages
RUN apk update && apk upgrade --no-cache

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build


# Stage 2: Production Nginx image
FROM nginx:stable-alpine3.23

# Update Alpine packages in the final runtime image
RUN apk update && apk upgrade --no-cache

COPY nginx.conf /etc/nginx/nginx.conf

COPY --from=base /app/dist /var/mates/dist

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
