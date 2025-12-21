"""API routes for the application"""
from flask import Blueprint, request, jsonify
from typing import Dict, Any
from app.services.map_service import map_service
from app.services.firebase_service import firebase_service
from app.services.poi_service import poi_service
from app.algorithms.pathfinding import dijkstra, a_star
from app.algorithms.alternative_routes import find_alternative_routes, format_time
from app.algorithms.spatial import POI, BoundingBox, SpatialIndex
from app.algorithms.sorting import sort_pois_by_rating, sort_pois_by_price, sort_pois_by_distance
from app.core.logger import logger
from app.core.landmarks import search_landmarks, get_landmark_by_id, get_all_landmarks

# Create blueprint
api = Blueprint('api', __name__, url_prefix='/api')

# Global spatial index (will be initialized with map)
spatial_index: SpatialIndex = None


@api.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'service': 'DSA Maps API'})


@api.route('/map/load', methods=['POST'])
def load_map():
    """Load map data from OSM
    
    Request body:
        {
            "location": "Manhattan, New York",  // optional
            "radius": 5000  // optional, in meters
        }
    """
    try:
        data = request.get_json() or {}
        location = data.get('location')
        radius = data.get('radius')
        
        graph = map_service.load_map(location, radius)
        
        # Initialize spatial index
        global spatial_index
        all_nodes = graph.get_all_nodes()
        
        if all_nodes:
            # Calculate bounding box
            lats = [n.lat for n in all_nodes]
            lons = [n.lon for n in all_nodes]
            
            boundary = BoundingBox(
                min(lats), max(lats),
                min(lons), max(lons)
            )
            spatial_index = SpatialIndex(boundary)
            
            # Initialize POI service with the same boundary
            poi_service.initialize(boundary)
        
        # Save metadata to Firebase
        metadata = {
            'location': location or 'default',
            'nodes': len(graph),
            'edges': len(graph.get_all_edges())
        }
        firebase_service.save_graph_metadata(metadata)
        
        return jsonify({
            'success': True,
            'nodes': len(graph),
            'edges': len(graph.get_all_edges()),
            'bounds': {
                'min_lat': min(lats),
                'max_lat': max(lats),
                'min_lon': min(lons),
                'max_lon': max(lons)
            }
        })
        
    except Exception as e:
        logger.error(f"Error loading map: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500


@api.route('/map/graph', methods=['GET'])
def get_graph_data():
    """Get graph data for visualization"""
    try:
        graph = map_service.get_graph()
        
        if not graph:
            return jsonify({'success': False, 'error': 'Map not loaded'}), 400
        
        # Convert to JSON-serializable format
        nodes = [
            {
                'id': node.id,
                'lat': node.lat,
                'lon': node.lon
            }
            for node in graph.get_all_nodes()
        ]
        
        edges = [
            {
                'source': edge.source,
                'target': edge.target,
                'weight': edge.weight,
                'traffic_factor': edge.traffic_factor
            }
            for edge in graph.get_all_edges()
        ]
        
        return jsonify({
            'success': True,
            'nodes': nodes,
            'edges': edges
        })
        
    except Exception as e:
        logger.error(f"Error getting graph: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500


@api.route('/route/calculate', methods=['POST'])
def calculate_route():
    """Calculate route between two points
    
    Request body:
        {
            "start": {"lat": 40.7589, "lon": -73.9851},
            "end": {"lat": 40.7614, "lon": -73.9776},
            "algorithm": "dijkstra" | "astar"
        }
    """
    try:
        data = request.get_json()
        
        start_coords = data.get('start')
        end_coords = data.get('end')
        algorithm = data.get('algorithm', 'dijkstra')
        
        if not start_coords or not end_coords:
            return jsonify({'success': False, 'error': 'Missing coordinates'}), 400
        
        graph = map_service.get_graph()
        if not graph:
            return jsonify({'success': False, 'error': 'Map not loaded'}), 400
        
        # Find nearest nodes to coordinates
        start_node = map_service.get_node_by_coordinates(
            start_coords['lat'], start_coords['lon']
        )
        end_node = map_service.get_node_by_coordinates(
            end_coords['lat'], end_coords['lon']
        )
        
        if not start_node or not end_node:
            return jsonify({'success': False, 'error': 'Could not find nodes'}), 400
        
        # Run algorithm
        if algorithm == 'astar':
            result = a_star(graph, start_node.id, end_node.id)
        else:
            result = dijkstra(graph, start_node.id, end_node.id)
        
        if not result:
            return jsonify({'success': False, 'error': 'No path found'}), 404
        
        # Convert path to coordinates
        path_coords = []
        for node_id in result.path:
            node = graph.get_node(node_id)
            if node:
                path_coords.append({'lat': node.lat, 'lon': node.lon})
        
        # Save to Firebase
        route_data = {
            'algorithm': algorithm,
            'distance': result.distance,
            'nodes_visited': result.nodes_visited,
            'path_length': len(result.path)
        }
        firebase_service.save_route_history(route_data)
        
        return jsonify({
            'success': True,
            'path': path_coords,
            'distance': result.distance,
            'nodes_visited': result.nodes_visited,
            'steps': result.steps
        })
        
    except Exception as e:
        logger.error(f"Error calculating route: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500


@api.route('/poi/search', methods=['POST'])
def search_pois():
    """Search for POIs near a location
    
    Request body:
        {
            "lat": 40.7589,
            "lon": -73.9851,
            "radius": 1000,  // meters
            "category": "restaurant"  // optional
        }
    """
    try:
        data = request.get_json()
        
        lat = data.get('lat')
        lon = data.get('lon')
        radius = data.get('radius', 1000)
        category = data.get('category')
        
        if lat is None or lon is None:
            return jsonify({'success': False, 'error': 'Missing coordinates'}), 400
        
        # Get POIs from Firebase
        pois_data = firebase_service.get_pois(category)
        
        # Filter by distance
        from app.algorithms.graph import Graph
        
        nearby_pois = []
        for poi_data in pois_data:
            dist = Graph.haversine_distance(
                lat, lon,
                poi_data['lat'], poi_data['lon']
            )
            
            if dist <= radius:
                poi_data['distance'] = dist
                nearby_pois.append(poi_data)
        
        return jsonify({
            'success': True,
            'pois': nearby_pois,
            'count': len(nearby_pois)
        })
        
    except Exception as e:
        logger.error(f"Error searching POIs: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500


@api.route('/poi/sort', methods=['POST'])
def sort_pois():
    """Sort POIs by criteria
    
    Request body:
        {
            "pois": [...],  // POI objects
            "sort_by": "rating" | "price" | "distance",
            "ascending": true | false
        }
    """
    try:
        data = request.get_json()
        
        pois_data = data.get('pois', [])
        sort_by = data.get('sort_by', 'rating')
        ascending = data.get('ascending', False)
        
        # Convert to POI objects
        pois = [
            POI(
                id=p.get('id', ''),
                name=p.get('name', ''),
                lat=p.get('lat', 0),
                lon=p.get('lon', 0),
                category=p.get('category', ''),
                rating=p.get('rating'),
                price=p.get('price')
            )
            for p in pois_data
        ]
        
        # Sort
        if sort_by == 'rating':
            sorted_pois = sort_pois_by_rating(pois, ascending)
        elif sort_by == 'price':
            sorted_pois = sort_pois_by_price(pois, ascending)
        elif sort_by == 'distance':
            distances = [p.get('distance', 0) for p in pois_data]
            sorted_pois = sort_pois_by_distance(pois, distances, ascending)
        else:
            return jsonify({'success': False, 'error': 'Invalid sort_by'}), 400
        
        # Convert back to dict
        result = [
            {
                'id': p.id,
                'name': p.name,
                'lat': p.lat,
                'lon': p.lon,
                'category': p.category,
                'rating': p.rating,
                'price': p.price
            }
            for p in sorted_pois
        ]
        
        return jsonify({
            'success': True,
            'pois': result
        })
        
    except Exception as e:
        logger.error(f"Error sorting POIs: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500


@api.route('/traffic/simulate', methods=['POST'])
def simulate_traffic():
    """Simulate traffic on the map
    
    Request body:
        {
            "percentage": 0.1,  // 0.0 to 1.0
            "factor": 2.0  // traffic multiplier
        }
    """
    try:
        data = request.get_json() or {}
        
        percentage = data.get('percentage', 0.1)
        factor = data.get('factor', 2.0)
        
        map_service.simulate_traffic(percentage, factor)
        
        return jsonify({
            'success': True,
            'message': f'Simulated traffic on {percentage*100}% of edges'
        })
        
    except Exception as e:
        logger.error(f"Error simulating traffic: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500


@api.route('/landmarks/search', methods=['GET'])
def search_landmarks_endpoint():
    """Search for landmarks
    
    Query params:
        query: Search query string (optional)
        limit: Maximum number of results (default: 10)
    """
    try:
        query = request.args.get('query', '')
        limit = int(request.args.get('limit', 10))
        
        landmarks = search_landmarks(query, limit)
        
        return jsonify({
            'success': True,
            'landmarks': landmarks,
            'count': len(landmarks)
        })
        
    except Exception as e:
        logger.error(f"Error searching landmarks: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500


@api.route('/landmarks/all', methods=['GET'])
def get_all_landmarks_endpoint():
    """Get all landmarks"""
    try:
        landmarks = get_all_landmarks()
        
        return jsonify({
            'success': True,
            'landmarks': landmarks,
            'count': len(landmarks)
        })
        
    except Exception as e:
        logger.error(f"Error getting landmarks: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500


@api.route('/route/calculate-multiple', methods=['POST'])
def calculate_multiple_routes():
    """Calculate 2-3 alternative routes using k-shortest paths
    
    Request body:
        {
            "start": {"lat": 17.3616, "lon": 78.4747},
            "end": {"lat": 17.4435, "lon": 78.3772},
            "waypoints": [{"lat": 17.4, "lon": 78.4}]  // optional
        }
    """
    try:
        data = request.get_json()
        
        start_coords = data.get('start')
        end_coords = data.get('end')
        waypoints = data.get('waypoints', [])
        
        if not start_coords or not end_coords:
            return jsonify({'success': False, 'error': 'Missing coordinates'}), 400
        
        graph = map_service.get_graph()
        if not graph:
            return jsonify({'success': False, 'error': 'Map not loaded'}), 400
        
        # Find nearest nodes to coordinates
        start_node = map_service.get_node_by_coordinates(
            start_coords['lat'], start_coords['lon']
        )
        end_node = map_service.get_node_by_coordinates(
            end_coords['lat'], end_coords['lon']
        )
        
        if not start_node or not end_node:
            return jsonify({'success': False, 'error': 'Could not find nodes'}), 400
        
        # Run both algorithms for performance comparison
        logger.info("Running algorithm performance comparison...")
        dijkstra_result = dijkstra(graph, start_node.id, end_node.id)
        astar_result = a_star(graph, start_node.id, end_node.id)
        
        # Determine which algorithm was faster
        algorithm_metrics = {
            'dijkstra': {
                'execution_time_ms': dijkstra_result.execution_time_ms if dijkstra_result else None,
                'nodes_visited': dijkstra_result.nodes_visited if dijkstra_result else None
            },
            'astar': {
                'execution_time_ms': astar_result.execution_time_ms if astar_result else None,
                'nodes_visited': astar_result.nodes_visited if astar_result else None
            }
        }
        
        if dijkstra_result and astar_result:
            if dijkstra_result.execution_time_ms < astar_result.execution_time_ms:
                algorithm_metrics['fastest'] = 'dijkstra'
                algorithm_metrics['slowest'] = 'astar'
                algorithm_metrics['speedup'] = astar_result.execution_time_ms / dijkstra_result.execution_time_ms
            else:
                algorithm_metrics['fastest'] = 'astar'
                algorithm_metrics['slowest'] = 'dijkstra'
                algorithm_metrics['speedup'] = dijkstra_result.execution_time_ms / astar_result.execution_time_ms
        
        # Find alternative routes (2-3 different paths)
        alternative_routes = find_alternative_routes(
            graph, 
            start_node.id, 
            end_node.id,
            k=3,  # Find up to 3 alternative routes
            min_deviation=0.15  # Routes must be at least 15% different
        )
        
        if not alternative_routes:
            return jsonify({'success': False, 'error': 'No path found'}), 404
        
        routes = []
        fastest_route = None
        min_time = float('inf')
        
        # Process each alternative route
        for idx, alt_route in enumerate(alternative_routes):
            # Convert path to coordinates
            path_coords = []
            for node_id in alt_route.path:
                node = graph.get_node(node_id)
                if node:
                    path_coords.append({'lat': node.lat, 'lon': node.lon})
            
            # Determine route name
            route_name = f"Route {idx + 1}"
            if alt_route.characteristic == "shortest":
                route_name = "Shortest Route"
            elif alt_route.characteristic == "fastest":
                route_name = "Fastest Route"
            
            route_data = {
                'id': f'route_{idx}',
                'name': route_name,
                'path': path_coords,
                'distance': alt_route.distance,
                'time_seconds': alt_route.time_seconds,
                'time_formatted': format_time(alt_route.time_seconds),
                'nodes_visited': alt_route.nodes_visited,
                'characteristic': alt_route.characteristic
            }
            
            routes.append(route_data)
            
            # Track fastest route
            if alt_route.time_seconds < min_time:
                min_time = alt_route.time_seconds
                fastest_route = route_data['id']
        
        # Save to Firebase
        route_history = {
            'routes': routes,
            'fastest': fastest_route,
            'start': start_coords,
            'end': end_coords,
            'algorithm_metrics': algorithm_metrics
        }
        firebase_service.save_route_history(route_history)
        
        return jsonify({
            'success': True,
            'routes': routes,
            'fastest_route': fastest_route,
            'count': len(routes),
            'algorithm_metrics': algorithm_metrics
        })
        
    except Exception as e:
        logger.error(f"Error calculating multiple routes: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500


@api.route('/poi/all', methods=['GET'])
def get_all_pois():
    """Get all POIs, optionally filtered by category
    
    Query params:
        category: Optional category filter (hospital, restaurant, gas_station, atm, park)
    """
    try:
        category = request.args.get('category')
        
        pois = poi_service.get_all_pois(category)
        
        return jsonify({
            'success': True,
            'pois': pois,
            'count': len(pois)
        })
        
    except Exception as e:
        logger.error(f"Error getting POIs: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500


@api.route('/poi/nearby-route', methods=['POST'])
def get_pois_near_route():
    """Get POIs along a route path
    
    Request body:
        {
            "path": [{"lat": 17.4, "lon": 78.4}, ...],
            "max_distance": 500,  // meters, optional
            "category": "hospital"  // optional
        }
    """
    try:
        data = request.get_json()
        
        path = data.get('path', [])
        max_distance = data.get('max_distance', 500)
        category = data.get('category')
        
        if not path:
            return jsonify({'success': False, 'error': 'Missing path'}), 400
        
        pois = poi_service.get_pois_along_route(path, max_distance, category)
        
        return jsonify({
            'success': True,
            'pois': pois,
            'count': len(pois)
        })
        
    except Exception as e:
        logger.error(f"Error getting POIs near route: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500
