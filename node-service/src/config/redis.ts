import { Queue, Worker, QueueEvents } from "bullmq";
// import { QueueScheduler } from "bullmq/dist/classes/queue-scheduler";
import IORedis from "ioredis";
import { env } from "./env";

export const redis = new IORedis(env.REDIS_URL);

export const trainQueue = new Queue("trainQueue", { connection: { url: env.REDIS_URL } });
new QueueEvents("trainQueue", { connection: { url: env.REDIS_URL } });

export function createWorker(name: string, processor: any) {
  return new Worker(name, processor, { connection: { url: env.REDIS_URL } });
}
