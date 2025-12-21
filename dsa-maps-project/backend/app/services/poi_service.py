"""POI (Points of Interest) Service"""
from typing import List, Optional, Dict
from app.algorithms.spatial import POI, SpatialIndex, BoundingBox
from app.algorithms.graph import Graph
from app.data.poi_data import get_all_pois, get_pois_by_category
from app.core.logger import logger


class POIService:
    """Service for managing Points of Interest"""
    
    def __init__(self):
        self.spatial_index: Optional[SpatialIndex] = None
        self.pois: List[POI] = []
        logger.info("POI Service initialized")
    
    def initialize(self, boundary: BoundingBox):
        """Initialize spatial index with POI data
        
        Args:
            boundary: Bounding box for the spatial index
        """
        logger.info("Initializing POI spatial index...")
        self.spatial_index = SpatialIndex(boundary)
        
        # Load all POIs from seed data
        poi_data = get_all_pois()
        
        for poi_dict in poi_data:
            poi = POI(
                id=poi_dict['id'],
                name=poi_dict['name'],
                lat=poi_dict['lat'],
                lon=poi_dict['lon'],
                category=poi_dict['category'],
                rating=poi_dict.get('rating'),
                price=poi_dict.get('price')
            )
            
            self.pois.append(poi)
            self.spatial_index.add_poi(poi)
        
        logger.info(f"Loaded {len(self.pois)} POIs into spatial index")
    
    def get_nearby_pois(self, lat: float, lon: float, radius_meters: float = 1000, category: Optional[str] = None) -> List[Dict]:
        """Get POIs near a location
        
        Args:
            lat: Latitude
            lon: Longitude
            radius_meters: Search radius in meters
            category: Optional category filter
            
        Returns:
            List of POI dictionaries with distance
        """
        if not self.spatial_index:
            logger.warning("Spatial index not initialized")
            return []
        
        # Search in spatial index
        nearby_pois = self.spatial_index.search_area(lat, lon, radius_meters)
        
        # Filter by category if specified
        if category:
            nearby_pois = [poi for poi in nearby_pois if poi.category == category]
        
        # Calculate distances and convert to dict
        results = []
        for poi in nearby_pois:
            distance = Graph.haversine_distance(lat, lon, poi.lat, poi.lon)
            
            poi_dict = {
                'id': poi.id,
                'name': poi.name,
                'lat': poi.lat,
                'lon': poi.lon,
                'category': poi.category,
                'rating': poi.rating,
                'price': poi.price,
                'distance': distance
            }
            results.append(poi_dict)
        
        # Sort by distance
        results.sort(key=lambda x: x['distance'])
        
        return results
    
    def get_pois_along_route(self, path_coords: List[Dict], max_distance_meters: float = 500, category: Optional[str] = None) -> List[Dict]:
        """Get POIs along a route path
        
        Args:
            path_coords: List of coordinate dicts with 'lat' and 'lon'
            max_distance_meters: Maximum distance from path
            category: Optional category filter
            
        Returns:
            List of POI dictionaries
        """
        if not self.spatial_index:
            logger.warning("Spatial index not initialized")
            return []
        
        # Collect all POIs near any point on the path
        pois_near_route = set()
        
        for coord in path_coords:
            nearby = self.get_nearby_pois(
                coord['lat'], 
                coord['lon'], 
                max_distance_meters,
                category
            )
            
            for poi in nearby:
                # Use POI id as unique identifier
                pois_near_route.add(poi['id'])
        
        # Get full POI data for unique POIs
        results = []
        for poi in self.pois:
            if poi.id in pois_near_route:
                # Find minimum distance to route
                min_distance = float('inf')
                for coord in path_coords:
                    dist = Graph.haversine_distance(coord['lat'], coord['lon'], poi.lat, poi.lon)
                    min_distance = min(min_distance, dist)
                
                if category and poi.category != category:
                    continue
                
                poi_dict = {
                    'id': poi.id,
                    'name': poi.name,
                    'lat': poi.lat,
                    'lon': poi.lon,
                    'category': poi.category,
                    'rating': poi.rating,
                    'price': poi.price,
                    'distance': min_distance
                }
                results.append(poi_dict)
        
        # Sort by distance
        results.sort(key=lambda x: x['distance'])
        
        return results
    
    def get_all_pois(self, category: Optional[str] = None) -> List[Dict]:
        """Get all POIs, optionally filtered by category
        
        Args:
            category: Optional category filter
            
        Returns:
            List of POI dictionaries
        """
        pois = self.pois
        
        if category:
            pois = [poi for poi in pois if poi.category == category]
        
        results = []
        for poi in pois:
            poi_dict = {
                'id': poi.id,
                'name': poi.name,
                'lat': poi.lat,
                'lon': poi.lon,
                'category': poi.category,
                'rating': poi.rating,
                'price': poi.price
            }
            results.append(poi_dict)
        
        return results


# Global POI service instance
poi_service = POIService()
