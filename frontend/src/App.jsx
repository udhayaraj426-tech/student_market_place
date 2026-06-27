import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import ShareResource from './pages/ShareResource';
import ExchangeHub from './pages/ExchangeHub';
import DonationCorner from './pages/DonationCorner';
import PassDownHub from './pages/PassDownHub';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';
import Auth from './pages/Auth';
import ResourceDetail from './pages/ResourceDetail';
import ChatModal from './components/ChatModal';
import NotificationToast from './components/NotificationToast';
import { io } from 'socket.io-client';
export default function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [selectedResourceId, setSelectedResourceId] = useState(null);
  
  // Real-time Chat state
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeChatContact, setActiveChatContact] = useState(null);
  const [toastNotification, setToastNotification] = useState(null);

  // Synchronize state with history state when browser back/forward buttons are pressed
  useEffect(() => {
    window.history.replaceState({ page: 'dashboard', chatOpen: false }, '', '');

    const handlePopState = (event) => {
      const state = event.state;
      if (state) {
        setCurrentPage(state.page || 'dashboard');
        setIsChatOpen(!!state.chatOpen);
      } else {
        setCurrentPage('dashboard');
        setIsChatOpen(false);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateToPage = (pageName) => {
    setCurrentPage(pageName);
    window.history.pushState({ page: pageName, chatOpen: isChatOpen }, '', '');
  };

  const toggleChatModal = (openStatus) => {
    setIsChatOpen(openStatus);
    window.history.pushState({ page: currentPage, chatOpen: openStatus }, '', '');
  };

  // Authenticate from LocalStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    if (savedUser && savedToken) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      setToken(savedToken);
      const isAdmin = parsedUser.email.includes('admin') || parsedUser.email === 'admin@collegeshare.edu';
      setCurrentPage(isAdmin ? 'admin-dashboard' : 'dashboard');
    }
  }, []);

  // Socket.IO Connection Lifecycle
  useEffect(() => {
    if (token && user) {
      // Create connection
      const socketUrl = window.location.origin; // Proxied automatically by Vite config
      const newSocket = io(socketUrl, {
        auth: { token }
      });

      setSocket(newSocket);

      newSocket.on('connect', () => {
        console.log('Connected to CollegeShare Real-Time Sockets');
      });

      // Live Chat message listener
      newSocket.on('receive_message', (msg) => {
        // Show Toast if not actively chatting with sender
        if (!isChatOpen || (activeChatContact && activeChatContact.id !== msg.senderId)) {
          setToastNotification({
            title: 'New Message',
            message: msg.message.length > 40 ? `${msg.message.substring(0, 40)}...` : msg.message,
            senderId: msg.senderId
          });
        }
      });

      // Live Notification listener
      newSocket.on('receive_notification', (data) => {
        setToastNotification({
          title: data.title,
          message: data.body,
          type: 'alert'
        });
        // Reload notifications list
        fetchNotifications();
      });

      return () => {
        newSocket.disconnect();
      };
    } else {
      setSocket(null);
    }
  }, [token, user]);

  // Fetch Notifications helper
  const fetchNotifications = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!data.error) {
        setNotifications(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (token) {
      fetchNotifications();
    }
  }, [token]);

  const handleLogin = (userData, jwtToken) => {
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', jwtToken);
    setUser(userData);
    setToken(jwtToken);
    navigateToPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    setToken(null);
    setCurrentPage('dashboard');
    setIsChatOpen(false);
    setActiveChatContact(null);
    window.location.reload(); // Hard reload clears memory states for security compliance
  };

  const navigateToResource = (id) => {
    setSelectedResourceId(id);
    navigateToPage('resource-detail');
  };

  // Render Page Handler
  const renderPage = () => {
    if (!user) {
      return <Auth onLogin={handleLogin} />;
    }

    switch (currentPage) {
      case 'dashboard':
        return <Dashboard navigateToResource={navigateToResource} onNavigate={navigateToPage} token={token} />;
      case 'share':
        return <ShareResource token={token} onNavigate={navigateToPage} />;
      case 'exchange':
        return <ExchangeHub token={token} navigateToResource={navigateToResource} />;
      case 'donations':
        return <DonationCorner token={token} navigateToResource={navigateToResource} />;
      case 'pass-down':
        return <PassDownHub token={token} navigateToResource={navigateToResource} />;
      case 'admin-dashboard':
        return <AdminDashboard token={token} view="stats" />;
      case 'admin-verifications':
        return <AdminDashboard token={token} view="verifications" />;
      case 'profile':
        return <Profile user={user} token={token} navigateToResource={navigateToResource} onLogout={handleLogout} />;
      case 'resource-detail':
        return (
          <ResourceDetail 
            resourceId={selectedResourceId} 
            user={user} 
            token={token} 
            onNavigate={navigateToPage} 
            onOpenChat={(contact) => {
              setActiveChatContact(contact);
              toggleChatModal(true);
            }} 
          />
        );
      default:
        return <Dashboard navigateToResource={navigateToResource} onNavigate={navigateToPage} token={token} />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {user && (
        <Navbar 
          user={user} 
          currentPage={currentPage} 
          setCurrentPage={navigateToPage} 
          notifications={notifications}
          onMarkNotificationsRead={fetchNotifications}
          onOpenChat={() => toggleChatModal(true)}
          token={token}
          onLogout={handleLogout}
        />
      )}

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 mb-12">
        {renderPage()}
      </main>

      {/* Real-time Toast alert */}
      {toastNotification && (
        <NotificationToast 
          toast={toastNotification} 
          onClose={() => setToastNotification(null)}
          onAction={() => {
            if (toastNotification.senderId) {
              setActiveChatContact({ id: toastNotification.senderId });
              toggleChatModal(true);
            }
            setToastNotification(null);
          }}
        />
      )}

      {/* Real-Time Chat Modal wrapper */}
      {user && isChatOpen && (
        <ChatModal 
          isOpen={isChatOpen} 
          onClose={() => toggleChatModal(false)} 
          socket={socket} 
          currentUser={user} 
          token={token}
          activeContact={activeChatContact}
          setActiveContact={setActiveChatContact}
        />
      )}

      {/* Footer */}
      <footer className="w-full py-6 mt-auto glass-card border-t border-brand-blue border-opacity-50 text-center text-xs text-slate-500">
        <p>© 2026 CollegeShare Network. Built for students. Borrow. Share. Help. Repeat.</p>
      </footer>
    </div>
  );
}
