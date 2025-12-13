"""WebSocket handlers for real-time updates"""
from flask_socketio import SocketIO, emit
from app.core.logger import logger

# SocketIO instance will be initialized in main.py
socketio = SocketIO()


@socketio.on('connect')
def handle_connect():
    """Handle client connection"""
    logger.info('Client connected')
    emit('connection_response', {'status': 'connected'})


@socketio.on('disconnect')
def handle_disconnect():
    """Handle client disconnection"""
    logger.info('Client disconnected')


@socketio.on('subscribe_traffic')
def handle_subscribe_traffic():
    """Subscribe to traffic updates"""
    logger.info('Client subscribed to traffic updates')
    emit('subscription_confirmed', {'channel': 'traffic'})


@socketio.on('request_algorithm_steps')
def handle_algorithm_steps(data):
    """Request step-by-step algorithm visualization
    
    Args:
        data: {
            "algorithm": "dijkstra" | "astar",
            "start": node_id,
            "end": node_id
        }
    """
    logger.info(f'Algorithm steps requested: {data}')
    
    # This would trigger the algorithm to run and emit steps
    # For now, just acknowledge
    emit('algorithm_started', {'algorithm': data.get('algorithm')})


def broadcast_traffic_update(edge_id: str, traffic_factor: float):
    """Broadcast traffic update to all connected clients
    
    Args:
        edge_id: Edge identifier
        traffic_factor: New traffic factor
    """
    socketio.emit('traffic_update', {
        'edge_id': edge_id,
        'traffic_factor': traffic_factor
    })
    logger.debug(f'Broadcasted traffic update for edge {edge_id}')


def broadcast_algorithm_step(step_data: dict):
    """Broadcast algorithm step for visualization
    
    Args:
        step_data: Step information from algorithm
    """
    socketio.emit('algorithm_step', step_data)
