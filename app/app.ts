import Fastify, {FastifyError, FastifyInstance, FastifyReply, FastifyRequest, FastifyServerOptions,} from "fastify";
import {TypeBoxTypeProvider} from "@fastify/type-provider-typebox";
import type {BuildOptions} from "./types/index";
import {defaultOption} from "./utils/defaultOption";
import scalar from "@scalar/fastify-api-reference";
import swagger from "@fastify/swagger";
import cors from "@fastify/cors";
import fastifyStatic from "@fastify/static";
import multiPart from "@fastify/multipart";
import rateLimit from "@fastify/rate-limit";
import path from "path";
import {appConfig} from "./config/appConfig";
import ScheduleService from "./services/schedule.service";
import JobService from "./services/job.service";

const buildApp = async (options: BuildOptions) => {
	const defaultOptions: FastifyServerOptions = defaultOption;
	
	const finalOptions: FastifyServerOptions = {...defaultOptions, ...options};
	
	const app: FastifyInstance =
		Fastify(finalOptions).withTypeProvider<TypeBoxTypeProvider>();
	
	// middlewares
	await app.register(cors, {
		origin: "*",
	});
	
	await app.register(rateLimit, {
		max: 100,
		timeWindow: 1,
	});
	
	await app.register(multiPart, {
		limits: {
			fieldNameSize: 100, // Max field name size in bytes
			fieldSize: 100, // Max field value size in bytes
			fields: 10, // Max number of non-file fields
			fileSize: 1000000, // For multipart forms, the max file size in bytes
			files: 1, // Max number of file fields
			headerPairs: 2000, // Max number of header key=>value pairs
			parts: 1000, // For multipart forms, the max number of parts (fields + files)
		},
	});
	
	await app.register(fastifyStatic, {
		root: path.resolve(process.cwd(), "public"),
		prefix: "/public/resources",
		constraints: {host: appConfig.server.httpHost},
	});
	
	app.register(import("@fastify/throttle"), {
		bytesPerSecond: 1024 * 1024, // 1MB/s
		streamPayloads: true, // throttle the payload if it is a stream
		bufferPayloads: true, // throttle the payload if it is a Buffer
		stringPayloads: true, // throttle the payload if it is a string
	});
	
	app.register(import("@fastify/sensible"));
	
	await app.register(swagger, {
		swagger: {
			info: {
				title: "APB JOB from HSG batch API",
				description:
					"APB JOB from HSG batch API  with typescript power by fastify, documentation reference by scalar",
				version: "1.0.0",
			},
			// host: swaggerOptions.host,
			// schemes: swaggerOptions.schemes,
			consumes: ["application/json"],
			produces: ["application/json"],
		},
	});
	
	await app.register(scalar, {
		routePrefix: "/docs",
		configuration: {
			title: "Fastify API Service Documentation",
			theme: "bluePlanet",
		},
	});
	
	app.register(import("@fastify/schedule"));
	
	app.register(import("./routes/index"), {prefix: "/api/v1"});
	
	
	const scheduleService = new ScheduleService(app);
	const jobService = new JobService(app);
	
	scheduleService.queueForStore('20250901221033', {
	  bat_name:'report',
	  bat_num:'20250901221033',
	  bat_date:'2025-09-01',
	  start_time:'10:10:33 PM',
	  end_time:'01:59:12 AM',
	  usage_time:'03:48:39',
	  status:''
	})
	
	
	app.decorate("scheduleService", scheduleService);
	
	await jobService.jobHistory('20250903');
	const batch = await jobService.batchHistory('20250903');
	
	console.log(batch);
	
	
	app.get(
		"/api/v1/status",
		async (_request: FastifyRequest, reply: FastifyReply) => {
			try {
				const status = scheduleService.getSchedulerStatus();
				
				return reply.status(200).send({
					code: 200,
					message: "Success",
					data: status,
				});
			} catch (error) {
				app.log.error(error)
				return {
					error: true,
					code: 500,
					message: error,
				};
			}
		}
	);
	
	app.setErrorHandler(
		(error: FastifyError, _request: FastifyRequest, reply: FastifyReply) => {
			reply.status(error.statusCode || Number(500)).send({
				statusCode: error?.statusCode || Number(500),
				error: error?.message,
				stack: error?.stack,
			});
		}
	);
	
	app.setNotFoundHandler((_request: FastifyRequest, reply: FastifyReply) => {
		reply.status(Number(404)).send({
			statusCode: Number(404),
			error: "Not Found",
			message: "The requested resource could not be found.",
		});
	});
	
	return app;
};

export default buildApp;
