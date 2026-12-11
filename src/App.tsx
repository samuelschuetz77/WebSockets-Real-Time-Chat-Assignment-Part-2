import { useEffect, useRef, useState } from 'react';
import './App.css';

function App() {
  type ChatMessage = { username:string; text: string; timestamp: number};

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [username, setUsername] = useState('');
  const [input, setInput] = useState('');
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState('');
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const socket = new WebSocket('ws://localhost:8080');
    socketRef.current = socket;

    socket.onopen = () => {
      console.log('Connected to server!');
      setConnected(true);
    };

    socket.onmessage = (event) => {
      try {
        const msg: ChatMessage = JSON.parse(event.data);
        setMessages((previous) => [...previous, msg]);
      } catch {

      }
    };
    
    socket.onclose = () => {
      console.log('Disconnected from server.');
      setConnected(false);
    };

    socket.onerror = () => console.log('WebSocket error.');

    return () => {
      socket.close();
      socketRef.current = null;
    };
  }, []);

  function sendMessage() {
    const socket = socketRef.current;

    if (!socket || socket.readyState !== WebSocket.OPEN) {
      setError('Not connected to the server. Message not sent.');
      return;
    }
    if (!input.trim()) {
      setError("Message can't be empty.");
      return;
    }

    socket.send(JSON.stringify({
      username: username.trim() || 'Anonymous',
      text: input,
      timestamp: Date.now(),
    }));
    setInput('');
    setError('');
  }

  return (
    <div className="chat-container">
      <h1>WebSocket Chat</h1>

      <div className="status-bar">
        <p>Status: <strong className={connected ? 'connected' : 'disconnected'}>
          {connected ? 'Connected' : 'Disconnected'}
        </strong></p>
        <p>Messages Received: {messages.length}</p>
      </div>

      <div className="username-row">
        <label htmlFor="username">Username:</label>
        <input
          id="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="Your username"
        />
      </div>

      <div className="messages">
        {messages.length === 0 && <p className="empty">No messages yet. Open a second tab and say hello!</p>}
        {messages.map((message, index) => (
          <p className="message" key={index}>
            <span className="time">[{new Date(message.timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}]</span>{' '}
            <strong>{message.username}:</strong> {message.text}
          </p>
        ))}
      </div>

      <div className="message-input">
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Type a message..."
          onKeyDown={(event) => { if (event.key === 'Enter') sendMessage(); }}
        />
        <button onClick={sendMessage}>Send</button>
      </div>

      {error && <p className="error">{error}</p>}
    </div>
  );
}

export default App;
