import { config } from "dotenv";
import path from "path";

type DatabaseConfig = {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
};

type AppDatabase = {
  internal: DatabaseConfig;
  external?: Record<"core" | "ods" | "jgp", DatabaseConfig>;
};

interface AppConfig {
  server: {
    httpPort: number;
    httpHost: string;
  };

  database?: AppDatabase;
}

const env = process.env.NODE_ENV === "production" ? ".env.prod" : ".env";

console.log(`Loading environment variables from ${env}`);

const result = config({
  path: path.resolve(process.cwd(), env),
});

if (result.error) {
  console.error("Error loading environment variables:", result.error);
  throw result.error;
} else {
  console.log("Environment variables loaded successfully");
}

export const appConfig: AppConfig = {
  server: {
    httpPort: Number(process.env.HTTP_PORT),
    httpHost: process.env.HTTP_HOST as string,
  },
  database: {
    internal: {
      host: process.env.I_DB_HOST as string,
      port: Number(process.env.DB_PORT),
      user: process.env.I_DB_USER as string,
      password: process.env.I_DB_PASS as string,
      database: process.env.I_DB_NAME as string,
    },
    external: {
      core: {
        host: process.env.DB_HOST as string,
        port: Number(process.env.DB_PORT),
        user: process.env.CORE_DB_USER as string,
        password: process.env.CORE_DB_PASS as string,
        database: process.env.CORE_DB_NAME as string,
      },
      ods: {
        host: process.env.DB_HOST as string,
        port: Number(process.env.DB_PORT),
        user: process.env.ODS_DB_USER as string,
        password: process.env.ODS_DB_PASS as string,
        database: process.env.ODS_DB_NAME as string,
      },
      jgp: {
        host: process.env.JOB_DB_HOST as string,
        port: Number(process.env.DB_PORT),
        user: process.env.JOB_DB_USER as string,
        password: process.env.JOB_DB_PASS as string,
        database: process.env.JOB_DB_NAME as string,
      },
    },
  },
};
