import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Platform,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useAuth } from '../../providers/AuthProvider';
import { notificationService } from '../../services/notificationService';
import { useCategories } from '../../hooks/useCategories';

// ─── Helpers ────────────────────────────────────────────────
const NOTIFICATION_ICONS = {
  food:      { icon: '🍽️', color: '#00E5FF', bgColor: '#051A22' },
  shelter:   { icon: '🏠', color: '#00C853', bgColor: '#051A10' },
  transport: { icon: '🚗', color: '#00C853', bgColor: '#051A10' },
  medical:   { icon: '🏥', color: '#FF3B30', bgColor: '#2E1515' },
  repair:    { icon: '🛠️', color: '#FFC107', bgColor: '#1E1605' },
  chat:      { icon: '💬', color: '#00E5FF', bgColor: '#051A22' },
  system:    { icon: '🔔', color: '#8E9EAF', bgColor: '#1E2532' },
  review:    { icon: '⭐', color: '#FFC107', bgColor: '#1E1605' },
  default:   { icon: '📋', color: '#00E5FF', bgColor: '#051A22' },
};

const getNotifMeta = (notification, categories = []) => {
  const type = (notification.type || notification.category || 'default').toLowerCase();
  const dynamicCat = categories.find(c => c.name.toLowerCase() === type);
  if (dynamicCat) {
    return { icon: dynamicCat.icon, color: '#00E5FF', bgColor: '#051A22' };
  }
  return NOTIFICATION_ICONS[type] || NOTIFICATION_ICONS.default;
};

const timeAgo = (timestamp) => {
  if (!timestamp) return '';
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString();
};

/**
 * Group notifications by date label: "TODAY", "YESTERDAY", or date string.
 */
const groupByDate = (notifications) => {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterdayStart = todayStart - 86400000;

  const groups = [];
  let currentLabel = null;

  notifications.forEach((notif) => {
    const ts = notif.createdAt || 0;
    let label;
    if (ts >= todayStart) {
      label = 'TODAY';
    } else if (ts >= yesterdayStart) {
      label = 'YESTERDAY';
    } else {
      label = new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
    }

    if (label !== currentLabel) {
      currentLabel = label;
      groups.push({ type: 'header', label });
    }
    groups.push({ type: 'notification', data: notif });
  });

  return groups;
};

// ─── Component ──────────────────────────────────────────────
const SeekerNotifications = ({ navigation }) => {
  const { profile } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('All');
  const [refreshing, setRefreshing] = useState(false);
  const { categories } = useCategories();

  // Real-time subscription
  useEffect(() => {
    if (!profile?.id) return;
    const unsubscribe = notificationService.getNotificationsForUser(profile.id, (data) => {
      setNotifications(data);
      setLoading(false);
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [profile?.id]);

  // Handle mark-as-read
  const handleNotificationPress = async (notif) => {
    // Mark as read if unread
    if (!notif.isRead) {
      try {
        await notificationService.markNotificationAsRead(notif.id);
      } catch (e) {
        console.warn('Error marking notification as read:', e);
      }
    }

    // Navigate based on notification data
    if (notif.requestId) {
      navigation.navigate('SeekerRequestDetails', { requestId: notif.requestId });
    } else if (notif.chatRequestId) {
      navigation.navigate('SeekerChat', { requestId: notif.chatRequestId });
    }
  };

  // Tab filtering
  const filteredNotifications = (() => {
    if (activeTab === 'Unread') return notifications.filter(n => !n.isRead);
    if (activeTab === 'Archived') return notifications.filter(n => n.isArchived);
    return notifications; // 'All'
  })();

  const groupedItems = groupByDate(filteredNotifications);

  const onRefresh = () => {
    setRefreshing(true);
    // Listener is real-time, just give UI feedback
    setTimeout(() => setRefreshing(false), 600);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeftContainer}>
          <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation.goBack()}>
            <Text style={styles.headerIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Notifications</Text>
        </View>
        <TouchableOpacity style={styles.headerIconButtonMore}>
          <Text style={styles.headerIcon}>⋮</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        {['All', 'Unread', 'Archived'].map((tab) => {
          const isActive = activeTab === tab;
          const unreadCount = tab === 'Unread' ? notifications.filter(n => !n.isRead).length : 0;
          return (
            <TouchableOpacity
              key={tab}
              style={isActive ? styles.activeTab : styles.inactiveTab}
              onPress={() => setActiveTab(tab)}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={isActive ? styles.activeTabText : styles.inactiveTabText}>{tab}</Text>
                {tab === 'Unread' && unreadCount > 0 && (
                  <View style={styles.tabBadge}>
                    <Text style={styles.tabBadgeText}>{unreadCount}</Text>
                  </View>
                )}
              </View>
              {isActive && <View style={styles.activeTabIndicator} />}
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#00E5FF"
            colors={['#00E5FF']}
            progressBackgroundColor="#161B22"
          />
        }
      >
        {loading ? (
          <ActivityIndicator size="large" color="#00E5FF" style={{ marginTop: 60 }} />
        ) : filteredNotifications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🔔</Text>
            <Text style={styles.emptyTitle}>No notifications yet</Text>
            <Text style={styles.emptySubText}>
              {activeTab === 'Unread'
                ? "You're all caught up!"
                : activeTab === 'Archived'
                ? 'No archived notifications.'
                : 'Your notifications will appear here when helpers respond to your requests.'}
            </Text>
          </View>
        ) : (
          groupedItems.map((item, index) => {
            if (item.type === 'header') {
              return (
                <View key={`hdr-${item.label}-${index}`} style={styles.dividerRow}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>{item.label}</Text>
                  <View style={styles.dividerLine} />
                </View>
              );
            }

            const notif = item.data;
            const meta = getNotifMeta(notif, categories);

            return (
              <TouchableOpacity
                key={notif.id}
                style={styles.notificationCard}
                onPress={() => handleNotificationPress(notif)}
                activeOpacity={0.7}
              >
                {/* Unread indicator dot */}
                {!notif.isRead && <View style={styles.unreadDot} />}

                <View style={styles.cardTopRow}>
                  <View style={[styles.iconContainer, { backgroundColor: meta.bgColor }]}>
                    <Text style={[styles.icon, { color: meta.color }]}>{meta.icon}</Text>
                  </View>
                  <View style={styles.cardHeaderInfo}>
                    <Text style={styles.cardTitle} numberOfLines={2}>
                      {notif.title || 'Notification'}
                    </Text>
                    <Text style={styles.cardTime}>{timeAgo(notif.createdAt)}</Text>
                  </View>
                </View>

                {notif.body ? (
                  <Text style={styles.cardBody} numberOfLines={3}>
                    {notif.body}
                  </Text>
                ) : null}

                {/* Action buttons based on notification type */}
                {notif.requestId && (
                  <View style={styles.cardActionRow}>
                    <TouchableOpacity
                      style={[styles.actionButtonMain, { marginRight: 10 }]}
                      onPress={() => navigation.navigate('SeekerRequestDetails', { requestId: notif.requestId })}
                    >
                      <Text style={styles.actionButtonMainText}>View Details</Text>
                    </TouchableOpacity>
                    {notif.type === 'transport' || notif.type === 'completed' ? (
                      <TouchableOpacity
                        style={styles.actionButtonSecondary}
                        onPress={() => navigation.navigate('SeekerRateHelper', { requestId: notif.requestId })}
                      >
                        <Text style={styles.actionButtonSecondaryText}>Rate Helper</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        style={styles.actionButtonSecondary}
                        onPress={() => navigation.navigate('SeekerRequestTracking', { requestId: notif.requestId })}
                      >
                        <Text style={styles.actionButtonSecondaryText}>Track</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('SeekerDashboard')}>
          <Text style={styles.navIcon}>🏠</Text>
          <Text style={styles.navText}>HOME</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('SeekerRequests')}>
          <Text style={styles.navIcon}>🤝</Text>
          <Text style={styles.navText}>REQUESTS</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <View style={styles.navIconWithBadge}>
            <Text style={[styles.navIcon, styles.activeNavIcon]}>🔔</Text>
            {notifications.filter(n => !n.isRead).length > 0 && <View style={styles.navBadge} />}
          </View>
          <Text style={[styles.navText, styles.activeNavText]}>ALERTS</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('SeekerProfile')}>
          <Text style={styles.navIcon}>👤</Text>
          <Text style={styles.navText}>PROFILE</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

// ─── Styles ──────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050A13',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingTop: 15,
    paddingBottom: 20,
  },
  headerLeftContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIconButton: {
    padding: 8,
    backgroundColor: '#05313D',
    borderRadius: 8,
    marginRight: 15,
  },
  headerIconButtonMore: {
    padding: 8,
  },
  headerIcon: {
    fontSize: 22,
    color: '#00E5FF',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#161B22',
    marginBottom: 10,
  },
  activeTab: {
    paddingVertical: 15,
    marginRight: 35,
    position: 'relative',
  },
  activeTabText: {
    color: '#00E5FF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  activeTabIndicator: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#00E5FF',
  },
  inactiveTab: {
    paddingVertical: 15,
    marginRight: 35,
  },
  inactiveTabText: {
    color: '#8E9EAF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  tabBadge: {
    marginLeft: 6,
    backgroundColor: '#FF3B30',
    borderRadius: 8,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
  },
  tabBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  scrollContent: {
    paddingHorizontal: 15,
    paddingTop: 10,
    paddingBottom: 100,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 15,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptySubText: {
    color: '#8E9EAF',
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 20,
  },
  notificationCard: {
    backgroundColor: '#101520',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#1E2532',
    position: 'relative',
  },
  unreadDot: {
    position: 'absolute',
    top: 15,
    right: 15,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#00E5FF',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  icon: {
    fontSize: 20,
  },
  cardHeaderInfo: {
    flex: 1,
    paddingRight: 15,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
    lineHeight: 22,
  },
  cardTime: {
    color: '#8E9EAF',
    fontSize: 12,
  },
  cardBody: {
    color: '#B0B8C4',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  cardActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButtonMain: {
    flex: 1,
    backgroundColor: '#00E5FF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonMainText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: 'bold',
  },
  actionButtonSecondary: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#1E2532',
    backgroundColor: '#161B22',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonSecondaryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
    paddingHorizontal: 15,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#1E2532',
  },
  dividerText: {
    color: '#8E9EAF',
    paddingHorizontal: 15,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#050A13',
    paddingVertical: Platform.OS === 'ios' ? 25 : 15,
    paddingBottom: Platform.OS === 'ios' ? 35 : 15,
    borderTopWidth: 1,
    borderTopColor: '#161B22',
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIcon: {
    fontSize: 22,
    color: '#8E9EAF',
    marginBottom: 4,
  },
  activeNavIcon: {
    color: '#00E5FF',
  },
  navIconWithBadge: {
    position: 'relative',
    marginBottom: 4,
  },
  navBadge: {
    position: 'absolute',
    top: -2,
    right: -4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF3B30',
  },
  navText: {
    fontSize: 10,
    color: '#8E9EAF',
    fontWeight: '600',
    letterSpacing: 1,
  },
  activeNavText: {
    color: '#00E5FF',
  },
});

export default SeekerNotifications;
