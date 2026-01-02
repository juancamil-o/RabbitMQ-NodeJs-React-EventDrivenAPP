"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RabbitMQAdapter = void 0;
const amqplib_1 = __importDefault(require("amqplib"));
class RabbitMQAdapter {
    constructor(amqpUrl) {
        this.amqpUrl = amqpUrl;
        this.connection = null;
        this.channel = null;
        this.queueName = 'messages_queue';
    }
    connect() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.connection = yield amqplib_1.default.connect(this.amqpUrl);
                this.channel = yield this.connection.createChannel();
                yield this.channel.assertQueue(this.queueName, { durable: true });
                console.log('Connected to RabbitMQ');
            }
            catch (error) {
                console.error('Failed to connect to RabbitMQ', error);
                // Retry logic could go here, but for simplicity we'll just log
                setTimeout(() => this.connect(), 5000);
            }
        });
    }
    publish(message) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!this.channel) {
                throw new Error('RabbitMQ channel is not ready');
            }
            this.channel.sendToQueue(this.queueName, Buffer.from(JSON.stringify(message)));
            console.log(`Message published to queue: ${message.id}`);
        });
    }
    consume(onMessage) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            if (!this.channel) {
                // Wait for connection
                yield new Promise(resolve => setTimeout(resolve, 1000));
                if (!this.channel)
                    return; // Should retry or throw
            }
            (_a = this.channel) === null || _a === void 0 ? void 0 : _a.consume(this.queueName, (msg) => __awaiter(this, void 0, void 0, function* () {
                var _a, _b;
                if (msg) {
                    try {
                        const messageContent = JSON.parse(msg.content.toString());
                        // Reconstruct the Message object (ensure dates are parsed correctly if needed)
                        // Simple casting here for the prototype
                        const message = Object.assign(Object.assign({}, messageContent), { createdAt: new Date(messageContent.createdAt) });
                        yield onMessage(message);
                        (_a = this.channel) === null || _a === void 0 ? void 0 : _a.ack(msg);
                    }
                    catch (error) {
                        console.error('Error processing message', error);
                        // Depending on error, nack or ack to avoid infinite loop
                        (_b = this.channel) === null || _b === void 0 ? void 0 : _b.nack(msg, false, false);
                    }
                }
            }));
        });
    }
}
exports.RabbitMQAdapter = RabbitMQAdapter;
