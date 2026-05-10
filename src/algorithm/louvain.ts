import type { AdjacencyEntry } from "./dependency-graph.js";

export interface LouvainResult {
  communities: Map<string, string>;
  modularity: number;
}

/**
 * Louvain community detection.
 *
 * Implements the Blondel/Guillaume/Lambiotte/Lefebvre algorithm:
 * iteratively move nodes between communities to maximise modularity gain, then
 * aggregate communities into a new graph and repeat. Terminates when no move
 * improves modularity by more than `epsilon` or aggregation no longer changes
 * the graph.
 *
 * Returns a map of original-node-id -> final community id, plus the final
 * modularity score computed against the original graph.
 */
export function runLouvain(
  adjacency: ReadonlyMap<string, AdjacencyEntry>,
  options: { epsilon?: number; maxPasses?: number } = {}
): LouvainResult {
  const epsilon = options.epsilon ?? 1e-6;
  const maxPasses = options.maxPasses ?? 10;

  if (adjacency.size === 0) {
    return { communities: new Map(), modularity: 0 };
  }

  const originalToCurrent = new Map<string, string>();
  for (const n of adjacency.keys()) originalToCurrent.set(n, n);

  let currentAdj: ReadonlyMap<string, AdjacencyEntry> = adjacency;
  let totalWeight = sumWeights(currentAdj);
  let community = new Map<string, string>();
  for (const n of currentAdj.keys()) community.set(n, n);

  for (let pass = 0; pass < maxPasses; pass++) {
    const passResult = optimizeLocally(currentAdj, community, totalWeight, epsilon);
    if (!passResult.improved) break;

    for (const [origNode, currNode] of originalToCurrent) {
      const nextCommunity = passResult.community.get(currNode);
      if (nextCommunity) originalToCurrent.set(origNode, nextCommunity);
    }

    const aggregated = aggregate(currentAdj, passResult.community);
    if (aggregated.adjacency.size === currentAdj.size) break;

    currentAdj = aggregated.adjacency;
    totalWeight = sumWeights(currentAdj);
    community = new Map<string, string>();
    for (const n of currentAdj.keys()) community.set(n, n);
  }

  const modularity = computeModularity(adjacency, originalToCurrent);
  return { communities: originalToCurrent, modularity };
}

function sumWeights(adj: ReadonlyMap<string, AdjacencyEntry>): number {
  let sum = 0;
  for (const entry of adj.values()) {
    for (const w of entry.neighbors.values()) sum += w;
  }
  return sum / 2;
}

interface OptimizationResult {
  community: Map<string, string>;
  improved: boolean;
}

function optimizeLocally(
  adj: ReadonlyMap<string, AdjacencyEntry>,
  initial: ReadonlyMap<string, string>,
  totalWeight: number,
  epsilon: number
): OptimizationResult {
  const community = new Map(initial);
  let improved = false;
  let movedThisPass = true;

  const degrees = new Map<string, number>();
  for (const [node, entry] of adj) {
    let d = 0;
    for (const w of entry.neighbors.values()) d += w;
    degrees.set(node, d);
  }

  const communityWeights = new Map<string, number>();
  for (const [node, c] of community) {
    communityWeights.set(c, (communityWeights.get(c) ?? 0) + (degrees.get(node) ?? 0));
  }

  let safety = 0;
  while (movedThisPass && safety < 50) {
    movedThisPass = false;
    safety++;
    for (const node of adj.keys()) {
      const currentCom = community.get(node);
      if (!currentCom) continue;

      const neighborCommWeights = new Map<string, number>();
      const neighbors = adj.get(node)?.neighbors ?? new Map();
      for (const [neighbor, weight] of neighbors) {
        const ncom = community.get(neighbor);
        if (!ncom) continue;
        neighborCommWeights.set(ncom, (neighborCommWeights.get(ncom) ?? 0) + weight);
      }

      const kI = degrees.get(node) ?? 0;
      communityWeights.set(currentCom, (communityWeights.get(currentCom) ?? 0) - kI);

      let bestCom = currentCom;
      let bestGain = 0;
      const m2 = totalWeight * 2 || 1;

      for (const [com, wToCom] of neighborCommWeights) {
        if (com === currentCom) continue;
        const sigmaTot = communityWeights.get(com) ?? 0;
        const gain = wToCom / totalWeight - (sigmaTot * kI) / (m2 * totalWeight);
        if (gain > bestGain + epsilon) {
          bestGain = gain;
          bestCom = com;
        }
      }

      communityWeights.set(bestCom, (communityWeights.get(bestCom) ?? 0) + kI);

      if (bestCom !== currentCom) {
        community.set(node, bestCom);
        movedThisPass = true;
        improved = true;
      }
    }
  }

  return { community, improved };
}

interface AggregationResult {
  adjacency: Map<string, AdjacencyEntry>;
}

function aggregate(
  adj: ReadonlyMap<string, AdjacencyEntry>,
  community: ReadonlyMap<string, string>
): AggregationResult {
  const aggregatedAdj = new Map<string, AdjacencyEntry>();
  const communities = new Set(community.values());
  for (const c of communities) aggregatedAdj.set(c, { neighbors: new Map() });

  for (const [src, entry] of adj) {
    const srcCom = community.get(src);
    if (!srcCom) continue;
    for (const [tgt, weight] of entry.neighbors) {
      const tgtCom = community.get(tgt);
      if (!tgtCom) continue;
      const aggregatedEntry = aggregatedAdj.get(srcCom);
      if (!aggregatedEntry) continue;
      const existing = aggregatedEntry.neighbors.get(tgtCom) ?? 0;
      aggregatedEntry.neighbors.set(tgtCom, existing + weight);
    }
  }

  return { adjacency: aggregatedAdj };
}

export function computeModularity(
  adj: ReadonlyMap<string, AdjacencyEntry>,
  community: ReadonlyMap<string, string>
): number {
  const total = sumWeights(adj);
  if (total === 0) return 0;
  const m2 = total * 2;

  const degrees = new Map<string, number>();
  for (const [node, entry] of adj) {
    let d = 0;
    for (const w of entry.neighbors.values()) d += w;
    degrees.set(node, d);
  }

  let q = 0;
  for (const [src, entry] of adj) {
    const srcCom = community.get(src);
    if (!srcCom) continue;
    const ki = degrees.get(src) ?? 0;
    for (const [tgt, weight] of entry.neighbors) {
      const tgtCom = community.get(tgt);
      if (srcCom === tgtCom) {
        const kj = degrees.get(tgt) ?? 0;
        q += weight - (ki * kj) / m2;
      }
    }
  }

  return q / m2;
}
