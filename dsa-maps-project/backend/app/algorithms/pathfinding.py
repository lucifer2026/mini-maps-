"""Pathfinding algorithms: Dijkstra and A*"""
from typing import Dict, List, Optional, Tuple, Callable
import heapq
import time
from dataclasses import dataclass, field
from app.algorithms.graph import Graph, Node
from app.core.logger import logger


@dataclass(order=True)
class PriorityNode:
    """Node with priority for heap queue"""
    priority: float
    node_id: str = field(compare=False)
    path: List[str] = field(default_factory=list, compare=False)


class PathfindingResult:
    """Result of pathfinding algorithm"""
    
    def __init__(self, path: List[str], distance: float, steps: List[Dict], time_seconds: float = 0.0, execution_time_ms: float = 0.0):
        self.path = path
        self.distance = distance
        self.steps = steps  # For visualization
        self.nodes_visited = len(steps)
        self.time_seconds = time_seconds
        self.execution_time_ms = execution_time_ms  # Algorithm execution time in milliseconds



def dijkstra(graph: Graph, start_id: str, end_id: str) -> Optional[PathfindingResult]:
    """Dijkstra's shortest path algorithm
    
    Time Complexity: O((V + E) log V) with binary heap
    Space Complexity: O(V)
    
    Args:
        graph: Graph instance
        start_id: Starting node ID
        end_id: Destination node ID
        
    Returns:
        PathfindingResult or None if no path exists
    """
    logger.info(f"Starting Dijkstra: {start_id} -> {end_id}")
    
    # Start timing
    start_time = time.perf_counter()
    
    # Validation
    if start_id not in graph.nodes or end_id not in graph.nodes:
        logger.error("Start or end node not in graph")
        return None
    
    # Initialize
    distances: Dict[str, float] = {node_id: float('inf') for node_id in graph.nodes}
    distances[start_id] = 0
    previous: Dict[str, Optional[str]] = {node_id: None for node_id in graph.nodes}
    
    # Priority queue: (distance, node_id)
    pq = [(0, start_id)]
    visited = set()
    steps = []  # For visualization
    
    while pq:
        current_dist, current_id = heapq.heappop(pq)
        
        # Skip if already visited
        if current_id in visited:
            continue
        
        visited.add(current_id)
        
        # Log step for visualization
        steps.append({
            'type': 'visit',
            'node_id': current_id,
            'distance': current_dist,
            'message': f"Visiting node {current_id} with distance {current_dist:.2f}m"
        })
        
        logger.debug(f"Visiting node {current_id}, distance: {current_dist:.2f}m")
        
        # Found destination
        if current_id == end_id:
            logger.info(f"Path found! Distance: {current_dist:.2f}m")
            break
        
        # Relax edges
        for edge in graph.get_neighbors(current_id):
            neighbor_id = edge.target
            
            if neighbor_id in visited:
                continue
            
            new_dist = current_dist + edge.effective_weight
            
            if new_dist < distances[neighbor_id]:
                distances[neighbor_id] = new_dist
                previous[neighbor_id] = current_id
                heapq.heappush(pq, (new_dist, neighbor_id))
                
                steps.append({
                    'type': 'relax',
                    'from': current_id,
                    'to': neighbor_id,
                    'distance': new_dist,
                    'message': f"Relaxing edge {current_id} -> {neighbor_id}, new distance: {new_dist:.2f}m"
                })
    
    # Reconstruct path
    if distances[end_id] == float('inf'):
        logger.warning("No path found")
        return None
    
    path = []
    current = end_id
    while current is not None:
        path.append(current)
        current = previous[current]
    path.reverse()
    
    # Calculate execution time
    end_time = time.perf_counter()
    execution_time_ms = (end_time - start_time) * 1000
    
    logger.info(f"Dijkstra completed in {execution_time_ms:.2f}ms")
    
    return PathfindingResult(path, distances[end_id], steps, execution_time_ms=execution_time_ms)


def heuristic(graph: Graph, node_id: str, goal_id: str) -> float:
    """Heuristic function for A* (straight-line distance)"""
    node = graph.get_node(node_id)
    goal = graph.get_node(goal_id)
    
    if not node or not goal:
        return 0
    
    return Graph.haversine_distance(node.lat, node.lon, goal.lat, goal.lon)


def a_star(graph: Graph, start_id: str, end_id: str) -> Optional[PathfindingResult]:
    """A* pathfinding algorithm
    
    Time Complexity: O((V + E) log V) - similar to Dijkstra but often faster in practice
    Space Complexity: O(V)
    
    Args:
        graph: Graph instance
        start_id: Starting node ID
        end_id: Destination node ID
        
    Returns:
        PathfindingResult or None if no path exists
    """
    logger.info(f"Starting A*: {start_id} -> {end_id}")
    
    # Start timing
    start_time = time.perf_counter()
    
    # Validation
    if start_id not in graph.nodes or end_id not in graph.nodes:
        logger.error("Start or end node not in graph")
        return None
    
    # Initialize
    g_score: Dict[str, float] = {node_id: float('inf') for node_id in graph.nodes}
    g_score[start_id] = 0
    
    f_score: Dict[str, float] = {node_id: float('inf') for node_id in graph.nodes}
    f_score[start_id] = heuristic(graph, start_id, end_id)
    
    previous: Dict[str, Optional[str]] = {node_id: None for node_id in graph.nodes}
    
    # Priority queue: (f_score, node_id)
    pq = [(f_score[start_id], start_id)]
    visited = set()
    steps = []
    
    while pq:
        current_f, current_id = heapq.heappop(pq)
        
        if current_id in visited:
            continue
        
        visited.add(current_id)
        
        steps.append({
            'type': 'visit',
            'node_id': current_id,
            'g_score': g_score[current_id],
            'f_score': current_f,
            'message': f"Visiting node {current_id}, g={g_score[current_id]:.2f}m, f={current_f:.2f}m"
        })
        
        logger.debug(f"Visiting node {current_id}, f_score: {current_f:.2f}m")
        
        # Found destination
        if current_id == end_id:
            logger.info(f"Path found! Distance: {g_score[current_id]:.2f}m")
            break
        
        # Explore neighbors
        for edge in graph.get_neighbors(current_id):
            neighbor_id = edge.target
            
            if neighbor_id in visited:
                continue
            
            tentative_g = g_score[current_id] + edge.effective_weight
            
            if tentative_g < g_score[neighbor_id]:
                previous[neighbor_id] = current_id
                g_score[neighbor_id] = tentative_g
                f_score[neighbor_id] = tentative_g + heuristic(graph, neighbor_id, end_id)
                heapq.heappush(pq, (f_score[neighbor_id], neighbor_id))
                
                steps.append({
                    'type': 'relax',
                    'from': current_id,
                    'to': neighbor_id,
                    'g_score': tentative_g,
                    'f_score': f_score[neighbor_id],
                    'message': f"Relaxing edge {current_id} -> {neighbor_id}, g={tentative_g:.2f}m"
                })
    
    # Reconstruct path
    if g_score[end_id] == float('inf'):
        logger.warning("No path found")
        return None
    
    path = []
    current = end_id
    while current is not None:
        path.append(current)
        current = previous[current]
    path.reverse()
    
    # Calculate execution time
    end_time = time.perf_counter()
    execution_time_ms = (end_time - start_time) * 1000
    
    logger.info(f"A* completed in {execution_time_ms:.2f}ms")
    
    return PathfindingResult(path, g_score[end_id], steps, execution_time_ms=execution_time_ms)
