export const createReviewModel = (reviewerId, targetUserId, requestId, rating, comment) => ({
    reviewerId,
    targetUserId,
    requestId,
    rating,
    comment,
    createdAt: Date.now(),
    updatedAt: Date.now()
});
