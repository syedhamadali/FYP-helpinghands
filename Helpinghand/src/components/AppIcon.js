import React from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Feather from 'react-native-vector-icons/Feather';

/**
 * Mapping of emojis used in the app to Ionicons names.
 * This ensures consistency and allows for easy updates.
 */
const emojiToIconMap = {
  // General
  '🏠': { set: 'Ionicons', name: 'home-outline', active: 'home' },
  '📋': { set: 'Ionicons', name: 'list-outline', active: 'list' },
  '💬': { set: 'Ionicons', name: 'chatbubbles-outline', active: 'chatbubbles' },
  '👤': { set: 'Ionicons', name: 'person-outline', active: 'person' },
  '🔔': { set: 'Ionicons', name: 'notifications-outline', active: 'notifications' },
  '⚙️': { set: 'Ionicons', name: 'settings-sharp', active: 'settings' },
  '🔍': { set: 'Ionicons', name: 'search-outline', active: 'search' },
  '📍': { set: 'Ionicons', name: 'location-outline', active: 'location' },
  '🗺️': { set: 'Ionicons', name: 'map-outline', active: 'map' },
  '🚪': { set: 'Ionicons', name: 'log-out-outline', active: 'log-out' },
  '←': { set: 'Ionicons', name: 'arrow-back-outline' },
  '→': { set: 'Ionicons', name: 'arrow-forward-outline' },
  '›': { set: 'Ionicons', name: 'chevron-forward-outline' },
  '⊕': { set: 'Ionicons', name: 'add-circle-outline' },
  '+': { set: 'Ionicons', name: 'add-outline' },
  '✕': { set: 'Ionicons', name: 'close-outline' },
  '🔄': { set: 'Ionicons', name: 'refresh-outline' },
  '⭐': { set: 'Ionicons', name: 'star-outline', active: 'star' },
  '✅': { set: 'Ionicons', name: 'checkmark-circle-outline', active: 'checkmark-circle' },
  '✓': { set: 'Ionicons', name: 'checkmark-outline' },
  '❌': { set: 'Ionicons', name: 'close-circle-outline', active: 'close-circle' },
  '⏳': { set: 'Ionicons', name: 'time-outline' },
  '🤝': { set: 'Ionicons', name: 'people-outline' },
  '📭': { set: 'Ionicons', name: 'mail-open-outline' },
  '👋': { set: 'Ionicons', name: 'hand-left-outline' },
  '🌍': { set: 'Ionicons', name: 'earth-outline' },
  '🛡️': { set: 'Ionicons', name: 'shield-checkmark-outline' },
  '🔒': { set: 'Ionicons', name: 'lock-closed-outline' },
  '👁️‍🗨️': { set: 'Ionicons', name: 'eye-outline' },
  '🚨': { set: 'Ionicons', name: 'alert-circle-outline' },
  '📖': { set: 'Ionicons', name: 'book-outline' },
  'ⓘ': { set: 'Ionicons', name: 'information-circle-outline' },
  '⊗': { set: 'Ionicons', name: 'close-circle-outline' },
  '🏷️': { set: 'Ionicons', name: 'pricetag-outline' },
  '👥': { set: 'Ionicons', name: 'people-outline' },
  '📹': { set: 'Ionicons', name: 'videocam-outline', active: 'videocam' },
  '📞': { set: 'Ionicons', name: 'call-outline', active: 'call' },
  '⋮': { set: 'Ionicons', name: 'ellipsis-vertical-outline' },
  '➤': { set: 'Ionicons', name: 'send', active: 'send' },
  '😊': { set: 'Ionicons', name: 'happy-outline' },
  '✏️': { set: 'Ionicons', name: 'create-outline' },
  '🚀': { set: 'Ionicons', name: 'rocket-outline' },
  '▤': { set: 'Ionicons', name: 'menu-outline' },
  '👨🏻‍💼': { set: 'Ionicons', name: 'person-circle-outline' },
  '👨🏻': { set: 'Ionicons', name: 'person-outline' },
  '👦🏽': { set: 'Ionicons', name: 'person-outline' },
  '🗑': { set: 'Ionicons', name: 'trash-outline' },
  '✎': { set: 'Ionicons', name: 'create-outline' },
  '🗄️': { set: 'MaterialCommunityIcons', name: 'database-outline' },
  '📱': { set: 'Ionicons', name: 'phone-portrait-outline' },
  '🌐': { set: 'Ionicons', name: 'globe-outline' },
  '🧹': { set: 'Ionicons', name: 'brush-outline' },
  '📊': { set: 'Ionicons', name: 'bar-chart-outline' },
  '⏱': { set: 'Ionicons', name: 'stopwatch-outline' },
  '↩': { set: 'Ionicons', name: 'arrow-undo-outline' },
  '📌': { set: 'Ionicons', name: 'pin-outline' },
  '★': { set: 'Ionicons', name: 'star' },
  '☆': { set: 'Ionicons', name: 'star-outline' },
  '🆔': { set: 'Ionicons', name: 'finger-print-outline' },
  '≡': { set: 'Ionicons', name: 'document-text-outline' },
  'ℹ️': { set: 'Ionicons', name: 'information-circle-outline' },
  '⚠️': { set: 'Ionicons', name: 'warning-outline' },

  // Categories
  '🚑': { set: 'Ionicons', name: 'medical' },
  '🍎': { set: 'Ionicons', name: 'nutrition' },
  '🚗': { set: 'Ionicons', name: 'car' },
  '🛠️': { set: 'Ionicons', name: 'construct' },
  '🏥': { set: 'Ionicons', name: 'business' },
  '🍴': { set: 'Ionicons', name: 'restaurant' },
  '📦': { set: 'Ionicons', name: 'cube' },
  '🌪️': { set: 'Ionicons', name: 'thunderstorm' },
  '🩸': { set: 'Ionicons', name: 'water' }, // Using water for blood if no better match
  '🐾': { set: 'Ionicons', name: 'paw' },
  '👶': { set: 'Ionicons', name: 'happy' },
  '💧': { set: 'Ionicons', name: 'water' },
  '❄️': { set: 'Ionicons', name: 'snow' },
  '🏢': { set: 'Ionicons', name: 'business-outline' },
  '📇': { set: 'Ionicons', name: 'card-outline' },
  '👁️': { set: 'Ionicons', name: 'eye-outline' },
  '❗': { set: 'Ionicons', name: 'alert-circle-outline' },
  '🏡': { set: 'Ionicons', name: 'home-outline' },
  '🎂': { set: 'Ionicons', name: 'calendar-outline' },
  '🆘': { set: 'Ionicons', name: 'help-buoy-outline' },
  '✉️': { set: 'Ionicons', name: 'mail-outline', active: 'mail' },
  '🕒': { set: 'Ionicons', name: 'time-outline' },
  '▶️': { set: 'Ionicons', name: 'play-outline' },
  '❤️': { set: 'Ionicons', name: 'heart' },
  '🔧': { set: 'Ionicons', name: 'construct-outline' },
  '🍽️': { set: 'Ionicons', name: 'restaurant-outline' },
  '✨': { set: 'Ionicons', name: 'sparkles-outline' },
  '💎': { set: 'Ionicons', name: 'diamond-outline' },
  '📧': { set: 'Ionicons', name: 'mail-outline' },
  '🙈': { set: 'Ionicons', name: 'eye-off-outline' },
  'G': { set: 'Ionicons', name: 'logo-google' },
  '': { set: 'Ionicons', name: 'logo-apple' },
};

/**
 * A wrapper component that renders a professional icon based on an emoji or icon name.
 */
export const AppIcon = ({ name, size = 24, color = '#FFFFFF', style, type, active = false }) => {
  const iconData = emojiToIconMap[name] || { set: 'Ionicons', name: name };
  const iconName = active && iconData.active ? iconData.active : iconData.name;
  const IconSet = {
    Ionicons,
    MaterialCommunityIcons,
    MaterialIcons,
    Feather,
  }[type || iconData.set] || Ionicons;

  return <IconSet name={iconName} size={size} color={color} style={style} />;
};

export default AppIcon;
