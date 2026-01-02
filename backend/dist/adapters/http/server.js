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
exports.HttpServer = void 0;
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const cors_1 = __importDefault(require("cors"));
class HttpServer {
    constructor(messageService, port = 3000) {
        this.messageService = messageService;
        this.port = port;
        this.app = (0, express_1.default)();
        this.server = http_1.default.createServer(this.app);
        this.io = new socket_io_1.Server(this.server, {
            cors: {
                origin: "*", // Allow all for demo
                methods: ["GET", "POST"]
            }
        });
        this.app.use((0, cors_1.default)());
        this.app.use(express_1.default.json());
        this.setupRoutes();
        this.setupSockets();
    }
    setupRoutes() {
        this.app.get('/health', (req, res) => {
            res.send('OK');
        });
        this.app.get('/messages', (req, res) => __awaiter(this, void 0, void 0, function* () {
            const messages = yield this.messageService.getMessages();
            res.json(messages);
        }));
        this.app.post('/messages', (req, res) => __awaiter(this, void 0, void 0, function* () {
            try {
                const { content } = req.body;
                if (!content) {
                    res.status(400).send('Content is required');
                    return;
                }
                const message = yield this.messageService.createMessage(content);
                // Notify via socket immediately for "pending" state
                this.io.emit('message_created', message);
                res.status(201).json(message);
            }
            catch (error) {
                console.error(error);
                res.status(500).send('Internal Server Error');
            }
        }));
    }
    setupSockets() {
        this.io.on('connection', (socket) => {
            console.log('Client connected');
            socket.on('disconnect', () => {
                console.log('Client disconnected');
            });
        });
        // Start listening to processed messages from the service/consumer
        this.messageService.startConsumer((processedMsg) => {
            console.log(`Broadcasting processed message: ${processedMsg.id}`);
            this.io.emit('message_processed', processedMsg);
        });
    }
    start() {
        this.server.listen(this.port, () => {
            console.log(`Server running on port ${this.port}`);
        });
    }
}
exports.HttpServer = HttpServer;
