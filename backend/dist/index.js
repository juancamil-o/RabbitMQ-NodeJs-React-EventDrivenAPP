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
Object.defineProperty(exports, "__esModule", { value: true });
const InMemoryMessageRepository_1 = require("./adapters/memory/InMemoryMessageRepository");
const RabbitMQAdapter_1 = require("./adapters/rabbitmq/RabbitMQAdapter");
const server_1 = require("./adapters/http/server");
const MessageService_1 = require("./application/MessageService");
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        const rabbitMQUrl = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672';
        // Adapters
        const repository = new InMemoryMessageRepository_1.InMemoryMessageRepository();
        const rabbitMQAdapter = new RabbitMQAdapter_1.RabbitMQAdapter(rabbitMQUrl);
        // Wait for RabbitMQ to be ready (naive approach, better handled by docker orchestration or retry logic in adapter)
        yield rabbitMQAdapter.connect();
        // Application Service
        const messageService = new MessageService_1.MessageService(repository, rabbitMQAdapter, rabbitMQAdapter);
        // HTTP Server
        const httpServer = new server_1.HttpServer(messageService, 3000);
        httpServer.start();
    });
}
main().catch(console.error);
