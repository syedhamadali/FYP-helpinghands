import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, TextInput, KeyboardAvoidingView, Platform, Alert, ActivityIndicator } from 'react-native';
import AppIcon from '../../components/AppIcon';

import { chatService } from '../../services/chatService';
import { helpRequestService } from '../../services/helpRequestService';
import { useAuth } from '../../providers/AuthProvider';

const SeekerChat = ({ route, navigation }) => {
  const { requestId: paramRequestId } = route?.params || {};
  const { profile } = useAuth();
  const [activeRequestId, setActiveRequestId] = useState(paramRequestId);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);
  const [loadingChat, setLoadingChat] = useState(!paramRequestId);
  const scrollViewRef = useRef(null);
  
  // Find active request if accessed from bottom tab
  useEffect(() => {
    if (paramRequestId || !profile?.id) return;
    const unsubscribe = helpRequestService.subscribeToUserRequests(profile.id, (requests) => {
        const active = requests.filter(r => r.status === 'IN_PROGRESS' || r.status === 'PENDING');
        if (active.length > 0) {
            setActiveRequestId(active[0].id);
        }
        setLoadingChat(false);
    }, false);
    return () => unsubscribe();
  }, [paramRequestId, profile?.id]);

  useEffect(() => {
    if (!activeRequestId) return;
    const unsubscribe = chatService.subscribeToMessages(activeRequestId, (newMessages) => {
        setMessages(newMessages);
        // Auto-scroll to bottom when new messages arrive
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
              senderId: profile?.id || 'seeker_err',
              senderName: profile?.name || 'Seeker',
              text: msgText,
          });
      } catch (err) {
          console.error('Send message error:', err);
          setMessage(msgText);
          Alert.alert('Error', 'Failed to send message. Please try again.');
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

        <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>Helping Hands</Text>
            <Text style={styles.headerSubtitle}>LIVE CHAT</Text>
        </View>
        <TouchableOpacity style={styles.headerIconButton}>
          <AppIcon name="ⓘ" size={24} color="#FFFFFF" />
        </TouchableOpacity>

      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.keyboardAvoidingView}
      >
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
        >
          {loadingChat ? (
             <Text style={{color: '#8E9EAF', textAlign: 'center', marginTop: 50}}>Loading chat...</Text>
          ) : !activeRequestId ? (
             <Text style={{color: '#8E9EAF', textAlign: 'center', marginTop: 50}}>You have no active chats. Visit "Requests" to begin.</Text>
          ) : messages.length === 0 ? (
             <Text style={{color: '#8E9EAF', textAlign: 'center', marginTop: 50}}>No messages yet. Say hi!</Text>
          ) : (
             messages.map((msg, index) => {
                 const isMe = msg.senderId === profile?.id;
                 if (isMe) {
                     return (
                         <View key={msg.id || index} style={styles.messageRowYou}>
                           <View style={styles.messageContainerYou}>
                               <Text style={styles.senderNameYou}>{msg.senderName}</Text>
                               <View style={styles.bubbleYou}>
                                   <Text style={styles.bubbleTextYou}>{msg.text}</Text>
                               </View>
                           </View>
                           <View style={styles.avatarOutlineYou}>
                               <View style={styles.avatarCircleYou}>
                                   <Text style={styles.avatarTextMin}>{msg.senderName?.substring(0,1).toUpperCase() || 'S'}</Text>
                               </View>
                           </View>
                         </View>
                     );
                 } else {
                     return (
                         <View key={msg.id || index} style={styles.messageRowHelper}>
                           <View style={styles.avatarOutline}>
                               <View style={styles.avatarCircleHelper}>
                                   <Text style={styles.avatarTextMin}>{msg.senderName?.substring(0,1).toUpperCase() || 'H'}</Text>
                               </View>
                           </View>
                           <View style={styles.messageContainer}>
                               <Text style={styles.senderNameHelper}>{msg.senderName}</Text>
                               <View style={styles.bubbleHelper}>
                                   <Text style={styles.bubbleTextHelper}>{msg.text}</Text>
                               </View>
                           </View>
                         </View>
                     );
                 }
             })
          )}
        </ScrollView>

        {/* Input Area */}
        <View style={styles.inputArea}>
          <TouchableOpacity style={styles.addButton}>
            <AppIcon name="+" size={24} color="#8E9EAF" />
          </TouchableOpacity>

          <View style={styles.textInputContainer}>
            <TextInput
              style={styles.textInput}
              placeholder="Type a message..."
              placeholderTextColor="#6e7a8e"
              value={message}
              onChangeText={setMessage}
              multiline
              editable={!!activeRequestId && !sending}
            />
          </View>
          <TouchableOpacity
            style={[styles.sendButton, sending && styles.sendButtonDisabled]}
            onPress={handleSend}
            disabled={sending}
          >
            {sending
              ? <ActivityIndicator size="small" color="#000" />
              : <AppIcon name="→" size={20} color="#000000" type="Ionicons" />
            }

          </TouchableOpacity>
        </View>

      </KeyboardAvoidingView>

    </SafeAreaView>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050A13', // Deep dark blue background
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
  headerTitleContainer: {
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#00E5FF',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginTop: 2,
  },
  contextCardContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#161B22',
  },
  contextCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#101520',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1E2532',
  },
  contextImagePlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#1E2532',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  contextImageIcon: {
    fontSize: 24,
  },
  contextInfo: {
    flex: 1,
  },
  contextTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  contextSubInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contextDate: {
    color: '#8E9EAF',
    fontSize: 12,
  },
  dotSeparator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#3E424B',
    marginHorizontal: 8,
  },
  contextStatus: {
    color: '#00E5FF',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  contextMenuButton: {
    padding: 8,
  },
  contextMenuIcon: {
    color: '#8E9EAF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  timestampContainer: {
    alignSelf: 'center',
    backgroundColor: '#101520',
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: 15,
    marginBottom: 30,
  },
  timestampText: {
    color: '#6e7a8e',
    fontSize: 10,
    letterSpacing: 0.5,
  },
  messageRowHelper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 25,
  },
  avatarOutline: {
    padding: 2,
    borderRadius: 18,
    backgroundColor: '#050A13', // Match background to obscure line
    marginRight: 10,
    marginBottom: 5,
  },
  avatarCircleHelper: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFCCBC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarTextMin: {
    fontSize: 16,
  },
  messageContainer: {
    flex: 1,
    alignItems: 'flex-start',
  },
  senderNameHelper: {
    color: '#6e7a8e',
    fontSize: 12,
    marginBottom: 6,
    marginLeft: 5,
  },
  bubbleHelper: {
    backgroundColor: '#262A33', // Lighter grey for bubble
    padding: 16,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    maxWidth: '90%',
  },
  bubbleTextHelper: {
    color: '#FFFFFF',
    fontSize: 16,
    lineHeight: 24,
  },
  messageRowYou: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 25,
    justifyContent: 'flex-end',
  },
  messageContainerYou: {
    flex: 1,
    alignItems: 'flex-end',
  },
  senderNameYou: {
    color: '#6e7a8e',
    fontSize: 12,
    marginBottom: 6,
    marginRight: 5,
    alignSelf: 'flex-end',
  },
  bubbleYou: {
    backgroundColor: '#00E5FF',
    padding: 16,
    borderRadius: 16,
    borderBottomRightRadius: 4,
    maxWidth: '90%',
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  bubbleTextYou: {
    color: '#000000',
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
  },
  avatarOutlineYou: {
    padding: 2,
    borderRadius: 18,
    backgroundColor: '#050A13',
    marginLeft: 10,
    marginBottom: 5,
  },
  avatarCircleYou: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E1BEE7', // Different background for Seeker avatar
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    marginTop: 8,
    paddingRight: 10,
  },
  statusIcon: {
    color: '#6e7a8e',
    fontSize: 12,
    marginRight: 4,
  },
  statusText: {
    color: '#6e7a8e',
    fontSize: 10,
    letterSpacing: 1,
  },
  inputArea: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#161B22',
    backgroundColor: '#050A13',
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#101520',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  addButtonIcon: {
    fontSize: 24,
    color: '#8E9EAF',
    fontWeight: '300',
  },
  textInputContainer: {
    flex: 1,
    backgroundColor: '#101520',
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    borderWidth: 1,
    borderColor: '#1E2532',
    marginRight: 12,
    maxHeight: 100,
  },
  textInput: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#00E5FF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 5,
  },
  sendButtonDisabled: {
    backgroundColor: '#005f6b',
    shadowOpacity: 0.1,
    elevation: 1,
  },
  sendButtonIcon: {
    fontSize: 20,
    color: '#000000',
    fontWeight: 'bold',
  },
});

export default SeekerChat;
