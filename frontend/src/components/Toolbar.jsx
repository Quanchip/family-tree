import React from 'react';

export default function Toolbar({ zoom, onZoomIn, onZoomOut, onZoomReset, memberCount }) {
    return (
        <div className="toolbar">
            <div className="toolbar-left">
                <h1 className="toolbar-title">
                    <span className="toolbar-icon">🌳</span>
                    Family Tree
                </h1>
                <span className="toolbar-badge">{memberCount} members</span>
            </div>
            <div className="toolbar-right">
                <span className="toolbar-zoom-label">{Math.round(zoom * 100)}%</span>
                <button className="toolbar-btn" onClick={onZoomOut} title="Zoom Out">−</button>
                <button className="toolbar-btn" onClick={onZoomReset} title="Reset Zoom">⟲</button>
                <button className="toolbar-btn" onClick={onZoomIn} title="Zoom In">+</button>
            </div>
        </div>
    );
}
