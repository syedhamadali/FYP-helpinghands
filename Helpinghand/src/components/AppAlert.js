import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
  Dimensions,
  Platform,
  BackHandler
} from 'react-native';
import AppIcon from './AppIcon';

const { width, height } = Dimensions.get('window');

let alertInstance = null;

const AppAlert = () => {
  const [visible, setVisible] = useState(false);
  const [config, setConfig] = useState({
    title: '',
    message: '',
    buttons: [],
    type: 'info', // 'info', 'success', 'error', 'warning'
  });

  const fadeAnim = useState(new Animated.Value(0))[0];
  const scaleAnim = useState(new Animated.Value(0.8))[0];

  useEffect(() => {
    alertInstance = {
      alert: (title, message, buttons = [], type = 'info') => {
        // Standard RN Alert.alert behavior: if no buttons provided, default to OK
        let finalButtons = buttons;
        if (!buttons || buttons.length === 0) {
          finalButtons = [{ text: 'OK', onPress: () => {} }];
        }

        setConfig({ title, message, buttons: finalButtons, type });
        setVisible(true);
      }
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (visible) {
        // If there's a cancel button, handle it, otherwise just dismiss
        setVisible(false);
        return true;
      }
      return false;
    });

    return () => backHandler.remove();
  }, [visible]);

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 100,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }).start();
      scaleAnim.setValue(0.8);
    }
  }, [visible, fadeAnim, scaleAnim]);

  if (!visible) return null;

  const getIcon = () => {
    switch (config.type) {
      case 'success': return { name: '✅', color: '#00E676' };
      case 'error': return { name: '❌', color: '#FF5252' };
      case 'warning': return { name: '⚠️', color: '#FFD740' };
      default: return { name: 'ℹ️', color: '#00E5FF' };
    }
  };

  const icon = getIcon();

  const handleButtonPress = (onPress) => {
    setVisible(false);
    if (onPress) {
      setTimeout(onPress, 300); // Wait for modal to dismiss
    }
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={() => setVisible(false)}
    >
      <View style={styles.overlay}>
        <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
           <TouchableOpacity 
             activeOpacity={1} 
             style={styles.fullScreen} 
             onPress={() => {
               // Optional: dismiss on backdrop press if needed
               // setVisible(false);
             }} 
           />
        </Animated.View>

        <Animated.View 
          style={[
            styles.alertContainer, 
            { 
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }]
            }
          ]}
        >
          <View style={[styles.iconBadge, { backgroundColor: `${icon.color}20` }]}>
            <AppIcon name={icon.name} size={28} color={icon.color} />
          </View>

          <View style={styles.content}>
            {config.title ? <Text style={styles.title}>{config.title}</Text> : null}
            <Text style={styles.message}>{config.message}</Text>
          </View>

          <View style={styles.buttonContainer}>
            {config.buttons.map((btn, index) => {
              const isCancel = btn.style === 'cancel';
              const isDestructive = btn.style === 'destructive';
              
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.button,
                    index > 0 && styles.buttonBorder,
                    config.buttons.length > 2 && styles.verticalButton
                  ]}
                  onPress={() => handleButtonPress(btn.onPress)}
                >
                  <Text style={[
                    styles.buttonText,
                    isCancel && styles.cancelText,
                    isDestructive && styles.destructiveText,
                    !isCancel && !isDestructive && { color: icon.color }
                  ]}>
                    {btn.text}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

// Global helper
export const showAppAlert = (title, message, buttons, options) => {
  if (alertInstance) {
    // Auto-detect type
    let type = 'info';
    const lowerTitle = (title || '').toLowerCase();
    const lowerMessage = (message || '').toLowerCase();
    
    if (lowerTitle.includes('error') || lowerTitle.includes('failed') || lowerMessage.includes('error') || lowerMessage.includes('failed')) {
      type = 'error';
    } else if (lowerTitle.includes('success') || lowerMessage.includes('success') || lowerMessage.includes('thank')) {
      type = 'success';
    } else if (lowerTitle.includes('warning') || lowerTitle.includes('caution')) {
      type = 'warning';
    } else if (buttons && buttons.length > 1) {
      // If it's a confirmation (multiple buttons), keep it as info but style might differ
      type = 'info';
    }

    alertInstance.alert(title, message, buttons, type);
  } else {
    // Fallback to native alert if instance not ready
    const { Alert } = require('react-native');
    Alert.alert(title, message, buttons, options);
  }
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
  },
  fullScreen: {
    flex: 1,
  },
  alertContainer: {
    width: width * 0.85,
    backgroundColor: '#111827',
    borderRadius: 24,
    paddingTop: 30,
    borderWidth: 1,
    borderColor: '#1F2937',
    overflow: 'hidden',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.5,
        shadowRadius: 20,
      },
      android: {
        elevation: 20,
      },
    }),
  },
  iconBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  content: {
    paddingHorizontal: 25,
    paddingBottom: 25,
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 22,
  },
  buttonContainer: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderColor: '#1F2937',
    width: '100%',
  },
  verticalButton: {
    width: '100%',
    borderLeftWidth: 0,
    borderTopWidth: 1,
  },
  button: {
    flex: 1,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 15,
  },
  buttonBorder: {
    borderLeftWidth: 1,
    borderColor: '#1F2937',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  cancelText: {
    color: '#6B7280',
  },
  destructiveText: {
    color: '#EF4444',
  },
});

export default AppAlert;
