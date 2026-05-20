import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Platform,
  ActivityIndicator,
  Image,
  RefreshControl,
} from 'react-native';
import { useAuth } from '../../providers/AuthProvider';
import { helpRequestService } from '../../services/helpRequestService';
import { notificationService } from '../../services/notificationService';
import AppIcon from '../../components/AppIcon';


// ─── Helpers ────────────────────────────────────────────────
import { useCategories } from '../../hooks/useCategories';

// We map dynamic categories to alternating colors
const getColorConfig = (index) => {
  return index % 2 === 0 
    ? { color: '#00E5FF', bgColor: '#051A22' } 
    : { color: '#00C853', bgColor: '#0A1F12' };
};const STATUS_CONFIG = {
  PENDING:     { label: 'Pending',     icon: '⏳', color: '#FFC107', activityText: 'Request submitted' },
  IN_PROGRESS: { label: 'In Progress', icon: '🤝', color: '#00E5FF', activityText: 'Helper assigned' },
  COMPLETED:   { label: 'Completed',   icon: '✅', color: '#00C853', activityText: 'Request completed' },
  CANCELLED:   { label: 'Cancelled',   icon: '❌', color: '#FF3B30', activityText: 'Request cancelled' },
};


/**
 * Returns a human‐readable relative time string.
 */
const timeAgo = (timestamp) => {
  if (!timestamp) return '';
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString();
};

const getCategoryIcon = (categoryName, categoriesList) => {
  const meta = categoriesList?.find(c => c.name === categoryName);
  return meta ? meta.icon : '📄';
};

// ─── Component ──────────────────────────────────────────────
const SeekerDashboard = ({ navigation }) => {
  const { user, profile, refreshProfile } = useAuth();
  const { categories } = useCategories();

  // Active requests (PENDING + IN_PROGRESS)
  const [activeRequests, setActiveRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(true);

  // Per-category counts
  const [categoryCounts, setCategoryCounts] = useState({});

  // Recent activity feed
  const [recentActivity, setRecentActivity] = useState([]);
  const [loadingActivity, setLoadingActivity] = useState(true);

  // Notification badge
  const [unreadCount, setUnreadCount] = useState(0);

  // Pull-to-refresh
  const [refreshing, setRefreshing] = useState(false);

  // ─── Real-time subscriptions ──────────────────────────────
  useEffect(() => {
    if (!profile?.id) return;

    const unsubscribers = [];

    // 1. Active requests
    unsubscribers.push(
      helpRequestService.subscribeToUserRequests(profile.id, (data) => {
        const active = data.filter(r => ['PENDING', 'IN_PROGRESS'].includes(r.status));
        setActiveRequests(active);
        setLoadingRequests(false);
      }, false)
    );

    // 2. Category counts
    unsubscribers.push(
      helpRequestService.subscribeToCategoryRequests(profile.id, (counts) => {
        setCategoryCounts(counts);
      })
    );

    // 3. Recent activity feed
    unsubscribers.push(
      helpRequestService.subscribeToRecentActivity(profile.id, (data) => {
        setRecentActivity(data);
        setLoadingActivity(false);
      })
    );

    // 4. Unread notification count
    unsubscribers.push(
      notificationService.getNotificationsForUser(profile.id, (notifications) => {
        const unread = notifications.filter(n => !n.isRead).length;
        setUnreadCount(unread);
      })
    );

    return () => {
      unsubscribers.forEach(unsub => {
        if (typeof unsub === 'function') unsub();
      });
    };
  }, [profile?.id]);

  // ─── Pull-to-refresh ─────────────────────────────────────
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refreshProfile();
    } catch (_) {
      // Profile refresh is best-effort; real-time listeners handle the rest
    }
    // Give listeners a moment to re-fire
    setTimeout(() => setRefreshing(false), 800);
  }, [refreshProfile]);

  // ─── Derived data ─────────────────────────────────────────
  const userName = profile?.name ? profile.name.split(' ')[0] : 'User';
  const avatarUrl = profile?.avatarUrl || profile?.photoURL || null;

  // ─── Render ───────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.profileInfo} onPress={() => navigation.navigate('SeekerProfile')}>
          <View style={styles.avatarOutline}>
            {avatarUrl ? (
              <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarCircle}>
                <AppIcon name="👤" size={24} color="#FFFFFF" />
              </View>

            )}
          </View>
          <View>
            <Text style={styles.welcomeText}>Welcome back,</Text>
            <Text style={styles.userName}>{userName}!</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.notificationButton}
          onPress={() => navigation.navigate('SeekerNotifications')}
        >
          <AppIcon name="🔔" size={22} color="#FFFFFF" />


          {unreadCount > 0 && (
            <View style={styles.notifBadge}>
              <Text style={styles.notifBadgeText}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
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

        <Text style={styles.headlineText}>How can the community help you today?</Text>
        <Text style={styles.subHeadlineText}>Choose a category or create a custom request.</Text>

        {/* Request New Help Button */}
        <TouchableOpacity
          style={styles.requestButton}
          onPress={() => navigation.navigate('SeekerCategoryHelp')}
        >
          <AppIcon name="⊕" size={24} color="#000000" style={{ marginRight: 10 }} />
          <Text style={styles.requestButtonText}>Request New Help</Text>
        </TouchableOpacity>


        {/* ── Categories Section ─────────────────────────────── */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionHeader}>EXPLORE HELP CATEGORIES</Text>
          </View>
          <View style={styles.categoriesGrid}>
            {categories.map((cat, index) => {
              const count = categoryCounts[cat.name]?.active || 0;
              const colorConfig = getColorConfig(index);
              return (
                <TouchableOpacity
                  key={cat.id || cat.name}
                  style={[styles.categoryCard, { borderColor: colorConfig.bgColor }]}
                  activeOpacity={0.7}
                  onPress={() => navigation.navigate('SeekerCategoryHelp', { category: cat.name })}
                >
                  <View style={[styles.categoryIconCircle, { backgroundColor: colorConfig.bgColor }]}>
                    <AppIcon name={cat.icon} size={24} color={colorConfig.color} />

                    {count > 0 && (
                      <View style={[styles.categoryBadge, { backgroundColor: colorConfig.color }]}>
                        <Text style={styles.categoryBadgeText}>{count}</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.categoryInfo}>
                    <Text style={styles.categoryText} numberOfLines={1}>{cat.name}</Text>
                    <Text style={styles.categorySubText}>
                      {count > 0 ? `${count} active` : 'No active requests'}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* ── Active Requests Section ────────────────────────── */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionHeader}>ACTIVE REQUESTS ({activeRequests.length})</Text>
            <TouchableOpacity onPress={() => navigation.navigate('SeekerRequests')}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          {loadingRequests ? (
            <ActivityIndicator size="small" color="#00E5FF" style={{ marginVertical: 20 }} />
          ) : activeRequests.length === 0 ? (
            <View style={styles.emptyContainer}>
              <AppIcon name="📭" size={48} color="#5D6B7E" style={{ marginBottom: 15 }} />
              <Text style={styles.emptyText}>No active requests right now.</Text>

              <Text style={styles.emptySubText}>Tap the button above to create one!</Text>
            </View>
          ) : (
            activeRequests.slice(0, 3).map(req => (
              <TouchableOpacity
                key={req.id}
                style={styles.requestCard}
                onPress={() => navigation.navigate('SeekerRequestDetails', { requestId: req.id })}
              >
                <View style={styles.requestCardHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.requestTitle}>{req.title || req.category || 'Help Request'}</Text>
                    <Text style={styles.requestTime}>{timeAgo(req.createdAt)}</Text>
                  </View>
                  <View style={req.status === 'IN_PROGRESS' ? styles.tagInProgress : styles.tagPending}>
                    <Text style={req.status === 'IN_PROGRESS' ? styles.tagTextInProgress : styles.tagTextPending}>
                      {req.status?.replace('_', ' ')}
                    </Text>
                  </View>
                </View>
                {req.status === 'IN_PROGRESS' ? (
                  <View style={styles.volunteerInfoRow}>
                    <View style={styles.volunteerAvatars}>
                      <View style={[styles.miniAvatar, { zIndex: 2, backgroundColor: '#05313D', borderColor: '#00E5FF' }]}>
                        <AppIcon name="🤝" size={12} color="#00E5FF" />
                      </View>
                    </View>

                    <Text style={styles.volunteerText}>Helper Assigned</Text>
                  </View>
                ) : (
                  <Text style={styles.requestDetailsText}>
                    "{req.description?.substring(0, 60)}{req.description?.length > 60 ? '...' : ''}"
                  </Text>
                )}
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* ── Recent Activity Section ────────────────────────── */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionHeader}>RECENT ACTIVITY</Text>
          </View>

          {loadingActivity ? (
            <ActivityIndicator size="small" color="#00E5FF" style={{ marginVertical: 20 }} />
          ) : recentActivity.length === 0 ? (
            <View style={styles.activityItem}>
              <View style={[styles.activityIconCircle, { borderColor: '#00E5FF', backgroundColor: '#051A22' }]}>
                <AppIcon name="👋" size={20} color="#00E5FF" />
              </View>

              <View style={styles.activityContent}>
                <Text style={styles.activityText}>
                  <Text style={{ fontWeight: 'bold', color: '#00E5FF' }}>Welcome!</Text>{' '}
                  Create your first help request to get started.
                </Text>
                <Text style={styles.activityTime}>Just now</Text>
              </View>
            </View>
          ) : (
            recentActivity.slice(0, 5).map((req) => {
              const statusCfg = STATUS_CONFIG[req.status] || STATUS_CONFIG.PENDING;
              const categoryIcon = getCategoryIcon(req.category, categories);
              return (
                <TouchableOpacity
                  key={req.id}
                  style={styles.activityItem}
                  onPress={() => navigation.navigate('SeekerRequestDetails', { requestId: req.id })}
                >
                  <View style={[styles.activityIconCircle, { borderColor: statusCfg.color, backgroundColor: '#051A22' }]}>
                    <AppIcon name={categoryIcon} size={20} color={statusCfg.color} />
                  </View>

                  <View style={styles.activityContent}>
                    <Text style={styles.activityText} numberOfLines={2}>
                      <Text style={{ fontWeight: 'bold', color: statusCfg.color }}>
                        {req.category || 'Request'}
                      </Text>
                      {'  '}
                      {statusCfg.activityText} — {req.title || req.description?.substring(0, 40) || 'Help request'}
                    </Text>
                    <Text style={styles.activityTime}>{timeAgo(req.updatedAt || req.createdAt)}</Text>
                  </View>
                  <View style={[styles.activityStatusDot, { backgroundColor: statusCfg.color }]} />
                </TouchableOpacity>
              );
            })
          )}
        </View>

      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('SeekerDashboard')}>
          <AppIcon name="🏠" size={24} color="#00E5FF" active={true} />
          <Text style={[styles.navText, styles.activeNavText]}>HOME</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('SeekerRequests')}>
          <AppIcon name="📋" size={24} color="#8E9EAF" />
          <Text style={styles.navText}>REQUESTS</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('SeekerChat')}>
          <View style={styles.navIconWithBadge}>
            <AppIcon name="💬" size={24} color="#8E9EAF" />
            <View style={styles.badge} />
          </View>
          <Text style={styles.navText}>CHAT</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('SeekerProfile')}>
          <AppIcon name="👤" size={24} color="#8E9EAF" />
          <Text style={styles.navText}>PROFILE</Text>
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
};

// ─── Styles ──────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050A13' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 15, paddingBottom: 20 },
  profileInfo: { flexDirection: 'row', alignItems: 'center' },
  avatarOutline: { padding: 2, borderRadius: 25, borderWidth: 2, borderColor: '#00E5FF', marginRight: 12, overflow: 'hidden' },
  avatarCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#3E424B', justifyContent: 'center', alignItems: 'center' },
  avatarImage: { width: 40, height: 40, borderRadius: 20 },
  avatarText: { fontSize: 20, color: '#FFFFFF', fontWeight: 'bold' },
  welcomeText: { color: '#8E9EAF', fontSize: 14 },
  userName: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
  notificationButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#101520', justifyContent: 'center', alignItems: 'center', position: 'relative' },
  notificationIcon: { fontSize: 20 },
  notifBadge: { position: 'absolute', top: -4, right: -4, backgroundColor: '#FF3B30', borderRadius: 10, minWidth: 18, height: 18, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4, borderWidth: 2, borderColor: '#050A13' },
  notifBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: 'bold' },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  headlineText: { color: '#FFFFFF', fontSize: 28, fontWeight: 'bold', marginBottom: 8, lineHeight: 34 },
  subHeadlineText: { color: '#8E9EAF', fontSize: 16, marginBottom: 25 },
  requestButton: { backgroundColor: '#00E5FF', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 18, borderRadius: 12, marginBottom: 35, shadowColor: '#00E5FF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  requestButtonIcon: { fontSize: 22, color: '#000000', marginRight: 10, fontWeight: 'bold' },
  requestButtonText: { color: '#000000', fontSize: 18, fontWeight: 'bold' },
  sectionContainer: { marginBottom: 35 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionHeader: { color: '#8E9EAF', fontSize: 14, fontWeight: 'bold', letterSpacing: 1, marginBottom: 15 },
  viewAllText: { color: '#00E5FF', fontSize: 14, fontWeight: 'bold' },
  emptyContainer: { alignItems: 'center', paddingVertical: 20 },
  emptyIcon: { fontSize: 36, marginBottom: 10 },
  emptyText: { color: '#8E9EAF', fontSize: 14, fontStyle: 'italic' },
  emptySubText: { color: '#5A6A7D', fontSize: 12, marginTop: 4 },
  categoriesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  categoryCard: { width: '48.5%', backgroundColor: '#111827', borderRadius: 16, paddingVertical: 14, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', marginBottom: 12, borderWidth: 1.5, borderColor: '#1F2937' },
  categoryIconCircle: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 10, position: 'relative' },
  categoryIconText: { fontSize: 26 },
  categoryBadge: { position: 'absolute', top: -4, right: -4, borderRadius: 10, minWidth: 18, height: 18, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4, borderWidth: 2, borderColor: '#111827' },
  categoryBadgeText: { color: '#000000', fontSize: 9, fontWeight: 'bold' },
  categoryInfo: { flex: 1, justifyContent: 'center' },
  categoryText: { color: '#FFFFFF', fontSize: 13, fontWeight: 'bold' },
  categorySubText: { color: '#8E9EAF', fontSize: 10, marginTop: 2 },
  requestCard: { backgroundColor: '#161B22', borderRadius: 12, padding: 18, marginBottom: 15, borderWidth: 1, borderColor: '#1E2532' },
  requestCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 15 },
  requestTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  requestTime: { color: '#8E9EAF', fontSize: 12 },
  tagInProgress: { backgroundColor: '#05313D', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  tagTextInProgress: { color: '#00E5FF', fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
  tagPending: { backgroundColor: '#102A18', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  tagTextPending: { color: '#00C853', fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
  volunteerInfoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  volunteerAvatars: { flexDirection: 'row', marginRight: 10 },
  miniAvatar: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#2E3440', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#161B22' },
  miniAvatarText: { fontSize: 12 },
  volunteerText: { color: '#8E9EAF', fontSize: 14 },
  requestDetailsText: { color: '#B0B8C4', fontSize: 15, fontStyle: 'italic' },
  activityItem: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 15 },
  activityIconCircle: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  activityIcon: { fontSize: 18 },
  activityContent: { flex: 1 },
  activityText: { color: '#FFFFFF', fontSize: 15, lineHeight: 22, marginBottom: 4 },
  activityTime: { color: '#8E9EAF', fontSize: 12 },
  activityStatusDot: { width: 8, height: 8, borderRadius: 4, marginTop: 8, marginLeft: 6 },
  bottomNav: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', backgroundColor: '#050A13', paddingVertical: 10, paddingBottom: Platform.OS === 'ios' ? 30 : 15, borderTopWidth: 1, borderTopColor: '#161B22' },
  navItem: { alignItems: 'center', justifyContent: 'center' },
  navIcon: { fontSize: 22, color: '#8E9EAF', marginBottom: 4 },
  activeNavIcon: { color: '#00E5FF' },
  navIconWithBadge: { position: 'relative', marginBottom: 4 },
  badge: { position: 'absolute', top: -2, right: -4, width: 10, height: 10, borderRadius: 5, backgroundColor: '#00E5FF', borderWidth: 2, borderColor: '#050A13' },
  navText: { fontSize: 10, color: '#8E9EAF', fontWeight: '600', letterSpacing: 1 },
  activeNavText: { color: '#00E5FF' },
});

export default SeekerDashboard;
