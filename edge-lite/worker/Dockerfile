# Supply a reviewed immutable Node >=22 base image digest at build time.
ARG NODE_IMAGE
FROM ${NODE_IMAGE}
WORKDIR /app
COPY --chown=node:node api.mjs server.mjs glossa_edge.wasm ./
USER node
ENV GLOSSA_API_ENABLED=false GLOSSA_API_BIND=0.0.0.0 GLOSSA_API_PORT=8080
EXPOSE 8080
CMD ["node","server.mjs"]
