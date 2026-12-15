FROM node:24-slim
WORKDIR /app
COPY package.json tsconfig.json ./
COPY src ./src
COPY blocks ./blocks
COPY intent ./intent
EXPOSE 8080
ENV PORT=8080
CMD ["node", "--experimental-sqlite", "src/server.ts"]
