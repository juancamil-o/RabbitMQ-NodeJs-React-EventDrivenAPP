import amqp, { Connection, Channel, ChannelModel } from 'amqplib';
import { Message } from '../../domain/Message';
import { MessagePublisher, MessageConsumer } from '../../ports/MessagePorts';

export class RabbitMQAdapter implements MessagePublisher, MessageConsumer {
    private connection: ChannelModel | null = null;
    private channel: Channel | null = null;
    private readonly queueName = 'messages_queue';

    constructor(private readonly amqpUrl: string) { }

    async connect(): Promise<void> {
        try {
            this.connection = await amqp.connect(this.amqpUrl);
            this.channel = await this.connection.createChannel();
            await this.channel.assertQueue(this.queueName, { durable: true });
            console.log('Connected to RabbitMQ');
        } catch (error) {
            console.error('Failed to connect to RabbitMQ', error);
            // Retry logic could go here, but for simplicity we'll just log
            setTimeout(() => this.connect(), 5000);
        }
    }

    async publish(message: Message): Promise<void> {
        if (!this.channel) {
            throw new Error('RabbitMQ channel is not ready');
        }
        this.channel.sendToQueue(this.queueName, Buffer.from(JSON.stringify(message)));
        console.log(`Message published to queue: ${message.id}`);
    }

    async consume(onMessage: (message: Message) => Promise<void>): Promise<void> {
        if (!this.channel) {
            // Wait for connection
            await new Promise(resolve => setTimeout(resolve, 1000));
            if (!this.channel) return; // Should retry or throw
        }

        this.channel?.consume(this.queueName, async (msg) => {
            if (msg) {
                try {
                    const messageContent = JSON.parse(msg.content.toString());
                    // Reconstruct the Message object (ensure dates are parsed correctly if needed)
                    // Simple casting here for the prototype
                    const message: Message = {
                        ...messageContent,
                        createdAt: new Date(messageContent.createdAt)
                    };

                    await onMessage(message);
                    this.channel?.ack(msg);
                } catch (error) {
                    console.error('Error processing message', error);
                    // Depending on error, nack or ack to avoid infinite loop
                    this.channel?.nack(msg, false, false);
                }
            }
        });
    }
}
