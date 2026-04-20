FROM node:18-alpine

# Install build tools needed by sharp (native image resizer)
RUN apk add --no-cache python3 make g++ vips-dev

WORKDIR /app

# Install dependencies first (layer cache)
COPY package*.json ./
RUN npm install --legacy-peer-deps

# Copy entire project (includes public/html/, views/, etc.)
COPY . .

# Set production env
ENV NODE_ENV=production

# Expose the port defined in config.env
EXPOSE 7000

# Start the server directly (no Parcel build needed — HTML is static)
CMD ["node", "server.js"]
