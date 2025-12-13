"""Graph data structure implementation using Adjacency List"""
from typing import Dict, List, Tuple, Optional, Set
from dataclasses import dataclass
import math


@dataclass
class Node:
    """Represents a map node (intersection/location)"""
    id: str
    lat: float
    lon: float
    name: Optional[str] = None
    
    def __hash__(self):
        return hash(self.id)
    
    def __eq__(self, other):
        return isinstance(other, Node) and self.id == other.id


@dataclass
class Edge:
    """Represents a road/connection between nodes"""
    source: str
    target: str
    weight: float  # Distance or time
    traffic_factor: float = 1.0  # Multiplier for traffic (1.0 = normal, 2.0 = heavy)
    
    @property
    def effective_weight(self) -> float:
        """Calculate weight considering traffic"""
        return self.weight * self.traffic_factor


class Graph:
    """Graph implementation using Adjacency List
    
    This is the core data structure for representing the map.
    Time Complexity:
    - Add Node: O(1)
    - Add Edge: O(1)
    - Get Neighbors: O(1)
    - Space: O(V + E) where V=vertices, E=edges
    """
    
    def __init__(self):
        self.nodes: Dict[str, Node] = {}
        self.adjacency_list: Dict[str, List[Edge]] = {}
    
    def add_node(self, node: Node) -> None:
        """Add a node to the graph
        
        Args:
            node: Node object to add
        """
        if node.id not in self.nodes:
            self.nodes[node.id] = node
            self.adjacency_list[node.id] = []
    
    def add_edge(self, edge: Edge) -> None:
        """Add an edge to the graph
        
        Args:
            edge: Edge object to add
        """
        if edge.source in self.adjacency_list:
            self.adjacency_list[edge.source].append(edge)
    
    def get_neighbors(self, node_id: str) -> List[Edge]:
        """Get all edges from a node
        
        Args:
            node_id: ID of the node
            
        Returns:
            List of edges from this node
        """
        return self.adjacency_list.get(node_id, [])
    
    def get_node(self, node_id: str) -> Optional[Node]:
        """Get a node by ID
        
        Args:
            node_id: ID of the node
            
        Returns:
            Node object or None
        """
        return self.nodes.get(node_id)
    
    def update_traffic(self, source: str, target: str, traffic_factor: float) -> bool:
        """Update traffic factor for an edge
        
        Args:
            source: Source node ID
            target: Target node ID
            traffic_factor: New traffic multiplier
            
        Returns:
            True if edge was found and updated
        """
        edges = self.get_neighbors(source)
        for edge in edges:
            if edge.target == target:
                edge.traffic_factor = traffic_factor
                return True
        return False
    
    def get_all_nodes(self) -> List[Node]:
        """Get all nodes in the graph"""
        return list(self.nodes.values())
    
    def get_all_edges(self) -> List[Edge]:
        """Get all edges in the graph"""
        all_edges = []
        for edges in self.adjacency_list.values():
            all_edges.extend(edges)
        return all_edges
    
    @staticmethod
    def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """Calculate distance between two coordinates using Haversine formula
        
        Args:
            lat1, lon1: First coordinate
            lat2, lon2: Second coordinate
            
        Returns:
            Distance in meters
        """
        R = 6371000  # Earth radius in meters
        
        phi1 = math.radians(lat1)
        phi2 = math.radians(lat2)
        delta_phi = math.radians(lat2 - lat1)
        delta_lambda = math.radians(lon2 - lon1)
        
        a = math.sin(delta_phi / 2) ** 2 + \
            math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2) ** 2
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        
        return R * c
    
    def __len__(self) -> int:
        """Return number of nodes"""
        return len(self.nodes)
    
    def __repr__(self) -> str:
        return f"Graph(nodes={len(self.nodes)}, edges={len(self.get_all_edges())})"
