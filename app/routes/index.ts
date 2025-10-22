import {
  FastifyError,
  FastifyInstance,
  FastifyPluginOptions,
  FastifyReply,
  FastifyRequest,
} from "fastify";
import {
  HealtErrorSchema,
  Health,
  HealthSchema,
  HealthError,
} from "../schema/index";

export default async function Route(
  fastify: FastifyInstance,
  options: FastifyPluginOptions
) {
  fastify.get(
    "/",
    {
      schema: {
        tags: ["health"],
        summary: "Health check",
        description: "Health check",
        response: {
          200: HealthSchema,
          500: HealtErrorSchema,
        },
      },
    },
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const healthData: Health = {
          status: "healthly",
          uptime: process.uptime(),
          timestamp: new Date().toISOString(),
          message: "",
          version: process.env.APP_VERSON || "1.0.0",
          environment: process.env.NODE_ENV as string,
          services: {
            database: {
              status: "connected",
              responseTime: 0,
              lastChecked: new Date().toISOString(),
            },
            redis: {
              status: "connected",
              responseTime: 0,
              lastChecked: new Date().toISOString(),
            },
          },
          memory: {
            used: process.memoryUsage().heapUsed,
            total: process.memoryUsage().heapTotal,
            percentage:
              (process.memoryUsage().heapUsed /
                process.memoryUsage().heapTotal) *
              100,
          },
          cpu: {
            usage: await getCpuUsage(),
            loadAverage: (await import("os")).loadavg(),
          },
        };
        return healthData;
      } catch (error: FastifyError | any) {
        fastify.log.error(error);
        return reply.status(500).send({
          status: "error",
          message: error.message,
          timestamp: new Date().toISOString(),
          code: error.code,
        });
      }
    }
  );

  // fastify.register(import("./auth.route"));
}

async function getCpuUsage() {
  return new Promise<number>((resolve, reject) => {
    const startUsage = process.cpuUsage();
    const startTime = Date.now();

    setTimeout(() => {
      const endUsage = process.cpuUsage(startUsage);
      const endTime = Date.now();
      const timeDiff = endTime - startTime;

      const usage = ((endUsage.user + endUsage.system) / 1000 / timeDiff) * 100;
      resolve(Math.min(usage, 100));
    }, 100);
  });
}
