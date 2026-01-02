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
exports.InMemoryMessageRepository = void 0;
class InMemoryMessageRepository {
    constructor() {
        this.messages = new Map();
    }
    save(message) {
        return __awaiter(this, void 0, void 0, function* () {
            this.messages.set(message.id, message);
        });
    }
    getAll() {
        return __awaiter(this, void 0, void 0, function* () {
            return Array.from(this.messages.values()).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        });
    }
    findById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.messages.get(id) || null;
        });
    }
    updateStatus(id, status) {
        return __awaiter(this, void 0, void 0, function* () {
            const message = this.messages.get(id);
            if (message) {
                this.messages.set(id, Object.assign(Object.assign({}, message), { status }));
            }
        });
    }
}
exports.InMemoryMessageRepository = InMemoryMessageRepository;
