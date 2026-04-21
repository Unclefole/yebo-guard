FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY dist/ dist/
COPY local_modules/ local_modules/
COPY yebo.policy.json ./
ENV YEBO_GUARD_PORT=7890
ENV YEBO_POLICY_PATH=/app/yebo.policy.json
EXPOSE 7890
CMD ["node", "dist/server.js"]
