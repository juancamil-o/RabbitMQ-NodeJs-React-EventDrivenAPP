export class Message {
    constructor(
        public readonly id: string,
        public readonly content: string,
        public readonly status: 'PENDING' | 'PROCESSED',
        public readonly createdAt: Date
    ) { }
}
