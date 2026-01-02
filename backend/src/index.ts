import { InMemoryMessageRepository } from './adapters/memory/InMemoryMessageRepository';
import { RabbitMQAdapter } from './adapters/rabbitmq/RabbitMQAdapter';
import { HttpServer } from './adapters/http/server';
import { MessageService } from './application/MessageService';

async function main() {
    const rabbitMQUrl = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672';

    // Adapters
    const repository = new InMemoryMessageRepository();
    const rabbitMQAdapter = new RabbitMQAdapter(rabbitMQUrl);

    // Wait for RabbitMQ to be ready (naive approach, better handled by docker orchestration or retry logic in adapter)
    await rabbitMQAdapter.connect();

    // Application Service
    const messageService = new MessageService(repository, rabbitMQAdapter, rabbitMQAdapter);

    // HTTP Server
    const httpServer = new HttpServer(messageService, 3000);
    httpServer.start();
}

main().catch(console.error);
