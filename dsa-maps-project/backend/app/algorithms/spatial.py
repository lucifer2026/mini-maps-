"""Spatial data structures for efficient POI searching"""
from typing import List, Optional, Tuple
from dataclasses import dataclass
from app.algorithms.graph import Node
from app.core.logger import logger


@dataclass
class BoundingBox:
    """Represents a rectangular region"""
    min_lat: float
    max_lat: float
    min_lon: float
    max_lon: float
    
    def contains(self, lat: float, lon: float) -> bool:
        """Check if point is within bounds"""
        return (self.min_lat <= lat <= self.max_lat and 
                self.min_lon <= lon <= self.max_lon)
    
    def intersects(self, other: 'BoundingBox') -> bool:
        """Check if this box intersects another"""
        return not (other.max_lat < self.min_lat or 
                   other.min_lat > self.max_lat or
                   other.max_lon < self.min_lon or 
                   other.min_lon > self.max_lon)


@dataclass
class POI:
    """Point of Interest"""
    id: str
    name: str
    lat: float
    lon: float
    category: str
    rating: Optional[float] = None
    price: Optional[float] = None


class QuadTreeNode:
    """Node in a QuadTree for spatial indexing
    
    QuadTree divides 2D space into quadrants for efficient spatial queries.
    Time Complexity:
    - Insert: O(log n) average
    - Search: O(log n) average
    - Range Query: O(log n + k) where k is results
    """
    
    def __init__(self, boundary: BoundingBox, capacity: int = 4):
        self.boundary = boundary
        self.capacity = capacity
        self.points: List[POI] = []
        self.divided = False
        
        # Children (NW, NE, SW, SE)
        self.northwest: Optional[QuadTreeNode] = None
        self.northeast: Optional[QuadTreeNode] = None
        self.southwest: Optional[QuadTreeNode] = None
        self.southeast: Optional[QuadTreeNode] = None
    
    def subdivide(self):
        """Divide this node into 4 quadrants"""
        mid_lat = (self.boundary.min_lat + self.boundary.max_lat) / 2
        mid_lon = (self.boundary.min_lon + self.boundary.max_lon) / 2
        
        # Northwest
        nw_box = BoundingBox(mid_lat, self.boundary.max_lat, 
                            self.boundary.min_lon, mid_lon)
        self.northwest = QuadTreeNode(nw_box, self.capacity)
        
        # Northeast
        ne_box = BoundingBox(mid_lat, self.boundary.max_lat, 
                            mid_lon, self.boundary.max_lon)
        self.northeast = QuadTreeNode(ne_box, self.capacity)
        
        # Southwest
        sw_box = BoundingBox(self.boundary.min_lat, mid_lat, 
                            self.boundary.min_lon, mid_lon)
        self.southwest = QuadTreeNode(sw_box, self.capacity)
        
        # Southeast
        se_box = BoundingBox(self.boundary.min_lat, mid_lat, 
                            mid_lon, self.boundary.max_lon)
        self.southeast = QuadTreeNode(se_box, self.capacity)
        
        self.divided = True
    
    def insert(self, poi: POI) -> bool:
        """Insert a POI into the QuadTree"""
        # Check if point is in boundary
        if not self.boundary.contains(poi.lat, poi.lon):
            return False
        
        # If capacity not reached, add here
        if len(self.points) < self.capacity:
            self.points.append(poi)
            return True
        
        # Otherwise, subdivide and insert into children
        if not self.divided:
            self.subdivide()
        
        if self.northwest.insert(poi):
            return True
        if self.northeast.insert(poi):
            return True
        if self.southwest.insert(poi):
            return True
        if self.southeast.insert(poi):
            return True
        
        return False
    
    def query_range(self, range_box: BoundingBox) -> List[POI]:
        """Find all POIs within a bounding box"""
        found = []
        
        # If range doesn't intersect, return empty
        if not self.boundary.intersects(range_box):
            return found
        
        # Check points in this node
        for poi in self.points:
            if range_box.contains(poi.lat, poi.lon):
                found.append(poi)
        
        # If divided, check children
        if self.divided:
            found.extend(self.northwest.query_range(range_box))
            found.extend(self.northeast.query_range(range_box))
            found.extend(self.southwest.query_range(range_box))
            found.extend(self.southeast.query_range(range_box))
        
        return found
    
    def query_nearest(self, lat: float, lon: float, k: int = 5) -> List[Tuple[POI, float]]:
        """Find k nearest POIs to a point
        
        Returns list of (POI, distance) tuples
        """
        from app.algorithms.graph import Graph
        
        # Simple implementation: get all points and sort by distance
        # For production, use a more efficient algorithm
        all_points = self._get_all_points()
        
        # Calculate distances
        distances = []
        for poi in all_points:
            dist = Graph.haversine_distance(lat, lon, poi.lat, poi.lon)
            distances.append((poi, dist))
        
        # Sort and return top k
        distances.sort(key=lambda x: x[1])
        return distances[:k]
    
    def _get_all_points(self) -> List[POI]:
        """Get all POIs in this subtree"""
        points = list(self.points)
        
        if self.divided:
            points.extend(self.northwest._get_all_points())
            points.extend(self.northeast._get_all_points())
            points.extend(self.southwest._get_all_points())
            points.extend(self.southeast._get_all_points())
        
        return points


class SpatialIndex:
    """Wrapper for spatial indexing operations"""
    
    def __init__(self, boundary: BoundingBox):
        self.quadtree = QuadTreeNode(boundary)
        logger.info(f"Initialized QuadTree with boundary: {boundary}")
    
    def add_poi(self, poi: POI) -> bool:
        """Add a POI to the index"""
        return self.quadtree.insert(poi)
    
    def search_area(self, center_lat: float, center_lon: float, 
                   radius_meters: float) -> List[POI]:
        """Search for POIs within a radius
        
        Args:
            center_lat: Center latitude
            center_lon: Center longitude
            radius_meters: Search radius in meters
            
        Returns:
            List of POIs within radius
        """
        # Convert radius to approximate lat/lon degrees
        # 1 degree latitude ≈ 111km
        lat_delta = radius_meters / 111000
        lon_delta = radius_meters / (111000 * abs(center_lat))
        
        search_box = BoundingBox(
            center_lat - lat_delta,
            center_lat + lat_delta,
            center_lon - lon_delta,
            center_lon + lon_delta
        )
        
        return self.quadtree.query_range(search_box)
    
    def find_nearest(self, lat: float, lon: float, k: int = 5) -> List[Tuple[POI, float]]:
        """Find k nearest POIs"""
        return self.quadtree.query_nearest(lat, lon, k)
