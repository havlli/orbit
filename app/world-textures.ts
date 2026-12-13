import type { Body, BodyId, Destination } from './solar-data';

type Job = { id: BodyId; url: string; done: Promise<void>; finish: () => void };

/** Leave the opening free of unrelated downloads. Once the scene exists,
 * the latest flight can move ahead of background work without a second fetch. */
export class WorldTextures {
  private queue: Job[] = [];
  private jobs = new Map<BodyId, Job>();
  private active = 0;
  private stopped = false;

  constructor(
    worlds: readonly Body[],
    private readonly install: (id: BodyId, url: string) => Promise<void>,
  ) {
    for (const { id, texture } of worlds) {
      if (!texture || id === 'earth') continue;
      let finish!: () => void;
      const done = new Promise<void>((resolve) => {
        finish = resolve;
      });
      const job = { id, url: '/textures/solar/' + texture, done, finish };
      this.jobs.set(id, job);
      this.queue.push(job);
    }
  }

  prepare(destination: Destination, companion?: BodyId) {
    const priority = [
      destination === 'overview' ? 'sun' : destination,
      companion,
    ];
    const required = priority.flatMap((id) =>
      id && this.jobs.has(id) ? [this.jobs.get(id)!] : [],
    );
    const promoted = required.filter((job) => this.queue.includes(job));
    this.queue = [...new Set([...promoted, ...this.queue])];
    this.pump();
    return Promise.all(required.map((job) => job.done));
  }

  private pump() {
    while (!this.stopped && this.active < 2 && this.queue.length) {
      const job = this.queue.shift()!;
      this.active++;
      void this.install(job.id, job.url)
        .catch(() => {
          if (!this.stopped)
            console.warn('A planetary texture could not be loaded.', job.url);
        })
        .finally(() => {
          this.active--;
          this.jobs.delete(job.id);
          job.finish();
          this.pump();
        });
    }
  }

  dispose() {
    this.stopped = true;
    this.jobs.forEach((job) => job.finish());
    this.queue = [];
    this.jobs.clear();
  }
}
