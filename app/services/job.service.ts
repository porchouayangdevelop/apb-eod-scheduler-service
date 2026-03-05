import { FastifyInstance } from "fastify";
import { jobPool } from "../config/dbConfig";
import type { IBatch, IJob } from "../types/job";
import path from "path";
import fs from "fs";

import { ValidateError } from "../utils/validate.util";

const readSqlFile = (fileName: string) => {
  if (!fileName) {
    throw new ValidateError(`Required file name: ${fileName}`, "readSqlFile");
  }

  const sql = fs.readFileSync(
    path.resolve(process.cwd(), "sql", `${fileName}.sql`),
    "utf-8"
  );

  const params = (sql.match(/\?/g) || []).length;
  return { sql, params };
};

class JobService {
  private app: FastifyInstance | null = null;

  constructor(app: FastifyInstance) {
    this.app = app;
  }

  async jobHistory(job_num: string): Promise<IJob[]> {
    let connection;
    try {
      const str = readSqlFile("job");
      connection = await jobPool.getConnection();
      const rows = await connection.execute(str.sql, [job_num]);
      return rows;
    } catch (error) {
      this.app?.log.error({ error }, "Error get job");
      throw error;
    } finally {
      if (connection) connection.release();
    }
  }

  async batchHistory(bat_num: string): Promise<IBatch> {
    let connection;
    try {
      const sql = readSqlFile("batch");
      connection = await jobPool.getConnection();
      const rows = await connection.execute(sql.sql, [bat_num]);
      return rows;
    } catch (error) {
      this.app?.log.error({ error }, "Error get batch");
      throw error;
    } finally {
      if (connection) connection.release();
    }
  }
}

export default JobService;
