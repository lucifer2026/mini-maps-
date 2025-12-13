"""Main application entry point"""
from flask import Flask
from flask_cors import CORS
import uvicorn
from app.core.config import Config
from app.core.logger import logger
from app.api.routes import api
from app.api.sockets import socketio
from app.services.firebase_service import firebase_service


def create_app():
    """Application factory"""
    app = Flask(__name__)
    
    # Load configuration
    app.config.from_object(Config)
    
    # Enable CORS
    CORS(app, resources={
        r"/api/*": {"origins": Config.CORS_ORIGINS},
        r"/socket.io/*": {"origins": Config.CORS_ORIGINS}
    })
    
    # Initialize SocketIO
    socketio.init_app(app, cors_allowed_origins=Config.CORS_ORIGINS)
    
    # Register blueprints
    app.register_blueprint(api)
    
    # Initialize Firebase (optional, can be done on first request)
    try:
        if Config.FIREBASE_CREDENTIALS_PATH:
            firebase_service.initialize()
    except Exception as e:
        logger.warning(f"Firebase initialization skipped: {str(e)}")
    
    logger.info("Application initialized")
    
    return app


def main():
    """Main entry point"""
    logger.info("Starting DSA Maps Backend Server")
    
    # Create Flask app
    app = create_app()
    
    # Run with SocketIO support
    logger.info(f"Server starting on {Config.HOST}:{Config.PORT}")
    socketio.run(
        app,
        host=Config.HOST,
        port=Config.PORT,
        debug=(Config.FLASK_ENV == 'development'),
        allow_unsafe_werkzeug=True  # For development only
    )


if __name__ == '__main__':
    main()
