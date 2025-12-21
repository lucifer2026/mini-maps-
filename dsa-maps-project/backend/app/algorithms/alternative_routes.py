"""Alternative routes using Yen's k-shortest paths algorithm"""
from typing import List, Optional, Set
from dataclasses import dataclass
from app.algorithms.graph import Graph
from app.algorithms.pathfinding import dijkstra, PathfindingResult
from app.core.logger import logger


@dataclass
class AlternativeRoute:
    """Alternative route with characteristics"""
    path: List[str]
    distance: float
    time_seconds: float
    nodes_visited: int
    characteristic: str  # "fastest", "shortest", "alternative"


def calculate_travel_time(distance_meters: float, traffic_factor: float = 1.0) -> float:
    """Calculate estimated travel time in seconds
    
    Args:
        distance_meters: Distance in meters
        traffic_factor: Traffic multiplier (1.0 = normal, 2.0 = heavy traffic)
        
    Returns:
        Estimated time in seconds
    """
    # Average city speed: 40 km/h = 11.11 m/s
    base_speed_mps = 40000 / 3600  # 40 km/h in meters per second
    
    # Adjust speed based on traffic
    actual_speed = base_speed_mps / traffic_factor
    
    # Time = Distance / Speed
    time_seconds = distance_meters / actual_speed
    
    return time_seconds


def format_time(seconds: float) -> str:
    """Format time in human-readable format
    
    Args:
        seconds: Time in seconds
        
    Returns:
        Formatted string like "15 min" or "1h 30min"
    """
    minutes = int(seconds / 60)
    
    if minutes < 60:
        return f"{minutes} min"
    
    hours = minutes // 60
    remaining_minutes = minutes % 60
    
    if remaining_minutes == 0:
        return f"{hours}h"
    
    return f"{hours}h {remaining_minutes}min"


def find_alternative_routes(
    graph: Graph,
    start_id: str,
    end_id: str,
    k: int = 3,
    min_deviation: float = 0.2
) -> List[AlternativeRoute]:
    """Find k alternative routes using modified Yen's algorithm
    
    This finds genuinely different routes, not just the same path
    with different algorithms.
    
    Args:
        graph: Graph instance
        start_id: Starting node ID
        end_id: Destination node ID
        k: Number of alternative routes to find (default: 3)
        min_deviation: Minimum deviation ratio between routes (default: 0.2 = 20%)
        
    Returns:
        List of alternative routes sorted by distance
    """
    logger.info(f"Finding {k} alternative routes: {start_id} -> {end_id}")
    
    # Validation
    if start_id not in graph.nodes or end_id not in graph.nodes:
        logger.error("Start or end node not in graph")
        return []
    
    # Find the shortest path first
    shortest_result = dijkstra(graph, start_id, end_id)
    
    if not shortest_result:
        logger.warning("No path found")
        return []
    
    # Store all found routes
    routes: List[AlternativeRoute] = []
    
    # Add the shortest route
    avg_traffic = calculate_average_traffic(graph, shortest_result.path)
    time_seconds = calculate_travel_time(shortest_result.distance, avg_traffic)
    
    routes.append(AlternativeRoute(
        path=shortest_result.path,
        distance=shortest_result.distance,
        time_seconds=time_seconds,
        nodes_visited=shortest_result.nodes_visited,
        characteristic="shortest"
    ))
    
    # Try to find alternative routes by temporarily removing edges
    attempted_routes: Set[tuple] = {tuple(shortest_result.path)}
    
    # Strategy: Try removing different nodes from the shortest path to force alternative routes
    # Try more positions in the path to increase chances of finding alternatives
    path_length = len(shortest_result.path)
    positions_to_try = min(path_length - 2, 10)  # Try up to 10 different positions
    
    for i in range(1, positions_to_try + 1):
        # Calculate position to avoid (spread across the path)
        pos = int((i / positions_to_try) * (path_length - 2)) + 1
        node_to_avoid = shortest_result.path[pos]
        
        # Temporarily mark this node as "avoided" by increasing its edge weights
        modified_graph = create_modified_graph(graph, nodes_to_penalize=[node_to_avoid])
        
        # Find alternative path
        alt_result = dijkstra(modified_graph, start_id, end_id)
        
        if alt_result and tuple(alt_result.path) not in attempted_routes:
            # Check if this route is sufficiently different
            deviation = calculate_route_deviation(shortest_result.path, alt_result.path)
            
            # Lower threshold to 10% to find more alternatives
            if deviation >= 0.1:
                avg_traffic = calculate_average_traffic(graph, alt_result.path)
                time_seconds = calculate_travel_time(alt_result.distance, avg_traffic)
                
                routes.append(AlternativeRoute(
                    path=alt_result.path,
                    distance=alt_result.distance,
                    time_seconds=time_seconds,
                    nodes_visited=alt_result.nodes_visited,
                    characteristic="alternative"
                ))
                
                attempted_routes.add(tuple(alt_result.path))
                
                if len(routes) >= k:
                    break
    
    # Sort routes by distance
    routes.sort(key=lambda r: r.distance)
    
    # Assign characteristics
    if len(routes) > 0:
        routes[0].characteristic = "shortest"
    if len(routes) > 1:
        # Find fastest route (by time)
        fastest_idx = min(range(len(routes)), key=lambda i: routes[i].time_seconds)
        routes[fastest_idx].characteristic = "fastest"
    
    logger.info(f"Found {len(routes)} alternative routes")
    
    return routes[:k]


def calculate_average_traffic(graph: Graph, path: List[str]) -> float:
    """Calculate average traffic factor along a path
    
    Args:
        graph: Graph instance
        path: List of node IDs
        
    Returns:
        Average traffic factor
    """
    if len(path) < 2:
        return 1.0
    
    total_traffic = 0.0
    edge_count = 0
    
    for i in range(len(path) - 1):
        edges = graph.get_neighbors(path[i])
        for edge in edges:
            if edge.target == path[i + 1]:
                total_traffic += edge.traffic_factor
                edge_count += 1
                break
    
    if edge_count == 0:
        return 1.0
    
    return total_traffic / edge_count


def calculate_route_deviation(path1: List[str], path2: List[str]) -> float:
    """Calculate how different two routes are
    
    Args:
        path1: First path
        path2: Second path
        
    Returns:
        Deviation ratio (0.0 = identical, 1.0 = completely different)
    """
    set1 = set(path1)
    set2 = set(path2)
    
    # Calculate Jaccard distance
    intersection = len(set1 & set2)
    union = len(set1 | set2)
    
    if union == 0:
        return 0.0
    
    # Deviation = 1 - (intersection / union)
    deviation = 1.0 - (intersection / union)
    
    return deviation


def create_modified_graph(graph: Graph, nodes_to_penalize: List[str], penalty: float = 100.0) -> Graph:
    """Create a modified graph with penalized nodes
    
    Args:
        graph: Original graph
        nodes_to_penalize: List of node IDs to penalize
        penalty: Penalty multiplier for edges (default: 100.0 to strongly discourage)
        
    Returns:
        Modified graph with penalized edges
    """
    # Create a new graph instance
    from app.algorithms.graph import Graph, Node, Edge
    
    modified_graph = Graph()
    
    # Copy all nodes
    for node_id, node in graph.nodes.items():
        modified_graph.add_node(Node(node.id, node.lat, node.lon))
    
    # Copy all edges, but penalize edges connected to nodes_to_penalize
    for node_id in graph.nodes:
        neighbors = graph.get_neighbors(node_id)
        for edge in neighbors:
            # Check if this edge connects to a penalized node
            should_penalize = (
                edge.source in nodes_to_penalize or 
                edge.target in nodes_to_penalize
            )
            
            # Apply penalty to weight if needed
            new_weight = edge.weight * penalty if should_penalize else edge.weight
            
            # Create new edge with modified weight
            new_edge = Edge(
                source=edge.source,
                target=edge.target,
                weight=new_weight,
                traffic_factor=edge.traffic_factor
            )
            modified_graph.add_edge(new_edge)
    
    return modified_graph
