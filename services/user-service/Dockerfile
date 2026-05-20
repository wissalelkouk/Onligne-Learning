FROM node:18-alpine

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm install --timeout=180000

COPY . .

EXPOSE 8002
CMD [ "node", "index.js" ]