import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Search, Sparkles, MessageSquare } from 'lucide-react';
import GlassCard from './GlassCard';

export default function ChatModal({ 
  isOpen, 
  onClose, 
  socket, 
  currentUser, 
  token,
  activeContact,
  setActiveContact 
}) {
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingContact, setTypingContact] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef(null);

  // Load conversation lists
  const fetchConversations = async () => {
    try {
      const res = await fetch('/api/chat/conversations', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!data.error) {
        setConversations(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Load messages history for active contact
  const fetchMessages = async (contactId) => {
    try {
      const res = await fetch(`/api/chat/messages/${contactId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!data.error) {
        setMessages(data);
        // Mark as read
        await fetch(`/api/chat/read/${contactId}`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        fetchConversations(); // refresh unread badges
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, [token]);

  useEffect(() => {
    if (activeContact) {
      fetchMessages(activeContact.id);
    } else {
      setMessages([]);
    }
  }, [activeContact]);

  // Handle live socket events
  useEffect(() => {
    if (socket) {
      const handleReceiveMsg = (msg) => {
        // Append message if it belongs to active chat
        if (activeContact && (msg.senderId === activeContact.id || msg.receiverId === activeContact.id)) {
          setMessages(prev => [...prev, msg]);
          // Mark as read
          fetch(`/api/chat/read/${activeContact.id}`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
          });
        }
        fetchConversations(); // Refresh list
      };

      const handleTypingEvent = (data) => {
        if (activeContact && data.senderId === activeContact.id) {
          setTypingContact(data.isTyping ? activeContact.name : null);
        }
      };

      socket.on('receive_message', handleReceiveMsg);
      socket.on('typing', handleTypingEvent);

      return () => {
        socket.off('receive_message', handleReceiveMsg);
        socket.off('typing', handleTypingEvent);
      };
    }
  }, [socket, activeContact]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingContact]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeContact || !socket) return;

    const msgPayload = {
      receiverId: activeContact.id,
      message: newMessage,
      imageUrl: null
    };

    socket.emit('send_message', msgPayload, (response) => {
      if (response && response.success) {
        setMessages(prev => [...prev, response.message]);
        setNewMessage('');
        fetchConversations();
        // Stop typing indicator
        socket.emit('typing', { receiverId: activeContact.id, isTyping: false });
        setIsTyping(false);
      }
    });
  };

  const handleInputChange = (e) => {
    setNewMessage(e.target.value);
    
    // Broadcast typing state
    if (socket && activeContact) {
      if (!isTyping && e.target.value.trim() !== '') {
        setIsTyping(true);
        socket.emit('typing', { receiverId: activeContact.id, isTyping: true });
      } else if (isTyping && e.target.value.trim() === '') {
        setIsTyping(false);
        socket.emit('typing', { receiverId: activeContact.id, isTyping: false });
      }
    }
  };

  // Filter contacts by search
  const filteredConversations = conversations.filter(c => 
    c.contact.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-brand-dark bg-opacity-60 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl h-[85vh] grid grid-cols-1 md:grid-cols-3 glass-card rounded-3xl border border-brand-blue border-opacity-70 shadow-glass-glow overflow-hidden">
        
        {/* Sidebar - Chats List */}
        <div className={`border-r border-brand-blue border-opacity-45 flex flex-col h-full ${activeContact ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-4 border-b border-brand-blue border-opacity-40 flex items-center justify-between">
            <h3 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <MessageSquare size={16} className="text-brand-ice" />
              Conversations
            </h3>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
              <X size={20} />
            </button>
          </div>

          {/* Search bar */}
          <div className="p-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Search peers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl glass-input text-xs"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            </div>
          </div>

          {/* Contact grid */}
          <div className="flex-1 overflow-y-auto divide-y divide-brand-blue divide-opacity-25">
            {filteredConversations.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                No active conversations
              </div>
            ) : (
              filteredConversations.map(c => {
                const isActive = activeContact && activeContact.id === c.contact.id;
                return (
                  <div
                    key={c.contact.id}
                    onClick={() => setActiveContact(c.contact)}
                    className={`p-3.5 flex items-center gap-3 cursor-pointer transition-colors ${
                      isActive ? 'bg-brand-blue bg-opacity-45 border-l-2 border-brand-ice' : 'hover:bg-brand-blue hover:bg-opacity-20'
                    }`}
                  >
                    <img
                      src={c.contact.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${c.contact.name}`}
                      alt={c.contact.name}
                      className="w-9 h-9 rounded-full bg-slate-800"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-white truncate">{c.contact.name}</p>
                        {c.unread && (
                          <span className="w-2.5 h-2.5 bg-brand-ice rounded-full animate-pulse"></span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 truncate mt-1">{c.lastMessage}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Chat Window */}
        <div className={`col-span-2 flex flex-col h-full bg-brand-dark bg-opacity-20 ${!activeContact ? 'hidden md:flex' : 'flex'}`}>
          {activeContact ? (
            <>
              {/* Header */}
              <div className="p-4 border-b border-brand-blue border-opacity-40 flex items-center justify-between bg-brand-blue bg-opacity-10">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setActiveContact(null)} 
                    className="text-slate-400 hover:text-white mr-1"
                  >
                    ←
                  </button>
                  <img
                    src={activeContact.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${activeContact.name}`}
                    alt={activeContact.name}
                    className="w-9 h-9 rounded-full bg-slate-800"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-white">{activeContact.name}</h4>
                    <p className="text-[10px] text-brand-ice font-medium">
                      {typingContact ? 'typing...' : 'verified student'}
                    </p>
                  </div>
                </div>
                <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
                  <X size={20} />
                </button>
              </div>

              {/* Message History */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-brand-dark bg-opacity-30">
                {messages.map((msg) => {
                  const isOwn = msg.senderId === currentUser.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                          isOwn
                            ? 'bg-gradient-to-br from-brand-ice to-blue-500 text-white rounded-tr-none shadow-md'
                            : 'bg-brand-blue bg-opacity-70 text-slate-100 rounded-tl-none border border-slate-800'
                        }`}
                      >
                        <p>{msg.message}</p>
                        <p className={`text-[8px] mt-1 text-right ${isOwn ? 'text-cyan-100' : 'text-slate-400'}`}>
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  );
                })}
                {typingContact && (
                  <div className="flex justify-start">
                    <div className="bg-brand-blue bg-opacity-40 text-slate-400 px-4 py-2 rounded-2xl text-xs rounded-tl-none border border-slate-800 animate-pulse">
                      typing...
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Form */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-brand-blue border-opacity-40 flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={handleInputChange}
                  className="flex-1 glass-input rounded-xl px-4 py-2.5 text-xs"
                />
                <button
                  type="submit"
                  className="p-2.5 rounded-xl bg-gradient-to-r from-brand-ice to-blue-500 text-white font-semibold shadow-md hover:from-cyan-400 hover:to-blue-400 transition-all active:scale-95"
                >
                  <Send size={14} />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-500">
              <div className="p-4 rounded-full bg-brand-blue bg-opacity-30 text-brand-ice mb-4 animate-float">
                <MessageSquare size={36} />
              </div>
              <h4 className="text-sm font-bold text-white mb-1">Your Campus Inbox</h4>
              <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                Select a conversation from the sidebar or click "Chat with Owner" on any resource page to start a chat channel.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
