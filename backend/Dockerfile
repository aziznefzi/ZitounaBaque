# Node.js LTS Alpine base image
FROM node:20-alpine

# Set working directory inside container
WORKDIR /app

# Copy package descriptors first to leverage Docker layer caching
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production || npm install --production

# Copy application source code
COPY . .

# Expose backend port
EXPOSE 3000

# Set environment defaults
ENV PORT=3000
ENV NODE_ENV=production

# Command to run application
CMD ["npm", "start"]
