"""Configuration management using environment variables"""
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()


class Config:
    """Application configuration"""
    
    # Flask
    FLASK_ENV = os.getenv('FLASK_ENV', 'development')
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key-change-in-production')
    
    # Firebase
    FIREBASE_CREDENTIALS_PATH = os.getenv('FIREBASE_CREDENTIALS_PATH')
    FIREBASE_DATABASE_URL = os.getenv('FIREBASE_DATABASE_URL')
    
    # Map Configuration
    OSM_LOCATION = os.getenv('OSM_LOCATION', 'Hyderabad, Telangana, India')
    OSM_RADIUS = int(os.getenv('OSM_RADIUS', 5000))
    OSM_NETWORK_TYPE = os.getenv('OSM_NETWORK_TYPE', 'drive')
    
    # Server
    HOST = os.getenv('HOST', '0.0.0.0')
    PORT = int(os.getenv('PORT', 5000))
    
    # CORS
    CORS_ORIGINS = os.getenv('CORS_ORIGINS', 'http://localhost:5173').split(',')
    
    @staticmethod
    def validate():
        """Validate required configuration"""
        required = []
        
        if not Config.FIREBASE_CREDENTIALS_PATH:
            required.append('FIREBASE_CREDENTIALS_PATH')
        if not Config.FIREBASE_DATABASE_URL:
            required.append('FIREBASE_DATABASE_URL')
            
        if required:
            raise ValueError(f"Missing required environment variables: {', '.join(required)}")
