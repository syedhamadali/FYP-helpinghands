/**
 * Seed Script Description
 * -----------------------
 * This script documents the structure for your Firestore database.
 * Since Firestore is created on the fly, you don't 'run' this script,
 * but your app will follow this structure automatically.
 * 
 * Collections & Fields:
 * 
 * 1. users
 *    - name (string)
 *    - email (string)
 *    - phone (string)
 *    - role (string: 'admin', 'volunteer', 'user')
 *    - location (geopoint or string)
 *    - profileImage (string URL)
 *    - createdAt (number)
 * 
 * 2. helpRequests
 *    - userId (string)
 *    - title (string)
 *    - description (string)
 *    - helpType (string)
 *    - location (string)
 *    - status (string: 'pending', 'active', 'completed')
 *    - createdAt (number)
 * 
 * 3. responses
 *    - requestId (string)
 *    - volunteerId (string)
 *    - message (string)
 *    - status (string: 'offered', 'accepted', 'rejected')
 *    - createdAt (number)
 * 
 * 4. chats
 *    - requestId (string)
 *    - senderId (string)
 *    - receiverId (string)
 *    - message (string)
 *    - timestamp (number)
 * 
 * 5. notifications
 *    - userId (string)
 *    - title (string)
 *    - message (string)
 *    - isRead (boolean)
 *    - createdAt (number)
 */

console.log("Firestore structure is set in the services layer.");
