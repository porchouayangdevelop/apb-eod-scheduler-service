export interface Database {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string | string[];
  connectionLimit: number;
  idleTimeout: number;
}

export interface Server {
  host: string;
  httpPort: number;
  httpsPort: number;

}

export interface BuildOptions {
  disableRequestLogging?: boolean;
  logger?: any;
  useHttps?: boolean;
  swaggerHost?: string;
}

export interface NetworkAddress {
  ipv4: string[];
  ipv6: string[];
}

export interface SwaggerHostConfig {
  host: string;
  schemes: string[];
  description: string;
}

interface Address {
  http: string[];
  https: string[];
}

export interface ServerInfo {
  address: NetworkAddress;
  swaggerUrls: Address;
  apiUrls: Address;
}

export interface ErrorResponse {
  statusCode: number;
  error: boolean;
  message: string;
  errorMessage: string;
  stack?: string;
}

export interface ServerInfoResponse {
  address: Address;
}

export interface CustomError extends Error {
  statusCode?: number;
}
