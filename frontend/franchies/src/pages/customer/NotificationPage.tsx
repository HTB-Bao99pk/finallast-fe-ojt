import React, { useState, useEffect } from 'react';
import { Check, Trash2, Bell } from 'lucide-react';

export default function NotificationPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, unread

  // Mock data mẫu khi API chưa có
  const mockNotifications = [
    { id: 1, title: 'Order Shipped', message: 'Your order #ORD-001 has been shipped. Track your delivery online.', time: '2 hours ago', unread: true, date: '2023-11-20' },
    { id: 2, title: 'New Promotion', message: 'Get 20% off on all espresso drinks today! Drop by to your nearest store.', time: '5 hours ago', unread: true, date: '2023-11-20' },
    { id: 3, title: 'Points Claimed', message: 'You have successfully claimed 50 points. Check your updated balance.', time: '1 day ago', unread: false, date: '2023-11-19' },
    { id: 4, title: 'Store Alert', message: 'The nearby store is closing early today for maintenance.', time: '2 days ago', unread: false, date: '2023-11-18' },
    { id: 5, title: 'Welcome!', message: 'Welcome to Capital Coffee! Get started by placing your first order.', time: '1 week ago', unread: false, date: '2023-11-12' },
  ];

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      // Khi API Backend sẵn sàng:
      // const params = { page: 0, size: 20, unreadOnly: filter === 'unread' };
      // const res = await userNotificationService.getPaginatedNotifications(params);
      // setNotifications(res.items || []);
      
      // Dùng mock data tam:
      let data = mockNotifications;
      if (filter === 'unread') {
        data = data.filter(n => n.unread);
      }
      setNotifications(data);

    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [filter]);

  const handleMarkAsRead = async (id: number) => {
    try {
      // Khi API Backend sẵn sàng:
      // await userNotificationService.markAsRead(id);
      
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, unread: false } : n)
      );
    } catch (error) {
      console.error('Error marking as read', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      // Khi API Backend sẵn sàng:
      // await userNotificationService.markAllAsRead();
      
      setNotifications(prev => 
        prev.map(n => ({ ...n, unread: false }))
      );
    } catch (error) {
      console.error('Error marking all as read', error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Bell className="w-6 h-6 text-amber-600" />
            My Notifications
          </h1>
          <p className="text-gray-500 mt-1">Stay updated with your orders and special offers</p>
        </div>
        
        <div className="flex items-center gap-3">
          <select 
            className="border-gray-300 rounded-lg text-sm bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer border"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Notifications</option>
            <option value="unread">Unread Only</option>
          </select>
          
          <button 
            onClick={handleMarkAllAsRead}
            className="flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-600 rounded-lg hover:bg-amber-100 transition-colors text-sm font-medium whitespace-nowrap"
          >
            <Check className="w-4 h-4" />
            Mark all as read
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
              <Bell className="w-8 h-8 text-gray-300" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">No notifications found</h3>
            <p className="text-gray-500 mt-1">You're all caught up!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {notifications.map(notification => (
              <div 
                key={notification.id} 
                className={`p-6 flex items-start gap-4 transition-colors hover:bg-gray-50 ${notification.unread ? 'bg-amber-50/20' : ''}`}
              >
                <div className={`mt-1 flex-shrink-0 w-2.5 h-2.5 rounded-full ${notification.unread ? 'bg-amber-500' : 'bg-transparent'}`}></div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1 mb-1">
                    <h4 className={`text-base ${notification.unread ? 'font-semibold text-gray-900' : 'font-medium text-gray-700'}`}>
                      {notification.title}
                    </h4>
                    <span className="text-xs text-gray-400 whitespace-nowrap">{notification.time} ({notification.date})</span>
                  </div>
                  <p className="text-gray-600 text-sm mt-1">{notification.message}</p>
                  
                  {notification.unread && (
                    <button 
                      onClick={() => handleMarkAsRead(notification.id)}
                      className="mt-3 text-sm text-amber-600 font-medium hover:text-amber-700 hover:underline"
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}