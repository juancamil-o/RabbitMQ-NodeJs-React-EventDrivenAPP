import { v4 as uuidv4 } from 'uuid';
import { Message } from '../domain/Message';
import { MessageRepository, MessagePublisher, MessageConsumer } from '../ports/MessagePorts';

export class MessageService {
    constructor(
        private readonly repository: MessageRepository,
        private readonly publisher: MessagePublisher,
        private readonly consumer: MessageConsumer
    ) { }

    async createMessage(content: string): Promise<Message> {
        const message: Message = {
            id: uuidv4(),
            content,
            status: 'PENDING',
            createdAt: new Date()
        };

        await this.repository.save(message);
        await this.publisher.publish(message);
        return message;
    }

    async processMessage(message: Message): Promise<Message> {

        console.log(`Processing message: ${message.id}`);

        // Wait 10 seconds to simulate work
        await new Promise(resolve => setTimeout(resolve, 10000));

        const processedMessage: Message = {
            ...message,
            status: 'PROCESSED'
        };

        await this.repository.updateStatus(processedMessage.id, 'PROCESSED');
        return processedMessage;
    }

    async getMessages(): Promise<Message[]> {
        return this.repository.getAll();
    }

    // Setup consumer listener
    async startConsumer(onProcessed: (msg: Message) => void) {
        await this.consumer.consume(async (msg) => {
            const processed = await this.processMessage(msg);
            onProcessed(processed);
        });
    }
}
