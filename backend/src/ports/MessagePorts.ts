import { Message } from '../domain/Message';

export interface MessageRepository {
    save(message: Message): Promise<void>;
    getAll(): Promise<Message[]>;
    findById(id: string): Promise<Message | null>;
    updateStatus(id: string, status: 'PENDING' | 'PROCESSED'): Promise<void>;
}

export interface MessagePublisher {
    publish(message: Message): Promise<void>;
}

export interface MessageConsumer {
    consume(onMessage: (message: Message) => Promise<void>): Promise<void>;
}
