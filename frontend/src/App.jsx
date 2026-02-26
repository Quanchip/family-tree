import React, { useEffect, useState } from 'react';
import { useFamilyTree } from './context/FamilyTreeContext';
import TreeView from './components/TreeView';
import MemberForm from './components/MemberForm';
import Toolbar from './components/Toolbar';
import './App.css';

export default function App() {
    const { members, fetchMembers, loading, error } = useFamilyTree();
    const [zoom, setZoom] = useState(1);

    useEffect(() => {
        fetchMembers();
    }, [fetchMembers]);

    const handleZoomIn = () => setZoom((z) => Math.min(z + 0.15, 3));
    const handleZoomOut = () => setZoom((z) => Math.max(z - 0.15, 0.2));
    const handleZoomReset = () => setZoom(1);

    return (
        <div className="app">
            <Toolbar
                zoom={zoom}
                onZoomIn={handleZoomIn}
                onZoomOut={handleZoomOut}
                onZoomReset={handleZoomReset}
                memberCount={members.length}
            />

            {error && (
                <div className="error-bar">
                    <span>⚠️ {error}</span>
                </div>
            )}

            {loading && members.length === 0 ? (
                <div className="loading">
                    <div className="loading-spinner" />
                    <p>Loading family tree…</p>
                </div>
            ) : (
                <TreeView zoom={zoom} setZoom={setZoom} />
            )}

            <MemberForm />
        </div>
    );
}
