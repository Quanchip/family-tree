import React from 'react';
import { motion } from 'framer-motion';

const RADIUS = 42;

const genderColors = {
    male: { fill: '#e3f2fd', stroke: '#2196f3', text: '#1565c0' },
    female: { fill: '#fce4ec', stroke: '#e91e63', text: '#ad1457' },
    other: { fill: '#e8f5e9', stroke: '#4caf50', text: '#2e7d32' },
};

export default function TreeNode({ node, onSelect }) {
    const colors = genderColors[node.data.gender] || genderColors.other;
    const hasPhoto = Boolean(node.data.photoUrl);

    // Unique clip path ID per node
    const clipId = `clip-${node.id}`;

    const handleClick = (e) => {
        e.stopPropagation();
        const svgRect = e.currentTarget.closest('svg').getBoundingClientRect();
        onSelect(node.data, {
            x: e.clientX - svgRect.left,
            y: e.clientY - svgRect.top,
        });
    };

    const displayName = node.data.name || 'Unknown';
    const nameParts = displayName.split(' ');
    const line1 = nameParts[0] || '';
    const line2 = nameParts.slice(1).join(' ') || '';

    return (
        <motion.g
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.05 }}
            style={{ cursor: 'pointer' }}
            onClick={handleClick}
        >
            <defs>
                <clipPath id={clipId}>
                    <circle cx={node.x} cy={node.y} r={RADIUS - 2} />
                </clipPath>
            </defs>

            {/* Glow ring */}
            <circle
                cx={node.x}
                cy={node.y}
                r={RADIUS + 8}
                fill="none"
                stroke={colors.stroke}
                strokeWidth="1"
                opacity="0.12"
            />

            {/* Outer accent ring */}
            <circle
                cx={node.x}
                cy={node.y}
                r={RADIUS + 3}
                fill="none"
                stroke={colors.stroke}
                strokeWidth="2"
                opacity="0.35"
            />

            {/* Main circle background */}
            <circle
                cx={node.x}
                cy={node.y}
                r={RADIUS}
                fill={colors.fill}
                stroke={colors.stroke}
                strokeWidth="2.5"
            />

            {hasPhoto ? (
                /* Photo clipped to circle */
                <image
                    href={node.data.photoUrl}
                    x={node.x - RADIUS}
                    y={node.y - RADIUS}
                    width={RADIUS * 2}
                    height={RADIUS * 2}
                    clipPath={`url(#${clipId})`}
                    preserveAspectRatio="xMidYMid slice"
                />
            ) : (
                /* Placeholder: gender symbol + name */
                <>
                    <text
                        x={node.x}
                        y={node.y - 10}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize="18"
                        fill={colors.text}
                        opacity="0.5"
                    >
                        {node.data.gender === 'male' ? '♂' : node.data.gender === 'female' ? '♀' : '◆'}
                    </text>
                    <text
                        x={node.x}
                        y={node.y + 8}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize="11"
                        fontWeight="600"
                        fill={colors.text}
                    >
                        {line1.length > 10 ? line1.substring(0, 9) + '…' : line1}
                    </text>
                    {line2 && (
                        <text
                            x={node.x}
                            y={node.y + 22}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fontSize="10"
                            fill={colors.text}
                            opacity="0.8"
                        >
                            {line2.length > 12 ? line2.substring(0, 11) + '…' : line2}
                        </text>
                    )}
                </>
            )}

            {/* Name label below the circle when photo is shown */}
            {hasPhoto && (
                <>
                    <text
                        x={node.x}
                        y={node.y + RADIUS + 14}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize="11"
                        fontWeight="600"
                        fill={colors.text}
                    >
                        {line1.length > 12 ? line1.substring(0, 11) + '…' : line1}
                    </text>
                    {line2 && (
                        <text
                            x={node.x}
                            y={node.y + RADIUS + 27}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fontSize="10"
                            fill={colors.text}
                            opacity="0.75"
                        >
                            {line2.length > 14 ? line2.substring(0, 13) + '…' : line2}
                        </text>
                    )}
                </>
            )}
        </motion.g>
    );
}
