/**
 * Email queue abstraction — decouples "an email should be sent" from the send
 * itself, so callers (checkout, admin) never block on templating/network.
 *
 * The launch implementation runs the job immediately in-process but does NOT
 * block the caller (fire-and-forget with error logging). The interface is the
 * seam for a durable queue (Redis/BullMQ/Cloud Tasks) later — swap the
 * implementation, callers unchanged.
 */

export interface EmailQueue {
  /** Schedule a send. Non-blocking: the caller does not await delivery. */
  enqueue(job: () => Promise<unknown>): void;
}

/** In-process, run-now queue. Errors are logged, never thrown into the caller. */
export const immediateEmailQueue: EmailQueue = {
  enqueue(job) {
    void Promise.resolve()
      .then(job)
      .catch((err) => {
        console.error("[email:queue] job failed:", err instanceof Error ? err.message : err);
      });
  },
};

let active: EmailQueue = immediateEmailQueue;

/** The active email queue. */
export function emailQueue(): EmailQueue {
  return active;
}

/** Test/infra hook: swap the queue (e.g. a synchronous queue in tests). */
export function setEmailQueue(queue: EmailQueue): void {
  active = queue;
}
