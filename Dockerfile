# Build
FROM oven/bun:1.3-alpine AS builder
WORKDIR /app
COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile --production
COPY tsconfig.json ./
COPY src ./src
RUN bun build src/index.ts --compile --minify --outfile bot

# Run
FROM alpine:3.21
RUN apk add --no-cache ca-certificates tzdata libstdc++
WORKDIR /app
COPY --from=builder /app/bot .
EXPOSE 8080
CMD ["./bot"]
