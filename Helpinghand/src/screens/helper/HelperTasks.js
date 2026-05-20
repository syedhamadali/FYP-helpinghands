import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, ActivityIndicator, Alert } from 'react-native';
import AppIcon from '../../components/AppIcon';
import { useAuth } from '../../providers/AuthProvider';

import { helpRequestService } from '../../services/helpRequestService';

const HelperTasks = ({ navigation }) => {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState('Ongoing');
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile?.id) return;
    const unsubscribe = helpRequestService.subscribeToUserRequests(profile.id, (data) => {
        setTasks(data);
        setLoading(false);
    }, true); // isHelper = true
    return () => unsubscribe();
  }, [profile?.id]);

  const ongoingTasks = tasks.filter(r => ['PENDING', 'ACCEPTED', 'ARRIVED', 'IN_PROGRESS'].includes(r.status));
  const completedTasks = tasks.filter(r => r.status === 'COMPLETED');
  const cancelledTasks = tasks.filter(r => r.status === 'CANCELLED');

  let displayTasks = [];
  if (activeTab === 'Ongoing') displayTasks = ongoingTasks;
  else if (activeTab === 'Completed') displayTasks = completedTasks;
  else displayTasks = cancelledTasks;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <AppIcon name="🤝" size={24} color="#00E5FF" style={{ marginRight: 10 }} />
          <Text style={styles.headerTitle}>My Tasks</Text>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconButton}>
            <AppIcon name="🔍" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton}>
            <AppIcon name="🔔" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'Ongoing' && styles.activeTab]}
          onPress={() => setActiveTab('Ongoing')}
        >
          <Text style={[styles.tabText, activeTab === 'Ongoing' && styles.activeTabText]}>Ongoing</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'Completed' && styles.activeTab]}
          onPress={() => setActiveTab('Completed')}
        >
          <Text style={[styles.tabText, activeTab === 'Completed' && styles.activeTabText]}>Completed</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'Cancelled' && styles.activeTab]}
          onPress={() => setActiveTab('Cancelled')}
        >
          <Text style={[styles.tabText, activeTab === 'Cancelled' && styles.activeTabText]}>Cancelled</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {loading ? (
             <ActivityIndicator size="large" color="#00E5FF" style={{marginTop: 50}} />
          ) : displayTasks.length === 0 ? (
             <Text style={{color: '#8E9EAF', textAlign: 'center', marginTop: 50}}>No tasks found in this tab.</Text>
          ) : (
            displayTasks.map(task => (
                <View key={task.id} style={styles.taskCard}>
                  <View style={styles.cardHeader}>
                    <View style={styles.cardHeaderLeft}>
                      <View style={[styles.categoryIconContainer, { backgroundColor: 'rgba(0, 229, 255, 0.1)' }]}>
                        <AppIcon name="📋" size={20} color="#00E5FF" />
                      </View>

                      <View>
                        <Text style={styles.taskTitle}>{task.title || task.category}</Text>
                        <Text style={styles.seekerName}>Seeker: {task.userName || 'Anonymous'}</Text>
                      </View>
                    </View>
                    <View style={[styles.badgeContainer, { backgroundColor: 'rgba(0, 229, 255, 0.15)' }]}>
                      <Text style={[styles.badgeText, { color: '#00E5FF' }]}>{task.status}</Text>
                    </View>
                  </View>
                  
                  <View style={styles.detailsContainer}>
                    <View style={styles.detailRow}>
                      <AppIcon name="🕒" size={14} color="#8E9EAF" style={{ marginRight: 10 }} />
                      <Text style={styles.detailText}>{new Date(task.createdAt).toLocaleString()}</Text>
                    </View>

                    {task.location?.address && (
                        <View style={styles.detailRow}>
                          <AppIcon name="📍" size={14} color="#8E9EAF" style={{ marginRight: 10 }} />
                          <Text style={styles.detailText}>{task.location.address}</Text>
                        </View>

                    )}
                  </View>

                  {/* --- Action Buttons: 2-row layout --- */}
                  {/* Row 1: Info buttons always shown */}
                  <View style={styles.actionRowTop}>
                    <TouchableOpacity
                      style={styles.infoButton}
                      onPress={() => navigation.navigate('HelperChat', { requestId: task.id })}
                    >
                      <AppIcon name="💬" size={16} color="#FFFFFF" style={{ marginRight: 5 }} />
                      <Text style={styles.infoButtonText}>Chat</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.infoButton}
                      onPress={() => navigation.navigate('HelperRequestDetail', { requestId: task.id })}
                    >
                      <AppIcon name="📋" size={16} color="#FFFFFF" style={{ marginRight: 5 }} />
                      <Text style={styles.infoButtonText}>Details</Text>
                    </TouchableOpacity>

                    {(task.status === 'ACCEPTED' || task.status === 'ARRIVED' || task.status === 'IN_PROGRESS') && (
                      <TouchableOpacity
                        style={styles.trackButton}
                        onPress={() => navigation.navigate('HelperTracking', { requestId: task.id })}
                      >
                        <AppIcon name="🗺️" size={16} color="#00E5FF" style={{ marginRight: 5 }} />
                        <Text style={styles.trackButtonText}>Track</Text>
                      </TouchableOpacity>

                    )}
                  </View>

                  {/* Row 2: Status action buttons — one per line, full width */}
                  {task.status === 'ACCEPTED' && (
                    <TouchableOpacity
                      style={styles.actionButtonFull}
                      onPress={async () => {
                        try {
                          await helpRequestService.updateHelpRequestStatus(task.id, 'ARRIVED');
                        } catch (e) {
                          Alert.alert('Error', 'Failed to update status.');
                        }
                      }}
                    >
                      <AppIcon name="📍" size={18} color="#0A0F1A" style={{ marginRight: 8 }} />
                      <Text style={styles.actionButtonFullText}>Mark as Arrived</Text>
                    </TouchableOpacity>

                  )}
                  {task.status === 'ARRIVED' && (
                    <TouchableOpacity
                      style={[styles.actionButtonFull, styles.actionButtonStart]}
                      onPress={async () => {
                        try {
                          await helpRequestService.updateHelpRequestStatus(task.id, 'IN_PROGRESS');
                        } catch (e) {
                          Alert.alert('Error', 'This request is no longer available.');
                        }
                      }}
                    >
                      <AppIcon name="▶️" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                      <Text style={styles.actionButtonFullTextLight}>Start Task</Text>
                    </TouchableOpacity>

                  )}
                  {task.status === 'IN_PROGRESS' && (
                    <TouchableOpacity
                      style={[styles.actionButtonFull, styles.actionButtonComplete]}
                      onPress={async () => {
                        try {
                          await helpRequestService.updateHelpRequestStatus(task.id, 'COMPLETED');
                        } catch (e) {
                          Alert.alert('Error', 'Failed to update status.');
                        }
                      }}
                    >
                      <AppIcon name="✅" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                      <Text style={styles.actionButtonFullTextLight}>Mark as Complete</Text>
                    </TouchableOpacity>

                  )}
                </View>
            ))
          )}
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperDashboard')}>
          <AppIcon name="🏠" size={24} color="#8E9EAF" />
          <Text style={styles.navLabel}>HOME</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperTasks')}>
          <AppIcon name="📋" size={24} color="#00E5FF" active={true} />
          <Text style={[styles.navLabel, styles.activeNavText]}>TASKS</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperTracking')}>
          <AppIcon name="🗺️" size={24} color="#8E9EAF" />
          <Text style={styles.navLabel}>MAP</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperChat')}>
          <AppIcon name="💬" size={24} color="#8E9EAF" />
          <Text style={styles.navLabel}>CHAT</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperProfile')}>
          <AppIcon name="👤" size={24} color="#8E9EAF" />
          <Text style={styles.navLabel}>PROFILE</Text>
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0F1A' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 15 },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  headerIcon: { fontSize: 22, marginRight: 10, color: '#00E5FF' },
  headerTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: 'bold' },
  headerRight: { flexDirection: 'row' },
  iconButton: { marginLeft: 15 },
  topIcon: { fontSize: 20, color: '#FFFFFF' },
  tabsContainer: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#1E2532', paddingHorizontal: 20 },
  tab: { flex: 1, paddingVertical: 15, alignItems: 'center' },
  activeTab: { borderBottomWidth: 2, borderBottomColor: '#00E5FF' },
  tabText: { color: '#8E9EAF', fontSize: 14, fontWeight: '600' },
  activeTabText: { color: '#00E5FF', fontWeight: 'bold' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 30 },
  taskCard: { backgroundColor: '#161B22', borderRadius: 16, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: '#1E2532' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 15 },
  cardHeaderLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  categoryIconContainer: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  categoryIcon: { fontSize: 20 },
  taskTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  seekerName: { color: '#8E9EAF', fontSize: 13 },
  badgeContainer: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  badgeText: { fontSize: 10, fontWeight: 'bold', letterSpacing: 0.5 },
  detailsContainer: { marginBottom: 20 },
  detailRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  detailIcon: { fontSize: 16, marginRight: 10, color: '#8E9EAF' },
  detailText: { color: '#A0AABF', fontSize: 14 },
  // --- New 2-row action button styles ---
  actionRowTop: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  infoButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1C2333',
    borderWidth: 1,
    borderColor: '#2A3441',
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 8,
    marginRight: 10,
  },
  infoButtonIcon: { fontSize: 16, marginRight: 5 },
  infoButtonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  trackButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 229, 255, 0.08)',
    borderWidth: 1,
    borderColor: '#00E5FF',
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 8,
  },
  trackButtonText: { color: '#00E5FF', fontSize: 13, fontWeight: '700' },
  actionButtonFull: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00E5FF',
    borderRadius: 12,
    paddingVertical: 14,
    marginTop: 4,
  },
  actionButtonStart: {
    backgroundColor: '#7C3AED',
  },
  actionButtonComplete: {
    backgroundColor: '#10B981',
  },
  actionButtonFullIcon: { fontSize: 18, marginRight: 8 },
  actionButtonFullText: { color: '#0A0F1A', fontSize: 15, fontWeight: 'bold', letterSpacing: 0.3 },
  actionButtonFullTextLight: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold', letterSpacing: 0.3 },
  bottomNav: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', backgroundColor: '#0A0F1A', paddingVertical: 12, borderTopWidth: 1, borderTopColor: '#1E2532', paddingBottom: 25 },
  navItem: { alignItems: 'center', justifyContent: 'center' },
  navIcon: { fontSize: 20, color: '#8E9EAF', marginBottom: 4 },
  navLabel: { fontSize: 10, fontWeight: '600', color: '#8E9EAF' },
  activeNavText: { color: '#00E5FF' },
});

export default HelperTasks;
