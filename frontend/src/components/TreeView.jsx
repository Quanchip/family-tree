import React, { useRef, useState, useCallback, useEffect } from 'react';
import { useFamilyTree } from '../context/FamilyTreeContext';
import useTreeLayout from '../hooks/useTreeLayout';
import TreeNode from './TreeNode';
import TreeLink from './TreeLink';
import SpouseLink from './SpouseLink';
import ActionMenu from './ActionMenu';

export default function TreeView({ zoom, setZoom }) {
    const { members, selectMember, clearSelection } = useFamilyTree();
    const { nodes, links, spouseLinks, width, height } = useTreeLayout(members);
    const svgRef = useRef(null);

    // Pan state
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState(false);
    const [panStart, setPanStart] = useState({ x: 0, y: 0 });

    const handleMouseDown = useCallback(
        (e) => {
            if (e.target.tagName === 'svg' || e.target.classList.contains('tree-bg')) {
                clearSelection();
                setIsPanning(true);
                setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
            }
        },
        [pan, clearSelection]
    );

    const handleMouseMove = useCallback(
        (e) => {
            if (!isPanning) return;
            setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
        },
        [isPanning, panStart]
    );

    const handleMouseUp = useCallback(() => {
        setIsPanning(false);
    }, []);

    const handleWheel = useCallback(
        (e) => {
            e.preventDefault();
            const delta = e.deltaY > 0 ? -0.05 : 0.05;
            setZoom((prev) => Math.min(Math.max(0.2, prev + delta), 3));
        },
        [setZoom]
    );

    useEffect(() => {
        const svg = svgRef.current;
        if (!svg) return;
        svg.addEventListener('wheel', handleWheel, { passive: false });
        return () => svg.removeEventListener('wheel', handleWheel);
    }, [handleWheel]);

    const handleNodeSelect = useCallback(
        (member, position) => {
            selectMember(member, position);
        },
        [selectMember]
    );

    if (nodes.length === 0) {
        return (
            <div className="tree-empty">
                <div className="tree-empty-icon">🌱</div>
                <h2>No family members yet</h2>
                <p>Seed the database or add your first member via the API</p>
            </div>
        );
    }

    const svgWidth = Math.max(width + 200, 800);
    const svgHeight = Math.max(height + 200, 600);

    return (
        <div className="tree-container">
            <svg
                ref={svgRef}
                className="tree-svg"
                width="100%"
                height="100%"
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                style={{ cursor: isPanning ? 'grabbing' : 'grab' }}
            >
                <defs>
                    <radialGradient id="bgGradient" cx="50%" cy="50%" r="60%">
                        <stop offset="0%" stopColor="#ffffff" />
                        <stop offset="100%" stopColor="#f8f9fa" />
                    </radialGradient>
                    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e2e8f0" strokeWidth="0.5" />
                    </pattern>
                </defs>

                <rect width={svgWidth} height={svgHeight} fill="url(#bgGradient)" className="tree-bg" />
                <rect width={svgWidth} height={svgHeight} fill="url(#grid)" className="tree-bg" />

                <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
                    {/* Parent-child links */}
                    {links.map((link) => (
                        <TreeLink key={link.id} link={link} />
                    ))}

                    {/* Spouse connector lines with hearts (behind nodes) */}
                    {spouseLinks.map((link) => (
                        <SpouseLink key={link.id} link={link} />
                    ))}

                    {/* Nodes on top */}
                    {nodes.map((node) => (
                        <TreeNode key={node.id} node={node} onSelect={handleNodeSelect} />
                    ))}
                </g>
            </svg>

            <ActionMenu />
        </div>
    );
}
