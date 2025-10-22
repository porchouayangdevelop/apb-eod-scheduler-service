import { FastifyReply, FastifyRequest } from "fastify";
export const defaultOption = {
  disableRequestLogging: true,
  logger: {
    level: "info",
    transport: {
      target: "pino-pretty",
      options: {
        colorize: true,
        translateTime: "HH:MM:ss Z",
        ignore: "pid,hostname",
      },
    },
    serializers: {
      request(request: FastifyRequest) {
        return {
          method: request.method,
          url: request.url,
          path: request.routeOptions,
          parameters: request.params,
          headers: request.headers,
          body: request.body,
          hostname: request.hostname,
          remoteAddress: request.ip,
          remotePort: request.socket ? request.socket.remotePort : undefined,
        };
      },
      reply(reply: FastifyReply) {
        return {
          statusCode: reply.statusCode,
          headers:
            typeof reply.getHeaders === "function" ? reply.getHeaders() : {},
        };
      },
    },
  },
  bodyLimit: 50 * 1024 * 1024,
  connectionTimeout: 10 * 60 * 1000,
  keepAliveTimeout: 10 * 60 * 1000,
  
};
