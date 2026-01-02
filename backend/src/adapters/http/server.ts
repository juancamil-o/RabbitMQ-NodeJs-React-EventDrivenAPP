import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { MessageService } from '../../application/MessageService';

export class HttpServer {
    private app = express();
    private server = http.createServer(this.app);
    private io = new Server(this.server, {
        cors: {
            origin: "*", // Allow all for demo
            methods: ["GET", "POST"]
        }
    });

    constructor(private readonly messageService: MessageService, private readonly port: number = 3000) {
        this.app.use(cors());
        this.app.use(express.json());
        this.setupRoutes();
        this.setupSockets();
    }

    private setupRoutes() {
        this.app.get('/health', (req, res) => {
            res.send('OK');
        });

        this.app.get('/messages', async (req, res) => {
            const messages = await this.messageService.getMessages();
            res.json(messages);
        });

        this.app.post('/messages', async (req, res) => {
            try {
                const { content } = req.body;
                if (!content) {
                    res.status(400).send('Content is required');
                    return
                }
                const message = await this.messageService.createMessage(content);
                // Notify via socket immediately for "pending" state
                this.io.emit('message_created', message);
                res.status(201).json(message);
            } catch (error) {
                console.error(error);
                res.status(500).send('Internal Server Error');
            }
        });
    }

    private setupSockets() {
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
