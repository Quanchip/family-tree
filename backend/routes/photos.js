const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const Member = require('../models/Member');
const upload = require('../config/upload');

// POST /api/members/:id/photo — Upload or replace member photo
router.post('/:id/photo', upload.single('photo'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        const member = await Member.findById(req.params.id);
        if (!member) {
            fs.unlinkSync(req.file.path); // Clean up uploaded file
            return res.status(404).json({ error: 'Member not found' });
        }

        // Delete old photo file if it exists
        if (member.photoUrl) {
            const oldFilename = path.basename(member.photoUrl);
            const oldPath = path.join(__dirname, '../uploads', oldFilename);
            if (fs.existsSync(oldPath)) {
                fs.unlinkSync(oldPath);
            }
        }

        const photoUrl = `/uploads/${req.file.filename}`;
        member.photoUrl = photoUrl;
        await member.save();

        res.json({ photoUrl, member: member.toObject() });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE /api/members/:id/photo — Remove member photo
router.delete('/:id/photo', async (req, res) => {
    try {
        const member = await Member.findById(req.params.id);
        if (!member) return res.status(404).json({ error: 'Member not found' });

        if (member.photoUrl) {
            const filename = path.basename(member.photoUrl);
            const filePath = path.join(__dirname, '../uploads', filename);
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
            member.photoUrl = '';
            await member.save();
        }

        res.json({ message: 'Photo removed', member: member.toObject() });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
