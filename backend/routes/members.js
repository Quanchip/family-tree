const express = require('express');
const router = express.Router();
const Member = require('../models/Member');
const { wouldCreateCycle, validateSingleParent } = require('../middleware/validation');

// GET /api/members — Fetch all members
router.get('/', async (req, res) => {
    try {
        const members = await Member.find().lean();
        res.json(members);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/members/:id — Fetch single member
router.get('/:id', async (req, res) => {
    try {
        const member = await Member.findById(req.params.id).lean();
        if (!member) return res.status(404).json({ error: 'Member not found' });
        res.json(member);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/members — Create a new member
router.post('/', async (req, res) => {
    try {
        const { name, gender, dateOfBirth, fatherId, motherId, childId, parentType, spouseId } = req.body;

        // If linking to existing child, validate single parent
        if (childId && parentType) {
            const parentCheck = await validateSingleParent(childId, parentType);
            if (!parentCheck.valid) {
                return res.status(400).json({ error: parentCheck.error });
            }
        }

        // Validate spouse doesn't already have a spouse
        if (spouseId) {
            const existingSpouse = await Member.findById(spouseId).lean();
            if (!existingSpouse) return res.status(404).json({ error: 'Spouse member not found' });
            if (existingSpouse.spouseId) {
                return res.status(400).json({ error: 'This member already has a spouse' });
            }
        }

        // Create the new member
        const newMember = new Member({
            name,
            gender: gender || 'other',
            dateOfBirth: dateOfBirth || '',
            fatherId: fatherId || null,
            motherId: motherId || null,
            spouseId: spouseId || null,
            childrenIds: [],
        });

        // If this is a new parent being added to an existing child
        if (childId) {
            const cycle = await wouldCreateCycle(newMember._id, childId);
            if (cycle) {
                return res.status(400).json({ error: 'This would create a circular relationship' });
            }
            newMember.childrenIds.push(childId);
        }

        await newMember.save();

        // Update the child's parent reference
        if (childId && parentType) {
            const updateField = parentType === 'father' ? { fatherId: newMember._id } : { motherId: newMember._id };
            await Member.findByIdAndUpdate(childId, updateField);
        }

        // Update parent's childrenIds
        if (fatherId) {
            await Member.findByIdAndUpdate(fatherId, { $addToSet: { childrenIds: newMember._id } });
        }
        if (motherId) {
            await Member.findByIdAndUpdate(motherId, { $addToSet: { childrenIds: newMember._id } });
        }

        // Link spouse bidirectionally
        if (spouseId) {
            await Member.findByIdAndUpdate(spouseId, { spouseId: newMember._id });
        }

        const populated = await Member.findById(newMember._id).lean();
        res.status(201).json(populated);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT /api/members/:id — Update member info
router.put('/:id', async (req, res) => {
    try {
        const { name, gender, dateOfBirth } = req.body;
        const member = await Member.findByIdAndUpdate(
            req.params.id,
            { name, gender, dateOfBirth },
            { new: true, runValidators: true }
        ).lean();

        if (!member) return res.status(404).json({ error: 'Member not found' });
        res.json(member);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE /api/members/:id — Delete member and clean up references
router.delete('/:id', async (req, res) => {
    try {
        const member = await Member.findById(req.params.id);
        if (!member) return res.status(404).json({ error: 'Member not found' });

        // Unlink spouse
        if (member.spouseId) {
            await Member.findByIdAndUpdate(member.spouseId, { $set: { spouseId: null } });
        }

        // Remove from parent's childrenIds
        if (member.fatherId) {
            await Member.findByIdAndUpdate(member.fatherId, { $pull: { childrenIds: member._id } });
        }
        if (member.motherId) {
            await Member.findByIdAndUpdate(member.motherId, { $pull: { childrenIds: member._id } });
        }

        // Remove parent references from children
        if (member.gender === 'male') {
            await Member.updateMany({ fatherId: member._id }, { $set: { fatherId: null } });
        } else if (member.gender === 'female') {
            await Member.updateMany({ motherId: member._id }, { $set: { motherId: null } });
        }

        // Fallback cleanup on childrenIds list
        await Member.updateMany(
            { _id: { $in: member.childrenIds } },
            {
                $set: {
                    ...(member.gender === 'male' ? { fatherId: null } : {}),
                    ...(member.gender === 'female' ? { motherId: null } : {}),
                },
            }
        );

        await Member.findByIdAndDelete(req.params.id);
        res.json({ message: 'Member deleted successfully', id: req.params.id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
