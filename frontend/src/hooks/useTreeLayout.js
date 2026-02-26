import { useMemo } from 'react';
import { hierarchy, tree } from 'd3-hierarchy';

const NODE_WIDTH = 200;
const NODE_HEIGHT = 200;
const SPOUSE_OFFSET = 90; // px each spouse is offset from couple center

// Normalize any value to string for safe ID comparison
const sid = (v) => (v ? String(v) : null);

/**
 * Build d3 hierarchy from flat member list.
 * Only includes nodes that have real descendants (children in tree).
 * Spouse nodes without their own tree-children are excluded (placed synthetically later).
 */
function buildHierarchy(members, syntheticIds) {
    if (!members || members.length === 0) return null;

    const memberMap = new Map();
    members.forEach((m) => memberMap.set(sid(m._id), { ...m, children: [] }));

    const childLinked = new Set();

    // Link children to parents (father takes priority to avoid duplicate links)
    members.forEach((m) => {
        const node = memberMap.get(sid(m._id));
        let hasParentInTree = false;

        if (m.fatherId && memberMap.has(sid(m.fatherId))) {
            const father = memberMap.get(sid(m.fatherId));
            const key = `${sid(m.fatherId)}-${sid(m._id)}`;
            if (!childLinked.has(key)) {
                father.children.push(node);
                childLinked.add(key);
            }
            hasParentInTree = true;
        }

        if (!hasParentInTree && m.motherId && memberMap.has(sid(m.motherId))) {
            const mother = memberMap.get(sid(m.motherId));
            const key = `${sid(m.motherId)}-${sid(m._id)}`;
            if (!childLinked.has(key)) {
                mother.children.push(node);
                childLinked.add(key);
            }
            hasParentInTree = true;
        }
    });

    // Build set of all nodes that have d3-children (i.e., they're real parents in tree)
    const d3ParentIds = new Set();
    childLinked.forEach((key) => {
        const parentId = key.split('-')[0];
        d3ParentIds.add(parentId);
    });

    // Identify roots (no parent in tree)
    const roots = [];
    members.forEach((m) => {
        const mId = sid(m._id);
        const hasFather = m.fatherId && memberMap.has(sid(m.fatherId));
        const hasMother = m.motherId && memberMap.has(sid(m.motherId));
        if (!hasFather && !hasMother) {
            // Exclude spouse-only roots: roots with no d3 children AND have a spouse in the tree
            const spouseInTree = m.spouseId && memberMap.has(sid(m.spouseId));
            const hasD3Children = d3ParentIds.has(mId);
            if (!hasD3Children && spouseInTree) {
                syntheticIds.add(mId); // Will be placed synthetically
            } else {
                roots.push(memberMap.get(mId));
            }
        }
    });

    if (roots.length === 0) return memberMap.get(sid(members[0]._id));
    if (roots.length === 1) return roots[0];

    return {
        _id: '__virtual_root__',
        name: 'Family',
        gender: 'other',
        children: roots,
        isVirtual: true,
    };
}

export default function useTreeLayout(members) {
    return useMemo(() => {
        const syntheticIds = new Set(); // IDs of spouse nodes excluded from d3
        const rootData = buildHierarchy(members, syntheticIds);
        if (!rootData) return { nodes: [], links: [], spouseLinks: [], width: 0, height: 0 };

        // Build member lookup map (string ID → member)
        const memberMap = new Map(members.map((m) => [sid(m._id), m]));

        // Identify spouse pairs (deduped, string IDs)
        const spousePairSet = new Set();
        const spousePairs = [];
        members.forEach((m) => {
            const mId = sid(m._id);
            const sId = sid(m.spouseId);
            if (sId && memberMap.has(sId)) {
                const key = [mId, sId].sort().join('|');
                if (!spousePairSet.has(key)) {
                    spousePairSet.add(key);
                    spousePairs.push({ memberId: mId, spouseId: sId });
                }
            }
        });

        // Build spouseOf lookup: memberId → spouseId
        const spouseOf = new Map();
        spousePairs.forEach(({ memberId, spouseId }) => {
            spouseOf.set(memberId, spouseId);
            spouseOf.set(spouseId, memberId);
        });

        // Set of IDs with a spouse that is IN the d3 tree (not synthetic)
        const hasCoupledSpouse = new Set();
        spousePairs.forEach(({ memberId, spouseId }) => {
            if (!syntheticIds.has(memberId)) hasCoupledSpouse.add(memberId);
            if (!syntheticIds.has(spouseId)) hasCoupledSpouse.add(spouseId);
        });

        const root = hierarchy(rootData, (d) =>
            d.children && d.children.length > 0 ? d.children : null
        );

        // Separation function: give extra space between nodes when the left node has a spouse
        // so there's room for the spouse to the right without overlapping the next sibling.
        const treeLayout = tree()
            .nodeSize([NODE_WIDTH, NODE_HEIGHT])
            .separation((a, b) => {
                const aHasSpouse = a.data._id && hasCoupledSpouse.has(sid(a.data._id));
                const bHasSpouse = b.data._id && hasCoupledSpouse.has(sid(b.data._id));
                if (a.parent === b.parent) {
                    // Extra space needed: left spouse expands rightward, right spouse expands leftward
                    if (aHasSpouse && bHasSpouse) return 2.5;
                    if (aHasSpouse || bHasSpouse) return 1.8;
                    return 1;
                }
                return aHasSpouse || bHasSpouse ? 2.5 : 2;
            });

        treeLayout(root);

        // Compute tree bounds
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        root.each((node) => {
            if (node.x < minX) minX = node.x;
            if (node.x > maxX) maxX = node.x;
            if (node.y < minY) minY = node.y;
            if (node.y > maxY) maxY = node.y;
        });

        const padding = 140;
        const width = maxX - minX + padding * 2 + spousePairs.length * SPOUSE_OFFSET;
        const height = maxY - minY + padding * 2;
        const offsetX = -minX + padding;
        const offsetY = -minY + padding;

        // Build position map (string ID → {x, y}) from d3 output
        const posMap = new Map();
        root.each((node) => {
            if (!node.data.isVirtual) {
                posMap.set(sid(node.data._id), {
                    x: node.x + offsetX,
                    y: node.y + offsetY,
                });
            }
        });

        // Resolve spouse positions for each pair
        spousePairs.forEach(({ memberId, spouseId }) => {
            const primaryPos = posMap.get(memberId);
            const spousePos = posMap.get(spouseId);    // may be null if synthetic

            if (!primaryPos) return; // primary not in d3 somehow

            // Both in d3 tree: shift both away from center
            if (spousePos) {
                primaryPos.x -= SPOUSE_OFFSET;
                spousePos.x = primaryPos.x + SPOUSE_OFFSET * 2;
                spousePos.y = primaryPos.y;
            } else {
                // Spouse is synthetic: place to the right of the primary
                primaryPos.x -= SPOUSE_OFFSET;
                posMap.set(spouseId, {
                    x: primaryPos.x + SPOUSE_OFFSET * 2,
                    y: primaryPos.y,
                    synthetic: true,
                });
            }
        });

        // Build node list from ALL members (d3 nodes + synthetic spouse nodes)
        const nodes = [];
        members.forEach((m) => {
            const pos = posMap.get(sid(m._id));
            if (pos) {
                nodes.push({ id: sid(m._id), x: pos.x, y: pos.y, data: m });
            }
        });

        // Build parent→child links.
        // Branch from couple midpoint when: d3-parent has a spouse AND child belongs to that couple.
        const links = [];
        root.each((node) => {
            if (node.data.isVirtual) return;
            if (!node.parent || node.parent.data.isVirtual) return;

            const d3ParentId = sid(node.parent.data._id);
            const childData = node.data;
            const childPos = posMap.get(sid(childData._id));
            const parentPos = posMap.get(d3ParentId);
            if (!childPos || !parentPos) return;

            const fatherIdStr = sid(childData.fatherId);
            const motherIdStr = sid(childData.motherId);
            const otherParentId = d3ParentId === fatherIdStr ? motherIdStr
                : d3ParentId === motherIdStr ? fatherIdStr
                    : null;

            const partnerOfD3Parent = spouseOf.get(d3ParentId);
            const useMidpoint =
                partnerOfD3Parent && (
                    !otherParentId ||                         // child only has one parent
                    otherParentId === partnerOfD3Parent       // both parents are the couple
                );

            let sourceX = parentPos.x;
            let sourceY = parentPos.y;

            if (useMidpoint) {
                const partnerPos = posMap.get(partnerOfD3Parent);
                if (partnerPos) {
                    sourceX = (parentPos.x + partnerPos.x) / 2;
                    sourceY = (parentPos.y + partnerPos.y) / 2;
                }
            }

            links.push({
                id: `${d3ParentId}-${sid(childData._id)}`,
                source: { x: sourceX, y: sourceY },
                target: { x: childPos.x, y: childPos.y },
            });
        });

        // Build spouse connector links (horizontal heart lines)
        const spouseLinks = spousePairs.map(({ memberId, spouseId }) => {
            const aPos = posMap.get(memberId);
            const bPos = posMap.get(spouseId);
            if (!aPos || !bPos) return null;

            const left = aPos.x < bPos.x ? aPos : bPos;
            const right = aPos.x < bPos.x ? bPos : aPos;

            return {
                id: `spouse-${memberId}-${spouseId}`,
                source: { x: left.x, y: left.y },
                target: { x: right.x, y: right.y },
                midpoint: { x: (left.x + right.x) / 2, y: (left.y + right.y) / 2 },
            };
        }).filter(Boolean);

        return { nodes, links, spouseLinks, width, height };
    }, [members]);
}
