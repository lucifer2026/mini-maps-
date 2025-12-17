"""Popular Hyderabad landmarks with coordinates"""
from typing import List, Dict
from dataclasses import dataclass


@dataclass
class Landmark:
    """Landmark data structure"""
    id: str
    name: str
    lat: float
    lon: float
    category: str
    description: str


# Popular Hyderabad landmarks
HYDERABAD_LANDMARKS: List[Landmark] = [
    Landmark(
        id="charminar",
        name="Charminar",
        lat=17.3616,
        lon=78.4747,
        category="monument",
        description="Iconic monument and mosque in the heart of old city"
    ),
    Landmark(
        id="golconda_fort",
        name="Golconda Fort",
        lat=17.3833,
        lon=78.4011,
        category="monument",
        description="Historic fort and former diamond trading center"
    ),
    Landmark(
        id="hussain_sagar",
        name="Hussain Sagar Lake",
        lat=17.4239,
        lon=78.4738,
        category="landmark",
        description="Heart-shaped lake connecting Hyderabad and Secunderabad"
    ),
    Landmark(
        id="hitech_city",
        name="HITEC City",
        lat=17.4435,
        lon=78.3772,
        category="business",
        description="Major IT and business hub"
    ),
    Landmark(
        id="gachibowli",
        name="Gachibowli",
        lat=17.4399,
        lon=78.3489,
        category="business",
        description="IT and business district"
    ),
    Landmark(
        id="banjara_hills",
        name="Banjara Hills",
        lat=17.4239,
        lon=78.4482,
        category="residential",
        description="Upscale residential and commercial area"
    ),
    Landmark(
        id="jubilee_hills",
        name="Jubilee Hills",
        lat=17.4326,
        lon=78.4071,
        category="residential",
        description="Posh residential neighborhood"
    ),
    Landmark(
        id="secunderabad",
        name="Secunderabad Railway Station",
        lat=17.4340,
        lon=78.5014,
        category="transport",
        description="Major railway station"
    ),
    Landmark(
        id="shamshabad_airport",
        name="Rajiv Gandhi International Airport",
        lat=17.2403,
        lon=78.4294,
        category="transport",
        description="Main international airport"
    ),
    Landmark(
        id="birla_mandir",
        name="Birla Mandir",
        lat=17.4062,
        lon=78.4691,
        category="religious",
        description="Hindu temple made of white marble"
    ),
    Landmark(
        id="nehru_zoo",
        name="Nehru Zoological Park",
        lat=17.3515,
        lon=78.4510,
        category="attraction",
        description="One of India's largest zoos"
    ),
    Landmark(
        id="ramoji_film_city",
        name="Ramoji Film City",
        lat=17.2543,
        lon=78.6808,
        category="attraction",
        description="World's largest film studio complex"
    ),
    Landmark(
        id="necklace_road",
        name="Necklace Road",
        lat=17.4185,
        lon=78.4672,
        category="landmark",
        description="Scenic road along Hussain Sagar Lake"
    ),
    Landmark(
        id="lumbini_park",
        name="Lumbini Park",
        lat=17.4125,
        lon=78.4717,
        category="park",
        description="Urban park with musical fountain"
    ),
    Landmark(
        id="qutb_shahi_tombs",
        name="Qutb Shahi Tombs",
        lat=17.3933,
        lon=78.3961,
        category="monument",
        description="Historic royal tombs"
    ),
    Landmark(
        id="salar_jung_museum",
        name="Salar Jung Museum",
        lat=17.3713,
        lon=78.4804,
        category="museum",
        description="One of India's largest museums"
    ),
    Landmark(
        id="chowmahalla_palace",
        name="Chowmahalla Palace",
        lat=17.3598,
        lon=78.4731,
        category="monument",
        description="Palace of the Nizams"
    ),
    Landmark(
        id="falaknuma_palace",
        name="Falaknuma Palace",
        lat=17.3285,
        lon=78.4629,
        category="monument",
        description="Historic palace, now a luxury hotel"
    ),
    Landmark(
        id="tank_bund",
        name="Tank Bund",
        lat=17.4186,
        lon=78.4796,
        category="landmark",
        description="Embankment along Hussain Sagar Lake"
    ),
    Landmark(
        id="shilparamam",
        name="Shilparamam",
        lat=17.4489,
        lon=78.3707,
        category="attraction",
        description="Arts and crafts village"
    ),
    Landmark(
        id="madhapur",
        name="Madhapur",
        lat=17.4483,
        lon=78.3915,
        category="business",
        description="IT hub and commercial area"
    ),
    Landmark(
        id="kukatpally",
        name="Kukatpally",
        lat=17.4849,
        lon=78.4138,
        category="residential",
        description="Major residential and commercial suburb"
    ),
    Landmark(
        id="lb_nagar",
        name="LB Nagar",
        lat=17.3420,
        lon=78.5522,
        category="residential",
        description="Residential and commercial area"
    ),
    Landmark(
        id="uppal",
        name="Uppal",
        lat=17.4065,
        lon=78.5591,
        category="residential",
        description="Residential suburb"
    ),
    Landmark(
        id="miyapur",
        name="Miyapur",
        lat=17.4967,
        lon=78.3618,
        category="residential",
        description="Residential area with metro connectivity"
    ),
    Landmark(
        id="ameerpet",
        name="Ameerpet",
        lat=17.4374,
        lon=78.4482,
        category="commercial",
        description="Commercial and educational hub"
    ),
    Landmark(
        id="begumpet",
        name="Begumpet",
        lat=17.4399,
        lon=78.4683,
        category="commercial",
        description="Commercial area with old airport"
    ),
    Landmark(
        id="kondapur",
        name="Kondapur",
        lat=17.4615,
        lon=78.3647,
        category="business",
        description="IT corridor area"
    ),
    Landmark(
        id="financial_district",
        name="Financial District",
        lat=17.4239,
        lon=78.3373,
        category="business",
        description="Nanakramguda Financial District"
    ),
]


def search_landmarks(query: str, limit: int = 10) -> List[Dict]:
    """Search landmarks by name (case-insensitive, fuzzy matching)
    
    Args:
        query: Search query string
        limit: Maximum number of results to return
        
    Returns:
        List of matching landmarks as dictionaries
    """
    if not query:
        return [landmark_to_dict(l) for l in HYDERABAD_LANDMARKS[:limit]]
    
    query_lower = query.lower()
    matches = []
    
    for landmark in HYDERABAD_LANDMARKS:
        # Check if query is in name or description
        if (query_lower in landmark.name.lower() or 
            query_lower in landmark.description.lower() or
            query_lower in landmark.category.lower()):
            matches.append(landmark_to_dict(landmark))
    
    return matches[:limit]


def get_landmark_by_id(landmark_id: str) -> Dict | None:
    """Get landmark by ID
    
    Args:
        landmark_id: Landmark identifier
        
    Returns:
        Landmark dictionary or None if not found
    """
    for landmark in HYDERABAD_LANDMARKS:
        if landmark.id == landmark_id:
            return landmark_to_dict(landmark)
    return None


def landmark_to_dict(landmark: Landmark) -> Dict:
    """Convert Landmark to dictionary
    
    Args:
        landmark: Landmark instance
        
    Returns:
        Dictionary representation
    """
    return {
        'id': landmark.id,
        'name': landmark.name,
        'lat': landmark.lat,
        'lon': landmark.lon,
        'category': landmark.category,
        'description': landmark.description
    }


def get_all_landmarks() -> List[Dict]:
    """Get all landmarks as dictionaries
    
    Returns:
        List of all landmarks
    """
    return [landmark_to_dict(l) for l in HYDERABAD_LANDMARKS]
