const Member = require('../models/Member');

/**
 * Check if adding parentId as an ancestor of childId would create a cycle.
 * Walks up the ancestor chain from parentId to see if childId is found.
 */
async function wouldCreateCycle(parentId, childId) {
    if (!parentId || !childId) return false;
    if (parentId.toString() === childId.toString()) return true;

    const visited = new Set();
    const queue = [parentId.toString()];

    while (queue.length > 0) {
        const currentId = queue.shift();
        if (visited.has(currentId)) continue;
        visited.add(currentId);

        const member = await Member.findById(currentId).lean();
        if (!member) continue;

        if (member.fatherId) {
            const fId = member.fatherId.toString();
            if (fId === childId.toString()) return true;
            queue.push(fId);
        }
        if (member.motherId) {
            const mId = member.motherId.toString();
            if (mId === childId.toString()) return true;
            queue.push(mId);
        }
    }

    return false;
}

/**
 * Validate that a member doesn't already have a father/mother assigned.
 */
async function validateSingleParent(memberId, parentType) {
    const member = await Member.findById(memberId).lean();
    if (!member) return { valid: false, error: 'Member not found' };

    if (parentType === 'father' && member.fatherId) {
        return { valid: false, error: 'This member already has a father assigned' };
    }
    if (parentType === 'mother' && member.motherId) {
        return { valid: false, error: 'This member already has a mother assigned' };
    }

    return { valid: true };
}

module.exports = { wouldCreateCycle, validateSingleParent };
