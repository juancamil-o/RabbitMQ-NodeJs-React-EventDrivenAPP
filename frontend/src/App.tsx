import { useState, useEffect } from 'react';
import io from 'socket.io-client';
import './index.css';

// Inteface matching the backend Message entity
interface Message {
  id: string;
  content: string;
  status: 'PENDING' | 'PROCESSED';
  createdAt: Date;
}

const socket = io('http://localhost:3000');

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [connected, setConnected] = useState(socket.connected);

  useEffect(() => {
    // Connect to backend
    socket.on('connect', () => {
      setConnected(true);
      console.log('Connected to WebSocket');
    });

    socket.on('disconnect', () => {
      setConnected(false);
      console.log('Disconnected from WebSocket');
    });

    // Initial load
    fetch('http://localhost:3000/messages')
      .then(res => res.json())
      .then(data => setMessages(data))
      .catch(console.error);

    // Real-time updates
    socket.on('message_created', (newMessage: Message) => {
      setMessages(prev => [newMessage, ...prev]);
    });

    socket.on('message_processed', (processedMessage: Message) => {
      setMessages(prev =>
        prev.map(msg => msg.id === processedMessage.id ? processedMessage : msg)
      );
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('message_created');
      socket.off('message_processed');
    };
  }, []);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    try {
      await fetch('http://localhost:3000/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: inputText })
      });
      setInputText('');
    } catch (error) {
      console.error('Failed to send message', error);
    }
  };

  return (
    <div className="container">
      <h1>Event-Driven System</h1>
      <div className={`status ${connected ? 'online' : 'offline'}`}>
        {connected ? '● Online' : '○ Offline'}
      </div>

      <form onSubmit={sendMessage} className="message-form">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Enter a message to process..."
        />
        <button type="submit" disabled={!connected}>Send</button>
      </form>

      <div className="message-list">
        {messages.map((msg) => (
          <div key={msg.id} className={`message-item ${msg.status.toLowerCase()}`}>
            <span className="message-content">{msg.content}</span>
            <span className="message-status">{msg.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
