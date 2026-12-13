FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --ignore-scripts
COPY server.mjs agent.html agent.js ./
USER node
EXPOSE 3100
CMD ["node", "server.mjs"]
