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
exports.MessageService = void 0;
const uuid_1 = require("uuid");
class MessageService {
    constructor(repository, publisher, consumer) {
        this.repository = repository;
        this.publisher = publisher;
        this.consumer = consumer;
    }
    createMessage(content) {
        return __awaiter(this, void 0, void 0, function* () {
            const message = {
                id: (0, uuid_1.v4)(),
                content,
                status: 'PENDING',
                createdAt: new Date()
            };
            yield this.repository.save(message);
            yield this.publisher.publish(message);
            return message;
        });
    }
    processMessage(message) {
        return __awaiter(this, void 0, void 0, function* () {
            // Simulate processing
            console.log(`Processing message: ${message.id}`);
            // Wait 10 seconds to simulate work
            yield new Promise(resolve => setTimeout(resolve, 10000));
            const processedMessage = Object.assign(Object.assign({}, message), { status: 'PROCESSED' });
            yield this.repository.updateStatus(processedMessage.id, 'PROCESSED');
            return processedMessage;
        });
    }
    getMessages() {
        return __awaiter(this, void 0, void 0, function* () {
            return this.repository.getAll();
        });
    }
    // Setup consumer listener
    startConsumer(onProcessed) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.consumer.consume((msg) => __awaiter(this, void 0, void 0, function* () {
                const processed = yield this.processMessage(msg);
                onProcessed(processed);
            }));
        });
    }
}
exports.MessageService = MessageService;
