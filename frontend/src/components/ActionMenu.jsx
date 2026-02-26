import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFamilyTree } from '../context/FamilyTreeContext';

export default function ActionMenu() {
    const { selectedMember, menuPosition, setModalMode, removeMember, clearSelection } =
        useFamilyTree();
    const [confirming, setConfirming] = useState(false);

    if (!selectedMember || !menuPosition) return null;

    const hasSpouse = Boolean(selectedMember.spouseId);

    const menuItems = [
        { label: 'Add Father', action: 'add-father', icon: '👨' },
        { label: 'Add Mother', action: 'add-mother', icon: '👩' },
        { label: 'Add Child', action: 'add-child', icon: '👶' },
        ...(!hasSpouse
            ? [
                { label: 'Add Husband', action: 'add-husband', icon: '💑', spouse: true },
                { label: 'Add Wife', action: 'add-wife', icon: '💑', spouse: true },
            ]
            : []),
        { label: 'Edit Info', action: 'edit', icon: '✏️' },
        { label: 'Delete', action: 'delete', icon: '🗑️', danger: true },
    ];

    const handleAction = (action) => {
        if (action === 'delete') {
            setConfirming(true);
            return;
        }
        setModalMode(action);
    };

    const handleConfirmDelete = async (e) => {
        e.stopPropagation();
        await removeMember(selectedMember._id);
        setConfirming(false);
    };

    const handleCancelDelete = (e) => {
        e.stopPropagation();
        setConfirming(false);
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, scale: 0.85, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.15 }}
                style={{
                    position: 'absolute',
                    left: menuPosition.x + 10,
                    top: menuPosition.y + 10,
                    zIndex: 1000,
                }}
                className="action-menu"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="action-menu-header">
                    <span className="action-menu-name">{selectedMember.name}</span>
                    {hasSpouse && <span className="action-menu-spouse-badge">❤️ Has spouse</span>}
                </div>

                {confirming ? (
                    <div className="action-menu-confirm">
                        <p>Delete <strong>{selectedMember.name}</strong>?</p>
                        <div className="action-menu-confirm-btns">
                            <button className="confirm-btn cancel" onClick={handleCancelDelete}>
                                Cancel
                            </button>
                            <button className="confirm-btn delete" onClick={handleConfirmDelete}>
                                Delete
                            </button>
                        </div>
                    </div>
                ) : (
                    menuItems.map((item) => (
                        <button
                            key={item.action}
                            className={`action-menu-item ${item.danger ? 'danger' : ''} ${item.spouse ? 'spouse' : ''}`}
                            onClick={(e) => {
                                e.stopPropagation();
                                handleAction(item.action);
                            }}
                        >
                            <span className="action-menu-icon">{item.icon}</span>
                            {item.label}
                        </button>
                    ))
                )}
            </motion.div>
        </AnimatePresence>
    );
}
