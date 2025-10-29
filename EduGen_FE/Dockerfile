# Stage 1: Build the React application
FROM node:20-alpine as builder

WORKDIR /app

COPY package.json package-lock.json* ./ # Use package-lock.json* to support both package-lock.json and npm-shrinkwrap.json

RUN npm install

COPY . .

RUN npm run build

# Stage 2: Serve the application with a lightweight server
FROM node:20-alpine

WORKDIR /app

# Install 'serve' globally
RUN npm install -g serve

# Copy the built application from the builder stage
COPY --from=builder /app/dist ./dist

# Expose port 3000 (default for 'serve')
EXPOSE 3000

# Command to run the applicationnnn
CMD ["serve", "-s", "dist", "-l", "3000"]