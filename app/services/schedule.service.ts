import { storePool } from "./../config/dbConfig";
import { FastifyInstance } from "fastify";
import { AsyncTask, SimpleIntervalJob, ToadScheduler } from "toad-scheduler";
import type { IBatch } from "../types/job";

class ValidateError extends Error {
  message: string;
  constructor(message: string) {
    super(message);
    this.message = message;
  }
}

class ScheduleService {
  private app: FastifyInstance | null = null;
  private scheduler: ToadScheduler;
  private pendingBatData: Map<string, IBatch> = new Map();
  // private pendingJobData:Map<string,AuthStoreData> = new Map();

  constructor(app: FastifyInstance) {
    this.app = app;
    this.scheduler = new ToadScheduler();
    this.setupAutoStoreJob();
  }

  private setupAutoStoreJob(): void {
    const taskPromise = new AsyncTask(
      "auto-store-task",
      async () => {
        try {
          await this.processPendingData();
          this.app?.log.info(`Running scheduled task...`);
        } catch (error: any) {
          this.app?.log.error(
            "Schedule auto store task failed:",
            error.message
          );
          throw error;
        }
      },
      (err: any) => {
        this.app?.log.error("Schedule auto store task failed", err);
      }
    );

    const jobPromise = new SimpleIntervalJob(
      {
        seconds: 1,
        runImmediately: true,
      },
      taskPromise,
      {
        id: "auto-store-job",
      }
    );

    
    // @ts-ignore
    const cronJob = new SimpleIntervalJob(
      {
        minutes: 5,
      },
      taskPromise,
      {
        id: "auto-store-job-1",
      }
    );

    this.app?.ready();
    this.scheduler.addSimpleIntervalJob(jobPromise);
    // this.scheduler.addSimpleIntervalJob(cronJob);
    this.app?.log.info("Auto store scheduler started - runs every 30 seconds");
  }

  public queueForStore(bat_num: string, data: IBatch): void {
    const existingData = this.pendingBatData.get(bat_num);

    this.pendingBatData.set(bat_num, {
      id: existingData?.id,
      bat_name: data.bat_name,
      bat_num: data.bat_num,
      bat_date: data.bat_date,
      start_time: data.start_time,
      end_time: data.end_time,
      usage_time: data.usage_time,
      status:data.status,
    });
  }

  private async processPendingData(): Promise<void> {
    if (this.pendingBatData.size === 0) return;

    let connection;
    try {
      connection = await storePool.getConnection();

      await connection.beginTransaction();

      const stores = Array.from(this.pendingBatData.values());
      for (const data of stores) {
        await this.storeToDatabase(data);
      }

      await connection.commit();

      this.pendingBatData.clear();
    } catch (error: any) {
      this.app?.log.error({}, error);
      if (connection) await connection.rollback();
      throw error;
    } finally {
      if (connection) await connection.release();
    }
  }

  private async storeToDatabase(data: IBatch): Promise<void> {
    let connection = await storePool.getConnection();
    try {
      // const existsRecord = await connection.execute(
      //   "select id from batch_schedule where id = ?",
      //   [data.id]
      // );

      await connection.execute(
        `insert into batch_schedule(bat_name,bat_num,bat_date,start_time,end_time,usage_time)
           value (?,?,?,?,?,?)`,
        [
          data.bat_name,
          data.bat_num,
          data.bat_date,
          data.start_time,
          data.end_time,
          data.usage_time,
        ]
      );
    } catch (error: any) {
      this.app?.log.error({ error }, "error store to database");
      throw error;
    } finally {
      if (connection) await connection.release();
    }
  }

  public async getLatestData(id: number): Promise<IBatch | null> {
    let connection = await storePool.getConnection();
    if (!id) {
      throw new ValidateError("Error: something wrong");
    }

    try {
      const result = await connection.execute(
        `select *from  batch_schedule where id = ?`,
        [id]
      );

      return result.length > 0 ? result[0] : null;
    } catch (error: any) {
      this.app?.log.error("Error cause:", error.message);
      throw error.message;
    } finally {
      if (connection) await connection.release();
    }
  }

  public async shutdown(): Promise<void> {
    try {
      await this.processPendingData();

      this.scheduler.stop();
    } catch (error: any) {
      this.app?.log.error("Error cause:", error.message);
    }
  }

  public getSchedulerStatus(): {
    isRunning: boolean;
    pendingItems: number;
  } {
    return {
      isRunning: this.scheduler.getById("auto-store-job") !== undefined,
      pendingItems: this.pendingBatData.size,
    };
  }
}

export default ScheduleService;
