import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, ActivityIndicator } from 'react-native';
import AppIcon from '../../components/AppIcon';
import { useAuth } from '../../providers/AuthProvider';

import { helpRequestService } from '../../services/helpRequestService';

const SeekerRequests = ({ navigation }) => {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState('Active');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile?.id) return;
    const unsubscribe = helpRequestService.subscribeToUserRequests(profile.id, (data) => {
        setRequests(data);
        setLoading(false);
    }, false); // isHelper = false
    return () => unsubscribe();
  }, [profile?.id]);

  const activeRequests = requests.filter(r => ['PENDING', 'IN_PROGRESS'].includes(r.status));
  const historyRequests = requests.filter(r => ['COMPLETED', 'CANCELLED'].includes(r.status));

  const displayRequests = activeTab === 'Active' ? activeRequests : historyRequests;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation.goBack()}>
          <AppIcon name="←" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>My Requests</Text>
        <TouchableOpacity style={styles.headerIconButton}>
          <AppIcon name="🔍" size={22} color="#FFFFFF" />
        </TouchableOpacity>

      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity onPress={() => setActiveTab('Active')} style={activeTab === 'Active' ? styles.activeTab : styles.inactiveTab}>
            <Text style={activeTab === 'Active' ? styles.activeTabText : styles.inactiveTabText}>Active</Text>
            {activeTab === 'Active' && <View style={styles.activeTabIndicator} />}
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setActiveTab('History')} style={activeTab === 'History' ? styles.activeTab : styles.inactiveTab}>
            <Text style={activeTab === 'History' ? styles.activeTabText : styles.inactiveTabText}>History</Text>
            {activeTab === 'History' && <View style={styles.activeTabIndicator} />}
          </TouchableOpacity>
        </View>

        {/* Filters */}
        <View style={styles.filtersContainer}>
          <TouchableOpacity style={styles.filterChip}>
            <Text style={styles.filterChipText}>Category</Text>
            <AppIcon name="›" size={12} color="#8E9EAF" style={{ transform: [{ rotate: '90deg' }] }} />

          </TouchableOpacity>
          <TouchableOpacity style={styles.filterChip}>
            <Text style={styles.filterChipText}>Status</Text>
            <AppIcon name="›" size={12} color="#8E9EAF" style={{ transform: [{ rotate: '90deg' }] }} />

          </TouchableOpacity>
        </View>

        {/* Timeline List */}
        <View style={styles.timelineContainer}>
          {loading ? (
              <ActivityIndicator size="large" color="#00E5FF" style={{marginTop: 50}} />
          ) : displayRequests.length === 0 ? (
              <Text style={{color: '#8E9EAF', textAlign: 'center', marginTop: 50}}>No requests found in this tab.</Text>
          ) : (
             displayRequests.map((req, index) => {
                 const isLast = index === displayRequests.length - 1;
                 return (
                  <View key={req.id} style={styles.timelineRow}>
                    <View style={styles.timelineIconContainer}>
                        <View style={[styles.timelineIconCircle, { borderColor: '#00E5FF', backgroundColor: '#051A22' }]}>
                            <AppIcon name="📋" size={18} color="#00E5FF" />
                        </View>

                        <View style={[styles.timelineLine, { height: isLast ? 0 : 130, backgroundColor: isLast ? 'transparent' : '#1E2532' }]} />
                    </View>
                    <View style={styles.timelineContent}>
                        <TouchableOpacity 
                            style={styles.requestCard}
                            onPress={() => navigation.navigate('SeekerRequestDetails', { requestId: req.id })}
                        >
                            <View style={styles.cardHeader}>
                                <View style={req.status === 'IN_PROGRESS' ? styles.tagInProgress : (req.status === 'PENDING' ? styles.tagPending : styles.tagCompleted)}>
                                    <Text style={req.status === 'IN_PROGRESS' ? styles.tagTextInProgress : (req.status === 'PENDING' ? styles.tagTextPending : styles.tagTextCompleted)}>
                                        {req.status}
                                    </Text>
                                </View>
                                <Text style={styles.cardTime}>{new Date(req.createdAt).toLocaleDateString()}</Text>
                            </View>
                            <Text style={styles.cardTitle}>{req.title || req.category}</Text>
                            <Text style={styles.cardDesc}>{req.description}</Text>
                        </TouchableOpacity>
                    </View>
                  </View>
                 );
             })
          )}
        </View>

      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('SeekerCategoryHelp')}
      >
        <AppIcon name="+" size={32} color="#000000" />
      </TouchableOpacity>


      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('SeekerDashboard')}>
          <AppIcon name="🏠" size={24} color="#8E9EAF" />
          <Text style={styles.navText}>HOME</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('SeekerRequests')}>
          <AppIcon name="📋" size={24} color="#00E5FF" active={true} />
          <Text style={[styles.navText, styles.activeNavText]}>REQUESTS</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('SeekerChat')}>
          <AppIcon name="💬" size={24} color="#8E9EAF" />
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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050A13' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 15, paddingTop: 15, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: '#161B22' },
  headerIconButton: { padding: 8 },
  headerIcon: { fontSize: 22, color: '#FFFFFF' },
  headerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
  scrollContent: { paddingBottom: 100 },
  tabsContainer: { flexDirection: 'row', paddingHorizontal: 20, marginTop: 10, borderBottomWidth: 1, borderBottomColor: '#161B22' },
  activeTab: { paddingVertical: 15, marginRight: 30, position: 'relative' },
  activeTabText: { color: '#00E5FF', fontSize: 16, fontWeight: 'bold' },
  activeTabIndicator: { position: 'absolute', bottom: -1, left: 0, right: 0, height: 3, backgroundColor: '#00E5FF' },
  inactiveTab: { paddingVertical: 15 },
  inactiveTabText: { color: '#8E9EAF', fontSize: 16, fontWeight: 'bold' },
  filtersContainer: { flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 20 },
  filterChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#161B22', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: '#1E2532', marginRight: 10 },
  filterChipText: { color: '#FFFFFF', fontSize: 14, marginRight: 8 },
  filterChipIcon: { color: '#8E9EAF', fontSize: 12 },
  timelineContainer: { paddingHorizontal: 5 },
  dateHeader: { color: '#8E9EAF', fontSize: 12, fontWeight: 'bold', letterSpacing: 1.5, marginLeft: 15, marginBottom: 20 },
  timelineRow: { flexDirection: 'row', marginBottom: 5 },
  timelineIconContainer: { alignItems: 'center', width: 60 },
  timelineIconCircle: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, justifyContent: 'center', alignItems: 'center', zIndex: 2, backgroundColor: '#050A13' },
  timelineIcon: { fontSize: 16 },
  timelineLine: { width: 1, position: 'absolute', top: 36, zIndex: 1 },
  timelineContent: { flex: 1, paddingRight: 20, paddingBottom: 25 },
  requestCard: { backgroundColor: '#161B22', borderRadius: 12, padding: 15, borderWidth: 1, borderColor: '#1E2532' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  tagInProgress: { backgroundColor: '#130B00', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  tagTextInProgress: { color: '#FFC107', fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
  tagPending: { backgroundColor: '#05313D', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  tagTextPending: { color: '#00E5FF', fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
  tagCompleted: { backgroundColor: '#102A18', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  tagTextCompleted: { color: '#00C853', fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
  cardTime: { color: '#8E9EAF', fontSize: 12 },
  cardTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '600', marginBottom: 6 },
  cardDesc: { color: '#8E9EAF', fontSize: 14, marginBottom: 15, lineHeight: 20 },
  fab: { position: 'absolute', bottom: Platform.OS === 'ios' ? 100 : 80, right: 20, width: 60, height: 60, borderRadius: 30, backgroundColor: '#00E5FF', justifyContent: 'center', alignItems: 'center', shadowColor: '#00E5FF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8, zIndex: 10 },
  fabIcon: { fontSize: 32, color: '#000000', fontWeight: '300' },
  bottomNav: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', backgroundColor: '#050A13', paddingVertical: Platform.OS === 'ios' ? 25 : 15, paddingBottom: Platform.OS === 'ios' ? 35 : 15, borderTopWidth: 1, borderTopColor: '#161B22' },
  navItem: { alignItems: 'center', justifyContent: 'center' },
  navIcon: { fontSize: 22, color: '#8E9EAF', marginBottom: 4 },
  activeNavIcon: { color: '#00E5FF' },
  navText: { fontSize: 10, color: '#8E9EAF', fontWeight: '600' },
  activeNavText: { color: '#00E5FF' },
});

export default SeekerRequests;
