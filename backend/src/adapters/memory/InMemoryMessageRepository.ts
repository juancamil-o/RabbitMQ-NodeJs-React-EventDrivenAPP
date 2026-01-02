import { Message } from '../../domain/Message';
import { MessageRepository } from '../../ports/MessagePorts';

export class InMemoryMessageRepository implements MessageRepository {
    private messages: Map<string, Message> = new Map();

    async save(message: Message): Promise<void> {
        this.messages.set(message.id, message);
    }

    async getAll(): Promise<Message[]> {
        return Array.from(this.messages.values()).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }

    async findById(id: string): Promise<Message | null> {
        return this.messages.get(id) || null;
    }

    async updateStatus(id: string, status: 'PENDING' | 'PROCESSED'): Promise<void> {
        const message = this.messages.get(id);
        if (message) {
            this.messages.set(id, { ...message, status });
        }
    }
}
