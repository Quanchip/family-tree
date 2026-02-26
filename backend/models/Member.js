const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
        },
        gender: {
            type: String,
            enum: ['male', 'female', 'other'],
            default: 'other',
        },
        dateOfBirth: {
            type: String,
            default: '',
        },
        photoUrl: {
            type: String,
            default: '',
        },
        fatherId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Member',
            default: null,
        },
        motherId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Member',
            default: null,
        },
        spouseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Member',
            default: null,
        },
        childrenIds: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Member',
            },
        ],
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Member', memberSchema);
