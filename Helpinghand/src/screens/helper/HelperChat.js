import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, TextInput, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { chatService } from '../../services/chatService';
import { helpRequestService } from '../../services/helpRequestService';
import { useAuth } from '../../providers/AuthProvider';
import AppIcon from '../../components/AppIcon';

const HelperChat = ({ route, navigation }) => {
  const { requestId: paramRequestId, seekerName: paramSeekerName = 'Seeker' } = route?.params || {};
  const { profile } = useAuth();
  const [activeRequestId, setActiveRequestId] = useState(paramRequestId);
  const [seekerName, setSeekerName] = useState(paramSeekerName);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);
  const [loadingChat, setLoadingChat] = useState(!paramRequestId);
  const scrollViewRef = React.useRef(null);
  
  // Sync seeker info in real-time
  useEffect(() => {
    if (!activeRequestId) return;
    const unsubscribe = helpRequestService.subscribeToHelpRequest(activeRequestId, (data) => {
        if (data && data.userName) {
            setSeekerName(data.userName);
        }
    });
    return () => unsubscribe();
  }, [activeRequestId]);

  // Find active request if accessed from bottom tab
  useEffect(() => {
    if (paramRequestId || !profile?.id) return;
    const unsubscribe = helpRequestService.subscribeToUserRequests(profile.id, (requests) => {
        const active = requests.filter(r => ['ACCEPTED', 'IN_PROGRESS', 'PENDING'].includes(r.status));
        if (active.length > 0) {
            setActiveRequestId(active[0].id);
            setSeekerName(active[0].userName || 'Seeker');
        }
        setLoadingChat(false);
    }, true);
    return () => unsubscribe();
  }, [paramRequestId, profile?.id]);

  useEffect(() => {
    if (!activeRequestId) return;
    const unsubscribe = chatService.subscribeToMessages(activeRequestId, (newMessages) => {
        setMessages(newMessages);
        setTimeout(() => {
            scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
    });
    return () => unsubscribe();
  }, [activeRequestId]);

  const handleSend = async () => {
      if (!message.trim() || !activeRequestId || sending) return;
      
      const msgText = message.trim();
      setSending(true);
      setMessage('');
      
      try {
          await chatService.sendMessage({
              requestId: activeRequestId,
              senderId: profile?.id || 'helper_err',
              senderName: profile?.name || 'Helper',
              text: msgText,
          });
      } catch (err) {
          console.error('Send message error:', err);
          setMessage(msgText);
          Alert.alert('Error', 'Failed to send message.');
      } finally {
          setSending(false);
      }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation.goBack()}>
          <AppIcon name="←" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        
        <View style={styles.userInfoBox}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>{seekerName.substring(0, 2).toUpperCase()}</Text>
            </View>
            <View style={styles.onlineBadge} />
          </View>
          <View>
            <Text style={styles.userName}>{seekerName}</Text>
            <Text style={styles.userStatus}>Online</Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerIconButton}>
            <AppIcon name="📹" size={22} color="#A0AABF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIconButton}>
            <AppIcon name="📞" size={22} color="#A0AABF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIconButton}>
            <AppIcon name="⋮" size={22} color="#A0AABF" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        ref={scrollViewRef}
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
      >
          {loadingChat ? (
             <Text style={{color: '#8E9EAF', textAlign: 'center', marginTop: 50}}>Loading chat...</Text>
          ) : !activeRequestId ? (
             <Text style={{color: '#8E9EAF', textAlign: 'center', marginTop: 50}}>You have no active chats. Visit "Tasks" to begin.</Text>
          ) : messages.length === 0 ? (
             <Text style={{color: '#8E9EAF', textAlign: 'center', marginTop: 50}}>No messages yet. Say hi!</Text>
          ) : (
             messages.map((msg, index) => {
                 const isMe = msg.senderId === profile?.id;
                 if (isMe) {
                     return (
                         <View key={msg.id || index} style={styles.messageRowSent}>
                           <View style={styles.messageContentWrapperSent}>
                               <View style={styles.messageBubbleSent}>
                                   <Text style={styles.messageTextSent}>{msg.text}</Text>
                               </View>
                           </View>
                           <View style={styles.smallAvatarCyanPlaceholder}>
                               <Text style={styles.smallAvatarIcon}>{msg.senderName?.substring(0,1).toUpperCase() || 'H'}</Text>
                           </View>
                         </View>
                     );
                 } else {
                     return (
                         <View key={msg.id || index} style={styles.messageRowReceived}>
                           <View style={styles.smallAvatarPlaceholder}>
                               <Text style={styles.smallAvatarText}>{msg.senderName?.substring(0,2).toUpperCase() || 'S'}</Text>
                           </View>
                           <View style={styles.messageContentWrapper}>
                               <View style={styles.messageBubbleReceived}>
                                   <Text style={styles.messageTextReceived}>{msg.text}</Text>
                               </View>
                           </View>
                         </View>
                     );
                 }
             })
          )}
      </ScrollView>

      {/* Input Area */}
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.inputContainer}>
          <TouchableOpacity style={styles.attachButton}>
            <AppIcon name="+" size={20} color="#A0AABF" />
          </TouchableOpacity>
          
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.textInput}
              placeholder="Type a message..."
              placeholderTextColor="#8E9EAF"
              value={message}
              onChangeText={setMessage}
              multiline
              editable={!!activeRequestId && !sending}
            />
            <TouchableOpacity style={styles.emojiButton}>
              <AppIcon name="😊" size={20} color="#A0AABF" />
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
            <AppIcon name="➤" size={18} color="#000000" />
          </TouchableOpacity>
        </View>

        {/* Bottom Navigation */}
        <View style={styles.bottomNav}>
          <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperDashboard')}>
            <AppIcon name="🏠" size={22} color="#8E9EAF" />
            <Text style={styles.navLabel}>HOME</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperTasks')}>
            <AppIcon name="📋" size={22} color="#8E9EAF" />
            <Text style={styles.navLabel}>TASKS</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperTracking')}>
            <AppIcon name="🗺️" size={22} color="#8E9EAF" />
            <Text style={styles.navLabel}>MAP</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperChat')}>
            <AppIcon name="💬" size={22} color="#00E5FF" active={true} />
            <Text style={[styles.navLabel, styles.activeNavText]}>CHAT</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperProfile')}>
            <AppIcon name="👤" size={22} color="#8E9EAF" />
            <Text style={styles.navLabel}>PROFILE</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0F1A',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingTop: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#161B22',
  },
  headerIconButton: {
    padding: 8,
  },
  headerIcon: {
    fontSize: 22,
    color: '#A0AABF',
  },
  userInfoBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#30363D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#A0AABF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  onlineBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#00E676',
    borderWidth: 2,
    borderColor: '#0A0F1A',
  },
  userName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  userStatus: {
    color: '#00E5FF',
    fontSize: 12,
  },
  headerActions: {
    flexDirection: 'row',
  },
  scrollContent: {
    paddingHorizontal: 15,
    paddingTop: 20,
    paddingBottom: 20,
  },
  contextCard: {
    backgroundColor: '#161B22',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#1E2532',
    marginBottom: 25,
  },
  contextLeft: {
    flex: 1,
    marginRight: 15,
  },
  contextBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  contextBadgeIcon: {
    fontSize: 12,
    color: '#00E5FF',
    marginRight: 5,
  },
  contextBadgeText: {
    fontSize: 10,
    color: '#00E5FF',
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  contextTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  contextSubtitle: {
    fontSize: 12,
    color: '#A0AABF',
    marginBottom: 15,
  },
  viewDetailsButton: {
    backgroundColor: '#00E5FF',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  viewDetailsText: {
    color: '#000000',
    fontSize: 12,
    fontWeight: 'bold',
  },
  contextImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#30363D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contextImageText: {
    fontSize: 10,
    color: '#A0AABF',
    textAlign: 'center',
  },
  dateDivider: {
    alignItems: 'center',
    marginBottom: 20,
  },
  dateBadge: {
    backgroundColor: '#161B22',
    paddingVertical: 5,
    paddingHorizontal: 15,
    borderRadius: 15,
  },
  dateText: {
    color: '#A0AABF',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  messageRowReceived: {
    flexDirection: 'row',
    marginBottom: 20,
    alignItems: 'flex-end',
  },
  smallAvatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#30363D',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    marginBottom: 15, // Alight to bottom of bubble minus time
  },
  smallAvatarText: {
    color: '#A0AABF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  messageContentWrapper: {
    flex: 1,
  },
  messageBubbleReceived: {
    backgroundColor: '#1E2532',
    padding: 15,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    alignSelf: 'flex-start',
    maxWidth: '90%',
  },
  messageTextReceived: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 20,
  },
  messageTimeLeft: {
    color: '#6e7a8e',
    fontSize: 10,
    marginTop: 6,
    marginLeft: 5,
  },
  messageRowSent: {
    flexDirection: 'row',
    marginBottom: 20,
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },
  messageContentWrapperSent: {
    flex: 1,
    alignItems: 'flex-end',
  },
  messageBubbleSent: {
    backgroundColor: '#00E5FF',
    padding: 15,
    borderRadius: 16,
    borderBottomRightRadius: 4,
    alignSelf: 'flex-end',
    maxWidth: '90%',
  },
  messageTextSent: {
    color: '#000000',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  messageTimeRight: {
    color: '#6e7a8e',
    fontSize: 10,
    marginTop: 6,
    marginRight: 5,
  },
  smallAvatarCyanPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#00E5FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
    marginBottom: 15,
  },
  smallAvatarIcon: {
    fontSize: 14,
    color: '#000',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#101520',
    borderTopWidth: 1,
    borderTopColor: '#1E2532',
  },
  attachButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#30363D',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  attachIcon: {
    color: '#A0AABF',
    fontSize: 20,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E2532',
    borderRadius: 20,
    paddingHorizontal: 15,
    minHeight: 40,
    maxHeight: 100,
  },
  textInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    paddingTop: 10,
    paddingBottom: 10,
  },
  emojiButton: {
    padding: 5,
  },
  emojiIcon: {
    fontSize: 18,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#00E5FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  sendIcon: {
    color: '#000000',
    fontSize: 16,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#050A13',
    paddingVertical: 12,
    paddingBottom: 25, // safe area padding
    borderTopWidth: 1,
    borderTopColor: '#161B22',
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  navIcon: {
    fontSize: 22,
    color: '#A0AABF',
  },
  navLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#A0AABF',
    marginTop: 4,
  },
  activeNavText: {
    color: '#00E5FF',
  },
});

export default HelperChat;
