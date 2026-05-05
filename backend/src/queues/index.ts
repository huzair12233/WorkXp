import { Queue, Worker, QueueEvents } from 'bullmq';
import IORedis from 'ioredis';

const connection = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

const prefix = process.env.QUEUE_PREFIX ?? 'workxp';

// Queues
export const emailQueue = new Queue('email', { connection, prefix });
export const notificationQueue = new Queue('notification', { connection, prefix });

// Queue events (for monitoring)
export const emailQueueEvents = new QueueEvents('email', { connection, prefix });

// Workers — attach processors as needed
export const emailWorker = new Worker(
  'email',
  async (job) => {
    console.info(`Processing email job ${job.id}:`, job.name);
    // TODO: implement email sending (e.g. via Resend / Nodemailer)
  },
  { connection, prefix }
);

emailWorker.on('completed', (job) => console.info(`Email job ${job.id} completed`));
emailWorker.on('failed', (job, err) => console.error(`Email job ${job?.id} failed:`, err));
