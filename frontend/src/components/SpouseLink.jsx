import React from 'react';
import { motion } from 'framer-motion';

export default function SpouseLink({ link }) {
    const { source, target, midpoint } = link;

    return (
        <g>
            {/* Horizontal line */}
            <motion.line
                x1={source.x + 42}
                y1={source.y}
                x2={target.x - 42}
                y2={target.y}
                stroke="#c45aad"
                strokeWidth="2"
                strokeDasharray="5 3"
                initial={{ opacity: 0, pathLength: 0 }}
                animate={{ opacity: 1, pathLength: 1 }}
                transition={{ duration: 0.5, ease: 'easeInOut' }}
            />

            {/* Heart background circle */}
            <motion.circle
                cx={midpoint.x}
                cy={midpoint.y}
                r={12}
                fill="#ffffff"
                stroke="#c45aad"
                strokeWidth="1.5"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, type: 'spring', stiffness: 300, damping: 20 }}
            />

            {/* ❤️ Heart emoji */}
            <motion.text
                x={midpoint.x}
                y={midpoint.y + 1}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="12"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4, type: 'spring', stiffness: 300, damping: 20 }}
            >
                ❤️
            </motion.text>
        </g>
    );
}
