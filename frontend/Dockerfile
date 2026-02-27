FROM node:18-alpine

WORKDIR /app

# Copy package.json and package-lock.json first to leverage Docker cache
COPY package.json package-lock.json* ./

# Install dependencies
RUN npm install

# Copy the rest of the application
COPY . .

# Expose the port Vite runs on
EXPOSE 8080

# Start the application, ensuring it binds to 0.0.0.0 for external access
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "8080"]
