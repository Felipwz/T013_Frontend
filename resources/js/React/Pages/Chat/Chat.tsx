import React, { useState, useEffect, useRef } from 'react';
import { useWebSocket, WebSocketMessage } from '../../hooks/useWebSocket';

const ROOMS = {
    SALA_AULA: 'sala_aula',
    SALA_TRABALHO: 'sala_trabalho'
};

interface ChatMessage {
    id: string;
    type: string;
    username?: string;
    message?: string;
    timestamp: string;
}

export const Chat: React.FC = () => {
    const [username, setUsername] = useState<string>('');
    const [selectedRoom, setSelectedRoom] = useState<string>('');
    const [currentRoom, setCurrentRoom] = useState<string>('');
    const [messageInput, setMessageInput] = useState<string>('');
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isUsernameSet, setIsUsernameSet] = useState<boolean>(false);
    
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Determinar a URL do WebSocket baseado no ambiente
    const wsUrl = window.location.hostname === 'localhost' 
        ? 'ws://localhost:3000/ws'
        : `ws://${window.location.host}/ws`;

    const { lastMessage, joinRoom, sendChatMessage, isConnected } = useWebSocket({
        url: wsUrl,
        reconnectInterval: 3000,
        maxReconnectAttempts: 5
    });

    // Processar mensagens recebidas
    useEffect(() => {
        if (lastMessage) {
            const newMessage: ChatMessage = {
                id: `${Date.now()}-${Math.random()}`,
                type: lastMessage.type,
                username: lastMessage.username,
                message: lastMessage.message,
                timestamp: lastMessage.timestamp || new Date().toISOString()
            };

            setMessages(prev => [...prev, newMessage]);

            // Se for confirmação de entrada na sala
            if (lastMessage.type === 'joined_room') {
                setCurrentRoom(lastMessage.room || '');
            }
        }
    }, [lastMessage]);

    // Auto-scroll para última mensagem
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleUsernameSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (username.trim()) {
            setIsUsernameSet(true);
        }
    };

    const handleJoinRoom = (room: string) => {
        if (!isConnected) {
            alert('Aguarde a conexão com o servidor...');
            return;
        }
        setSelectedRoom(room);
        setMessages([]); // Limpar mensagens ao trocar de sala
        joinRoom(room);
    };

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (messageInput.trim() && currentRoom) {
            sendChatMessage(username, messageInput.trim());
            setMessageInput('');
        }
    };

    const formatTime = (timestamp: string) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    };

    const getRoomDisplayName = (room: string) => {
        return room === ROOMS.SALA_AULA ? 'Sala Aula' : 'Sala Trabalho';
    };

    // Se o usuário ainda não definiu o nome
    if (!isUsernameSet) {
        return (
            <div className="container mt-5">
                <div className="row justify-content-center">
                    <div className="col-md-6">
                        <div className="card shadow-lg border-0" style={{ borderRadius: '15px' }}>
                            <div className="card-body p-5" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                                <h2 className="card-title text-center mb-4 text-white fw-bold">💬 Seja Bem-vindo!</h2>
                                <form onSubmit={handleUsernameSubmit}>
                                    <div className="mb-3">
                                        <label htmlFor="username" className="form-label text-white fw-semibold">
                                            👤 Como você se chama?
                                        </label>
                                        <input
                                            type="text"
                                            id="username"
                                            className="form-control form-control-lg"
                                            style={{ borderRadius: '10px', border: '2px solid #fff' }}
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                            placeholder="Digite seu nome aqui..."
                                            maxLength={20}
                                            required
                                        />
                                    </div>
                                    <button 
                                        type="submit" 
                                        className="btn btn-light btn-lg w-100 fw-bold"
                                        style={{ borderRadius: '10px', color: '#667eea' }}
                                    >
                                        🚀 Começar a Conversar
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Se o usuário não selecionou uma sala
    if (!currentRoom) {
        return (
            <div className="container mt-5">
                <div className="row justify-content-center">
                    <div className="col-md-8">
                        <div className="card shadow-lg border-0" style={{ borderRadius: '15px' }}>
                            <div className="card-body p-5" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                                <h2 className="card-title text-center mb-4 text-white fw-bold">
                                    👋 Olá, {username}! Escolha seu destino:
                                </h2>
                                <div className="d-flex justify-content-center gap-3 mb-4">
                                    <span className={`badge ${isConnected ? 'bg-success' : 'bg-danger'} px-3 py-2`} style={{ fontSize: '0.9rem' }}>
                                        {isConnected ? '🟢 Online' : '🔴 Offline'}
                                    </span>
                                </div>
                                <div className="row g-4">
                                    <div className="col-md-6">
                                        <button
                                            className="btn btn-light btn-lg w-100 p-4 fw-bold"
                                            style={{ borderRadius: '15px', border: '3px solid white' }}
                                            onClick={() => handleJoinRoom(ROOMS.SALA_AULA)}
                                            disabled={!isConnected}
                                        >
                                            <div style={{ fontSize: '1.2rem' }}>📚 Sala Aula</div>
                                        </button>
                                    </div>
                                    <div className="col-md-6">
                                        <button
                                            className="btn btn-light btn-lg w-100 p-4 fw-bold"
                                            style={{ borderRadius: '15px', border: '3px solid white' }}
                                            onClick={() => handleJoinRoom(ROOMS.SALA_TRABALHO)}
                                            disabled={!isConnected}
                                        >
                                            <div style={{ fontSize: '1.2rem' }}>💼 Sala Trabalho</div>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Interface do chat
    return (
        <div className="container-fluid vh-100 d-flex flex-column p-0">
            {/* Header */}
            <div className="text-white p-3" style={{ background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)' }}>
                <div className="container">
                    <div className="d-flex justify-content-between align-items-center">
                        <div>
                            <h4 className="mb-0 fw-bold">
                                {currentRoom === ROOMS.SALA_AULA ? '📚' : '💼'} {getRoomDisplayName(currentRoom)}
                            </h4>
                            <small className="opacity-75">👤 {username}</small>
                        </div>
                        <button
                            className="btn btn-light btn-sm fw-semibold"
                            style={{ borderRadius: '20px' }}
                            onClick={() => {
                                setCurrentRoom('');
                                setSelectedRoom('');
                                setMessages([]);
                            }}
                        >
                            🔄 Trocar Sala
                        </button>
                    </div>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-grow-1 overflow-auto p-3" style={{ background: 'linear-gradient(to bottom, #f8f9fa 0%, #e9ecef 100%)' }}>
                <div className="container">
                    {messages.length === 0 ? (
                        <div className="text-center text-muted mt-5">
                            <p style={{ fontSize: '1.1rem' }}>💬 Nenhuma mensagem ainda. Seja o primeiro!</p>
                        </div>
                    ) : (
                        messages.map((msg) => {
                            if (msg.type === 'chat_message') {
                                const isOwnMessage = msg.username === username;
                                return (
                                    <div 
                                        key={msg.id}
                                        className={`mb-3 d-flex ${isOwnMessage ? 'justify-content-end' : 'justify-content-start'}`}
                                    >
                                        <div 
                                            className={`card shadow-sm ${isOwnMessage ? 'text-white' : 'bg-white'}`}
                                            style={{ 
                                                maxWidth: '70%', 
                                                borderRadius: '15px',
                                                background: isOwnMessage ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'white',
                                                border: isOwnMessage ? 'none' : '1px solid #dee2e6'
                                            }}
                                        >
                                            <div className="card-body p-3">
                                                <div className="d-flex justify-content-between align-items-start mb-1">
                                                    <strong className="me-2">{msg.username}</strong>
                                                    <small className={isOwnMessage ? 'text-white-50' : 'text-muted'} style={{ fontSize: '0.75rem' }}>
                                                        {formatTime(msg.timestamp)}
                                                    </small>
                                                </div>
                                                <div style={{ wordBreak: 'break-word' }}>{msg.message}</div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            } else if (msg.type === 'user_joined' || msg.type === 'user_left') {
                                return (
                                    <div key={msg.id} className="text-center my-3">
                                        <small className="badge px-3 py-2" style={{ background: 'linear-gradient(90deg, #a8edea 0%, #fed6e3 100%)', color: '#495057', borderRadius: '20px' }}>
                                            {msg.type === 'user_joined' ? '👋' : '👋'} {msg.message} • {formatTime(msg.timestamp)}
                                        </small>
                                    </div>
                                );
                            }
                            return null;
                        })
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Message Input */}
            <div className="bg-white border-top p-3 shadow-lg">
                <div className="container">
                    <form onSubmit={handleSendMessage}>
                        <div className="input-group input-group-lg">
                            <input
                                type="text"
                                className="form-control"
                                style={{ borderRadius: '25px 0 0 25px', border: '2px solid #667eea' }}
                                placeholder="💬 Escreva algo incrível..."
                                value={messageInput}
                                onChange={(e) => setMessageInput(e.target.value)}
                                disabled={!isConnected}
                            />
                            <button 
                                type="submit" 
                                className="btn text-white fw-bold"
                                style={{ 
                                    borderRadius: '0 25px 25px 0', 
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    border: 'none',
                                    minWidth: '100px'
                                }}
                                disabled={!isConnected || !messageInput.trim()}
                            >
                                ✉️ Enviar
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};
