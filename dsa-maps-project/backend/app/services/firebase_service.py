"""Firebase service for database operations"""
import firebase_admin
from firebase_admin import credentials, db, firestore
from typing import Optional, Dict, Any, List
from app.core.config import Config
from app.core.logger import logger


class FirebaseService:
    """Service for Firebase operations"""
    
    def __init__(self):
        self.initialized = False
        self.firestore_client = None
        self.realtime_db = None
    
    def initialize(self):
        """Initialize Firebase Admin SDK"""
        if self.initialized:
            logger.warning("Firebase already initialized")
            return
        
        try:
            # Initialize with service account
            cred = credentials.Certificate(Config.FIREBASE_CREDENTIALS_PATH)
            firebase_admin.initialize_app(cred, {
                'databaseURL': Config.FIREBASE_DATABASE_URL
            })
            
            # Get Firestore client
            self.firestore_client = firestore.client()
            
            # Get Realtime Database reference
            self.realtime_db = db.reference()
            
            self.initialized = True
            logger.info("Firebase initialized successfully")
            
        except Exception as e:
            logger.error(f"Failed to initialize Firebase: {str(e)}")
            raise
    
    def save_graph_metadata(self, metadata: Dict[str, Any]) -> bool:
        """Save graph metadata to Firestore
        
        Args:
            metadata: Dictionary containing graph info
            
        Returns:
            True if successful
        """
        try:
            doc_ref = self.firestore_client.collection('graphs').document('current')
            doc_ref.set(metadata)
            logger.info("Saved graph metadata to Firestore")
            return True
        except Exception as e:
            logger.error(f"Failed to save graph metadata: {str(e)}")
            return False
    
    def get_graph_metadata(self) -> Optional[Dict[str, Any]]:
        """Get graph metadata from Firestore"""
        try:
            doc_ref = self.firestore_client.collection('graphs').document('current')
            doc = doc_ref.get()
            
            if doc.exists:
                return doc.to_dict()
            return None
        except Exception as e:
            logger.error(f"Failed to get graph metadata: {str(e)}")
            return None
    
    def save_poi(self, poi_data: Dict[str, Any]) -> Optional[str]:
        """Save a POI to Firestore
        
        Args:
            poi_data: POI information
            
        Returns:
            Document ID if successful
        """
        try:
            doc_ref = self.firestore_client.collection('pois').add(poi_data)
            logger.info(f"Saved POI: {poi_data.get('name')}")
            return doc_ref[1].id
        except Exception as e:
            logger.error(f"Failed to save POI: {str(e)}")
            return None
    
    def get_pois(self, category: Optional[str] = None) -> List[Dict[str, Any]]:
        """Get POIs from Firestore
        
        Args:
            category: Optional category filter
            
        Returns:
            List of POI dictionaries
        """
        try:
            query = self.firestore_client.collection('pois')
            
            if category:
                query = query.where('category', '==', category)
            
            docs = query.stream()
            
            pois = []
            for doc in docs:
                poi_data = doc.to_dict()
                poi_data['id'] = doc.id
                pois.append(poi_data)
            
            return pois
        except Exception as e:
            logger.error(f"Failed to get POIs: {str(e)}")
            return []
    
    def update_traffic_realtime(self, edge_id: str, traffic_factor: float):
        """Update traffic data in Realtime Database
        
        Args:
            edge_id: Edge identifier
            traffic_factor: Traffic multiplier
        """
        try:
            ref = self.realtime_db.child('traffic').child(edge_id)
            ref.set({
                'factor': traffic_factor,
                'timestamp': firestore.SERVER_TIMESTAMP
            })
        except Exception as e:
            logger.error(f"Failed to update traffic: {str(e)}")
    
    def get_traffic_data(self) -> Dict[str, float]:
        """Get all traffic data from Realtime Database
        
        Returns:
            Dictionary of edge_id -> traffic_factor
        """
        try:
            ref = self.realtime_db.child('traffic')
            data = ref.get()
            
            if not data:
                return {}
            
            return {edge_id: info['factor'] for edge_id, info in data.items()}
        except Exception as e:
            logger.error(f"Failed to get traffic data: {str(e)}")
            return {}
    
    def save_route_history(self, route_data: Dict[str, Any]) -> Optional[str]:
        """Save a calculated route to history
        
        Args:
            route_data: Route information
            
        Returns:
            Document ID if successful
        """
        try:
            doc_ref = self.firestore_client.collection('routes').add(route_data)
            return doc_ref[1].id
        except Exception as e:
            logger.error(f"Failed to save route: {str(e)}")
            return None


# Global instance
firebase_service = FirebaseService()
