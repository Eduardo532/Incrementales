import type { NotificationPayload } from '../contracts';

export interface ActiveNotification extends NotificationPayload {
  id: string;
  createdAt: number;
}

type Subscriber = (items: readonly ActiveNotification[]) => void;

export class NotificationQueue {
  private items: ActiveNotification[] = [];
  private readonly subscribers = new Set<Subscriber>();
  private readonly maxItems: number;
  private counter = 0;

  constructor(maxItems = 5) {
    this.maxItems = maxItems;
  }

  push(payload: NotificationPayload): ActiveNotification {
    this.counter += 1;
    const item: ActiveNotification = {
      id: `notif-${this.counter}-${Date.now()}`,
      createdAt: Date.now(),
      tone: payload.tone ?? 'info',
      durationMs: payload.durationMs ?? 3800,
      title: payload.title,
      ...(payload.body !== undefined ? { body: payload.body } : {}),
    };
    this.items = [...this.items, item].slice(-this.maxItems);
    this.emit();
    return item;
  }

  dismiss(id: string): void {
    this.items = this.items.filter((item) => item.id !== id);
    this.emit();
  }

  clear(): void {
    this.items = [];
    this.emit();
  }

  getAll(): readonly ActiveNotification[] {
    return this.items;
  }

  subscribe(listener: Subscriber): () => void {
    this.subscribers.add(listener);
    listener(this.items);
    return () => {
      this.subscribers.delete(listener);
    };
  }

  private emit(): void {
    for (const sub of this.subscribers) {
      sub(this.items);
    }
  }
}
