import { FastifyInstance } from "fastify";
import { jobPool } from "../config/dbConfig";
import { Connection, PoolConnection } from "mariadb";
import type { IBatch, IJob } from "../types/job";
import path from "path";
import fs from "fs";

import { ValidateError } from "../utils/validate.util";

const readFileSyncAsString = async (fileName: string) => {
  try {
    if (!fileName) {
      throw new ValidateError(`Required something: ${fileName}`, "");
    }

    const buffer = fs.readFileSync(
      path.resolve(process.cwd(), "sql", `${fileName}.sql`),
      "utf-8"
    );
    const sql: string = buffer.toString();

    const params = (sql.match(/\?/g) || []).length;
    return {
      sql,
      params,
    };
  } catch (error) {
    throw error;
  }
};

class JobService {
  private app: FastifyInstance | null = null;
  private pool = jobPool.getConnection();

  constructor(app: FastifyInstance) {
    this.app = app;
  }

  async jobHistory(job_num: string): Promise<IJob[]> {
    try {
      const str = await readFileSyncAsString("job");
      const rows = (await this.pool).execute(str.sql, [job_num]);
      return rows;
    } catch (error) {
      this.app?.log.error({ error }, "Error get job");
      throw error;
    } finally {
      if (this.pool) (await this.pool).release();
    }
  }

  async batchHistory(bat_num: string): Promise<IBatch> {
    try {
      const sql = await readFileSyncAsString("batch");

      const rows = (await this.pool).execute(sql.sql, [bat_num]);

      return rows;
    } catch (error) {
      this.app?.log.error({ error }, "Error get batch");
      throw error;
    } finally {
      if (this.pool) (await this.pool).release();
    }
  }
}

export default JobService;
