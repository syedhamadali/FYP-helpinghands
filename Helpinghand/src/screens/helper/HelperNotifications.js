import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform } from 'react-native';

const HelperNotifications = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation.goBack()}>
          <Text style={styles.headerIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <TouchableOpacity style={styles.headerIconButton}>
          <Text style={styles.headerIconTitle}>⋮</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity style={styles.activeTab}>
          <Text style={styles.activeTabText}>All</Text>
          <View style={styles.activeTabIndicator} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.inactiveTab}>
          <Text style={styles.inactiveTabText}>Unread</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.inactiveTab}>
          <Text style={styles.inactiveTabText}>Archived</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Notification Item 1: Unread */}
        <TouchableOpacity style={styles.notificationItem}>
          <View style={styles.iconContainerCyan}>
            <Text style={styles.iconCyan}>🛒</Text>
          </View>
          <View style={styles.contentContainer}>
            <View style={styles.titleRow}>
               <Text style={styles.notificationTitle}>New Food Assistance Request</Text>
               <View style={styles.unreadDot} />
            </View>
            <View style={styles.descriptionRow}>
              <Text style={styles.notificationTime}>2m ago</Text>
              <Text style={styles.notificationDescription} numberOfLines={2}>
                Someone needs help with grocery delivery at 4th Ave.
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Notification Item 2: Unread */}
        <TouchableOpacity style={styles.notificationItem}>
          <View style={styles.iconContainerCyan}>
            <Text style={styles.iconCyan}>💬</Text>
          </View>
          <View style={styles.contentContainer}>
            <View style={styles.titleRow}>
               <Text style={styles.notificationTitle}>New Message</Text>
               <View style={styles.unreadDot} />
            </View>
            <View style={styles.descriptionRow}>
              <Text style={styles.notificationTime}>10m ago</Text>
              <Text style={styles.notificationDescription} numberOfLines={2}>
                Sarah M. sent you a message: "Thanks for the help!"
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Notification Item 3: Unread */}
        <TouchableOpacity style={styles.notificationItem}>
          <View style={styles.iconContainerCyan}>
            <Text style={styles.iconCyan}>🏥</Text>
          </View>
          <View style={styles.contentContainer}>
            <View style={styles.titleRow}>
               <Text style={styles.notificationTitle}>New Medical Request</Text>
               <View style={styles.unreadDot} />
            </View>
            <View style={styles.descriptionRow}>
              <Text style={styles.notificationTime}>15m ago</Text>
              <Text style={styles.notificationDescription} numberOfLines={2}>
                Prescription pickup needed at Walgreens for Mr. Henderson.
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Notification Item 4: Read */}
        <TouchableOpacity style={styles.notificationItem}>
          <View style={styles.iconContainerGrey}>
            <Text style={styles.iconGrey}>🚗</Text>
          </View>
          <View style={styles.contentContainer}>
            <View style={styles.titleRow}>
               <Text style={styles.notificationTitleRead}>New Transport Request</Text>
            </View>
            <View style={styles.descriptionRow}>
              <Text style={styles.notificationTime}>1h ago</Text>
              <Text style={styles.notificationDescription} numberOfLines={2}>
                Airport transfer request from Marcus V. for tomorrow morning.
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Notification Item 5: Read */}
        <TouchableOpacity style={styles.notificationItem}>
          <View style={styles.iconContainerGrey}>
            <Text style={styles.iconGrey}>✓</Text>
          </View>
          <View style={styles.contentContainer}>
            <View style={styles.titleRow}>
               <Text style={styles.notificationTitleRead}>Request Accepted</Text>
            </View>
            <View style={styles.descriptionRow}>
              <Text style={styles.notificationTime}>5h ago</Text>
              <Text style={styles.notificationDescription} numberOfLines={2}>
                Your help request for 'Lawn Mowing' has been accepted.
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Notification Item 6: Read */}
        <TouchableOpacity style={styles.notificationItem}>
          <View style={styles.iconContainerGrey}>
            <Text style={styles.iconGrey}>🏠</Text>
          </View>
          <View style={styles.contentContainer}>
            <View style={styles.titleRow}>
               <Text style={styles.notificationTitleRead}>New Shelter Check-in</Text>
            </View>
            <View style={styles.descriptionRow}>
              <Text style={styles.notificationTime}>3h ago</Text>
              <Text style={styles.notificationDescription} numberOfLines={2}>
                Help needed at the Downtown Community Center for night check-ins.
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Notification Item 7: Read */}
        <TouchableOpacity style={styles.notificationItem}>
          <View style={styles.iconContainerGrey}>
            <Text style={styles.iconGrey}>🔧</Text>
          </View>
          <View style={styles.contentContainer}>
             <View style={styles.titleRow}>
               <Text style={styles.notificationTitleRead}>New Home Repair Request</Text>
            </View>
            <View style={styles.descriptionRow}>
              <Text style={styles.notificationTime}>Yesterday</Text>
              <Text style={styles.notificationDescription} numberOfLines={2}>
                Assistance needed for appliance repair in Westside apartments.
              </Text>
            </View>
          </View>
        </TouchableOpacity>
        
        {/* Helper Padding at bottom */}
        <View style={{height: 20}} />

      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperDashboard')}>
          <Text style={styles.navIcon}>🏠</Text>
          <Text style={styles.navLabel}>HOME</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperTasks')}>
          <Text style={styles.navIcon}>📋</Text>
          <Text style={styles.navLabel}>TASKS</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperTracking')}>
          <Text style={styles.navIcon}>🗺️</Text>
          <Text style={styles.navLabel}>MAP</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperChat')}>
          <Text style={styles.navIcon}>💬</Text>
          <Text style={styles.navLabel}>CHAT</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperProfile')}>
          <Text style={styles.navIcon}>👤</Text>
          <Text style={styles.navLabel}>PROFILE</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050A13', // Slightly darker bg for lists
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingTop: 15,
    paddingBottom: 20,
  },
  headerIconButton: {
    padding: 8,
  },
  headerIcon: {
    fontSize: 22,
    color: '#FFFFFF',
  },
  headerIconTitle: {
    fontSize: 22,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#161B22',
  },
  activeTab: {
    marginRight: 25,
    paddingBottom: 15,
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
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  inactiveTab: {
    marginRight: 25,
    paddingBottom: 15,
  },
  inactiveTabText: {
    color: '#8E9EAF',
    fontSize: 16,
    fontWeight: '500',
  },
  scrollContent: {
    paddingHorizontal: 15,
    paddingTop: 15,
  },
  notificationItem: {
    flexDirection: 'row',
    backgroundColor: '#101520',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#1E2532',
  },
  iconContainerCyan: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 229, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    borderWidth: 1,
    borderColor: 'rgba(0, 229, 255, 0.3)',
  },
  iconContainerGrey: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#1E2532',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  iconCyan: {
    fontSize: 20,
    color: '#00E5FF',
  },
  iconGrey: {
    fontSize: 20,
    color: '#8E9EAF',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  notificationTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  notificationTitleRead: {
    color: '#E0E6ED',
    fontSize: 16,
    fontWeight: '600',
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#00E5FF',
     // Glow effect
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 5,
    elevation: 2,
  },
  descriptionRow: {
    position: 'relative',
  },
  notificationTime: {
    color: '#6e7a8e',
    fontSize: 11,
    marginBottom: 4,
  },
  notificationDescription: {
    color: '#A0AABF',
    fontSize: 13,
    lineHeight: 18,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#050A13',
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 25 : 12,
    borderTopWidth: 1,
    borderTopColor: '#161B22',
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIcon: {
    fontSize: 20,
    color: '#A0AABF',
    marginBottom: 4,
  },
  navText: {
    fontSize: 10,
    color: '#A0AABF',
  },
  navIconActive: {
    fontSize: 20,
    color: '#00E5FF',
    marginBottom: 4,
     // Glow effect
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 5,
    elevation: 2,
  },
  navTextActive: {
    fontSize: 10,
    color: '#00E5FF',
    fontWeight: 'bold',
  },
});

export default HelperNotifications;
