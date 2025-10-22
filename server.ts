import {appConfig} from "./app/config/appConfig";
import buildApp from "./app/app";
import GracefulServer from "@gquittet/graceful-server";

import {businessDate} from "./app/services/business.service";

class server {
	// private app: FastifyInstance | null = null;
	
	startServer = async () => {
		const app = await buildApp({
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
			},
		});
		
		const httpPort: number = appConfig.server.httpPort;
		const httHost: string = appConfig.server.httpHost;
		
		const gracefulServer = GracefulServer(app.server);
		
		gracefulServer.on(GracefulServer.READY, () => {
			app.log.info("Server is ready");
		});
		
		gracefulServer.on(GracefulServer.SHUTTING_DOWN, () => {
			app.log.warn("Server is shutting down");
		});
		
		gracefulServer.on(GracefulServer.SHUTDOWN, (error: any) => {
			app.log.error("Server is down because of", error.message);
		});
		
		try {
			console.log(`CurrentDate: ${await businessDate()}`);
			
			await app.listen({port: httpPort, host: httHost});
			app.log.info(`Server Starting on HTTP:${httHost}, PORT:${httpPort}`);
			
			app.log.info(
				`Swagger documentation support on http://${"10.2.6.142"}:${httpPort}/docs`
			);
			gracefulServer.setReady();
		} catch (error) {
			app.log.error(error);
			process.exit(1);
		}
	};
}

const instanceServer = new server();

instanceServer.startServer().then();
