"""Map service for loading and managing OSM data"""
import osmnx as ox
from typing import Optional
from app.algorithms.graph import Graph, Node, Edge
from app.core.config import Config
from app.core.logger import logger


class MapService:
    """Service for loading and managing map data from OpenStreetMap"""
    
    def __init__(self):
        self.graph: Optional[Graph] = None
        self.osm_graph = None  # NetworkX graph from OSMnx
    
    def load_map(self, location: Optional[str] = None, 
                 radius: Optional[int] = None) -> Graph:
        """Load map data from OpenStreetMap
        
        Args:
            location: Location name (e.g., "Manhattan, New York")
            radius: Radius in meters
            
        Returns:
            Graph instance
        """
        location = location or Config.OSM_LOCATION
        radius = radius or Config.OSM_RADIUS
        
        logger.info(f"Loading OSM data for {location} with radius {radius}m")
        
        try:
            # Download street network from OSM
            # network_type: 'drive', 'walk', 'bike', 'all'
            self.osm_graph = ox.graph_from_address(
                location,
                dist=radius,
                network_type=Config.OSM_NETWORK_TYPE
            )
            
            logger.info(f"Downloaded OSM graph: {len(self.osm_graph.nodes)} nodes, "
                       f"{len(self.osm_graph.edges)} edges")
            
            # Convert to our Graph structure
            self.graph = self._convert_to_custom_graph()
            
            logger.info(f"Converted to custom graph: {len(self.graph)} nodes")
            
            return self.graph
            
        except Exception as e:
            logger.error(f"Failed to load OSM data: {str(e)}")
            raise
    
    def _convert_to_custom_graph(self) -> Graph:
        """Convert NetworkX graph to custom Graph structure"""
        graph = Graph()
        
        # Add nodes
        for node_id, node_data in self.osm_graph.nodes(data=True):
            node = Node(
                id=str(node_id),
                lat=node_data['y'],
                lon=node_data['x'],
                name=node_data.get('street_count', None)
            )
            graph.add_node(node)
        
        # Add edges
        for u, v, edge_data in self.osm_graph.edges(data=True):
            # Calculate distance if not provided
            if 'length' in edge_data:
                distance = edge_data['length']
            else:
                node_u = graph.get_node(str(u))
                node_v = graph.get_node(str(v))
                distance = Graph.haversine_distance(
                    node_u.lat, node_u.lon,
                    node_v.lat, node_v.lon
                )
            
            edge = Edge(
                source=str(u),
                target=str(v),
                weight=distance,
                traffic_factor=1.0
            )
            graph.add_edge(edge)
        
        return graph
    
    def get_graph(self) -> Optional[Graph]:
        """Get the loaded graph"""
        return self.graph
    
    def get_node_by_coordinates(self, lat: float, lon: float) -> Optional[Node]:
        """Find nearest node to given coordinates
        
        Args:
            lat: Latitude
            lon: Longitude
            
        Returns:
            Nearest Node or None
        """
        if not self.osm_graph:
            return None
        
        try:
            # Find nearest node in OSM graph
            nearest_osm_id = ox.distance.nearest_nodes(self.osm_graph, lon, lat)
            return self.graph.get_node(str(nearest_osm_id))
        except Exception as e:
            logger.error(f"Error finding nearest node: {str(e)}")
            return None
    
    def simulate_traffic(self, edge_percentage: float = 0.1, 
                        traffic_factor: float = 2.0):
        """Simulate traffic by randomly increasing edge weights
        
        Args:
            edge_percentage: Percentage of edges to affect (0.0 to 1.0)
            traffic_factor: Multiplier for affected edges
        """
        import random
        
        if not self.graph:
            return
        
        all_edges = self.graph.get_all_edges()
        num_affected = int(len(all_edges) * edge_percentage)
        
        affected_edges = random.sample(all_edges, num_affected)
        
        for edge in affected_edges:
            edge.traffic_factor = traffic_factor
        
        logger.info(f"Simulated traffic on {num_affected} edges with factor {traffic_factor}")


# Global instance
map_service = MapService()
