import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFamilyTree } from '../context/FamilyTreeContext';
import { uploadPhoto, removePhoto } from '../utils/api';

export default function MemberForm() {
    const { modalMode, selectedMember, addMember, editMember, clearSelection } =
        useFamilyTree();

    const [name, setName] = useState('');
    const [gender, setGender] = useState('other');
    const [dateOfBirth, setDateOfBirth] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [photoUploading, setPhotoUploading] = useState(false);
    const [currentPhotoUrl, setCurrentPhotoUrl] = useState('');
    const fileInputRef = useRef(null);

    useEffect(() => {
        if (modalMode === 'edit' && selectedMember) {
            setName(selectedMember.name || '');
            setGender(selectedMember.gender || 'other');
            setDateOfBirth(selectedMember.dateOfBirth || '');
            setCurrentPhotoUrl(selectedMember.photoUrl || '');
        } else {
            setName('');
            setGender(getDefaultGender());
            setDateOfBirth('');
            setCurrentPhotoUrl('');
        }
        setError('');
    }, [modalMode, selectedMember]);

    const handlePhotoChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file || !selectedMember) return;
        setPhotoUploading(true);
        setError('');
        try {
            const result = await uploadPhoto(selectedMember._id, file);
            setCurrentPhotoUrl(result.photoUrl);
            // Refresh members in context so the node updates immediately
            await editMember(selectedMember._id, {
                name: selectedMember.name,
                gender: selectedMember.gender,
                dateOfBirth: selectedMember.dateOfBirth,
            });
        } catch (err) {
            setError('Photo upload failed: ' + (err.response?.data?.error || err.message));
        } finally {
            setPhotoUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleRemovePhoto = async () => {
        if (!selectedMember) return;
        setPhotoUploading(true);
        try {
            await removePhoto(selectedMember._id);
            setCurrentPhotoUrl('');
            await editMember(selectedMember._id, {
                name: selectedMember.name,
                gender: selectedMember.gender,
                dateOfBirth: selectedMember.dateOfBirth,
            });
        } catch (err) {
            setError('Failed to remove photo');
        } finally {
            setPhotoUploading(false);
        }
    };

    function getDefaultGender() {
        if (modalMode === 'add-father' || modalMode === 'add-husband') return 'male';
        if (modalMode === 'add-mother' || modalMode === 'add-wife') return 'female';
        return 'other';
    }

    function getTitle() {
        switch (modalMode) {
            case 'add-father': return 'Add Father';
            case 'add-mother': return 'Add Mother';
            case 'add-child': return 'Add Child';
            case 'add-husband': return 'Add Husband';
            case 'add-wife': return 'Add Wife';
            case 'edit': return 'Edit Member';
            default: return 'Member';
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) {
            setError('Name is required');
            return;
        }

        setSubmitting(true);
        setError('');

        try {
            if (modalMode === 'edit') {
                await editMember(selectedMember._id, { name: name.trim(), gender, dateOfBirth });
            } else if (modalMode === 'add-father') {
                await addMember({
                    name: name.trim(), gender, dateOfBirth,
                    childId: selectedMember._id, parentType: 'father',
                });
            } else if (modalMode === 'add-mother') {
                await addMember({
                    name: name.trim(), gender, dateOfBirth,
                    childId: selectedMember._id, parentType: 'mother',
                });
            } else if (modalMode === 'add-child') {
                const parent = selectedMember;
                const spouseId = parent.spouseId || null;

                // If parent has a spouse, automatically link child to both parents
                const fatherId = parent.gender === 'male'
                    ? parent._id
                    : (spouseId || undefined);
                const motherId = parent.gender === 'female'
                    ? parent._id
                    : (spouseId || undefined);

                await addMember({
                    name: name.trim(), gender, dateOfBirth,
                    fatherId: fatherId || undefined,
                    motherId: motherId || undefined,
                });
            } else if (modalMode === 'add-husband' || modalMode === 'add-wife') {
                // New spouse — link bidirectionally
                await addMember({
                    name: name.trim(), gender, dateOfBirth,
                    spouseId: selectedMember._id,
                });
            }
        } catch (err) {
            setError(err.response?.data?.error || err.message || 'Something went wrong');
        } finally {
            setSubmitting(false);
        }
    };

    if (!modalMode) return null;

    const isSpouseMode = modalMode === 'add-husband' || modalMode === 'add-wife';

    return (
        <AnimatePresence>
            <motion.div
                className="modal-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={clearSelection}
            >
                <motion.div
                    className="modal-content"
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    onClick={(e) => e.stopPropagation()}
                >
                    <h2 className="modal-title">
                        {isSpouseMode && <span style={{ marginRight: 8 }}>❤️</span>}
                        {getTitle()}
                    </h2>
                    {isSpouseMode && (
                        <p className="modal-subtitle">
                            Adding spouse for <strong>{selectedMember?.name}</strong>
                        </p>
                    )}

                    <form onSubmit={handleSubmit}>
                        {/* Photo upload — only in edit mode */}
                        {modalMode === 'edit' && (
                            <div className="photo-upload-section">
                                <div className="photo-preview-wrap">
                                    {currentPhotoUrl ? (
                                        <img
                                            src={currentPhotoUrl}
                                            alt="Member"
                                            className="photo-preview"
                                        />
                                    ) : (
                                        <div className="photo-placeholder">
                                            {selectedMember?.gender === 'male' ? '♂' : selectedMember?.gender === 'female' ? '♀' : '◆'}
                                        </div>
                                    )}
                                </div>
                                <div className="photo-actions">
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        style={{ display: 'none' }}
                                        onChange={handlePhotoChange}
                                    />
                                    <button
                                        type="button"
                                        className="btn btn-photo"
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={photoUploading}
                                    >
                                        {photoUploading ? 'Uploading…' : currentPhotoUrl ? '🔄 Change Photo' : '📷 Upload Photo'}
                                    </button>
                                    {currentPhotoUrl && (
                                        <button
                                            type="button"
                                            className="btn btn-photo-remove"
                                            onClick={handleRemovePhoto}
                                            disabled={photoUploading}
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className="form-group">
                            <label htmlFor="name">Name</label>
                            <input
                                id="name"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter full name"
                                autoFocus
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="gender">Gender</label>
                            <div className="gender-select">
                                {['male', 'female', 'other'].map((g) => (
                                    <button
                                        key={g}
                                        type="button"
                                        className={`gender-option ${gender === g ? 'active' : ''} ${g}`}
                                        onClick={() => setGender(g)}
                                    >
                                        {g === 'male' ? '♂ Male' : g === 'female' ? '♀ Female' : '◆ Other'}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="dob">Date of Birth</label>
                            <input
                                id="dob"
                                type="date"
                                value={dateOfBirth}
                                onChange={(e) => setDateOfBirth(e.target.value)}
                            />
                        </div>

                        {error && <div className="form-error">{error}</div>}

                        <div className="form-actions">
                            <button type="button" className="btn btn-secondary" onClick={clearSelection}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary" disabled={submitting}>
                                {submitting ? 'Saving…' : modalMode === 'edit' ? 'Update' : 'Add Member'}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
