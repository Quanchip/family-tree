import React from 'react';
import { motion } from 'framer-motion';

const NODE_RADIUS = 44; // matches RADIUS in TreeNode

export default function TreeLink({ link }) {
    const { source, target } = link;

    // Midpoint Y — halfway between the bottom of the source node and top of target node
    const midY = (source.y + NODE_RADIUS + target.y - NODE_RADIUS) / 2;

    // Orthogonal elbow path:
    //   ↓ straight down from source to mid-height
    //   → horizontal to target x
    //   ↓ straight down to target
    const pathD = [
        `M ${source.x} ${source.y + NODE_RADIUS}`,
        `L ${source.x} ${midY}`,
        `L ${target.x} ${midY}`,
        `L ${target.x} ${target.y - NODE_RADIUS}`,
    ].join(' ');

    return (
        <motion.path
            d={pathD}
            fill="none"
            stroke="#a0aec0"
            strokeWidth="2"
            strokeLinejoin="miter"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeInOut' }}
        />
    );
}
