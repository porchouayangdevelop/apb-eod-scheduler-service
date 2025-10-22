import {createPool} from "mariadb";
import {appConfig} from "./appConfig";

const config = {
	connectionLimit: 100,
	connectTimeout: 3000,
	acquireTimeout: 3000,
	socketPath: "",
	trace: true,
};

export const jobPool = createPool({
	host: appConfig.database?.external?.jgp.host,
	port: appConfig.database?.external?.jgp.port,
	user: appConfig.database?.external?.jgp.user,
	password: appConfig.database?.external?.jgp.password,
	database: appConfig.database?.external?.jgp.database,
	...config,
	
	connectAttributes: {
		_CLIENT_NAME: "jgp_job",
	},
});

export const businessDatePool = createPool({
	host: appConfig.database?.external?.core.host,
	port: appConfig.database?.external?.core.port,
	user: appConfig.database?.external?.core.user,
	password: appConfig.database?.external?.core.password,
	database: appConfig.database?.external?.core.database,
	...config,
});

export const storePool = createPool({
	host: appConfig.database?.internal.host,
	port: appConfig.database?.internal.port,
	user: appConfig.database?.internal.user,
	password: appConfig.database?.internal.password,
	database: appConfig.database?.internal.database,
	...config,
});
