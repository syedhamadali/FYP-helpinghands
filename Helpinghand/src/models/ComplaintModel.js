export const createComplaintModel = (userId, targetUserId, requestId, type, description) => ({
    userId, // the user filing the complaint
    targetUserId, // the user being complained about (optional)
    requestId, // corresponding request (optional)
    type, // 'Feedback', 'Complaint', 'Bug' etc.
    description,
    status: 'Pending', // Pending, Reviewed, Resolved
    createdAt: Date.now(),
    updatedAt: Date.now()
});
