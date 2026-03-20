FROM node:22-slim

RUN apt-get update && \
    apt-get install -y --no-install-recommends qpdf && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json ./
RUN npm install --omit=dev && npm install typescript

COPY tsconfig.json ./
COPY src/ src/

RUN npx tsc

RUN npm remove typescript

VOLUME /data

EXPOSE 3000

CMD ["node", "dist/index.js"]
