"""Sorting algorithms for POI lists"""
from typing import List, Callable, TypeVar
from app.algorithms.spatial import POI
from app.core.logger import logger

T = TypeVar('T')


def merge_sort(arr: List[T], key: Callable[[T], float]) -> List[T]:
    """Merge Sort implementation
    
    Time Complexity: O(n log n)
    Space Complexity: O(n)
    
    Args:
        arr: List to sort
        key: Function to extract comparison value
        
    Returns:
        Sorted list
    """
    if len(arr) <= 1:
        return arr
    
    # Divide
    mid = len(arr) // 2
    left = merge_sort(arr[:mid], key)
    right = merge_sort(arr[mid:], key)
    
    # Conquer (Merge)
    return _merge(left, right, key)


def _merge(left: List[T], right: List[T], key: Callable[[T], float]) -> List[T]:
    """Merge two sorted lists"""
    result = []
    i = j = 0
    
    while i < len(left) and j < len(right):
        if key(left[i]) <= key(right[j]):
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    
    # Add remaining elements
    result.extend(left[i:])
    result.extend(right[j:])
    
    return result


def quick_sort(arr: List[T], key: Callable[[T], float]) -> List[T]:
    """Quick Sort implementation
    
    Time Complexity: O(n log n) average, O(n²) worst
    Space Complexity: O(log n)
    
    Args:
        arr: List to sort
        key: Function to extract comparison value
        
    Returns:
        Sorted list
    """
    if len(arr) <= 1:
        return arr
    
    # Choose pivot (middle element)
    pivot_idx = len(arr) // 2
    pivot = arr[pivot_idx]
    pivot_value = key(pivot)
    
    # Partition
    less = [x for i, x in enumerate(arr) if i != pivot_idx and key(x) < pivot_value]
    equal = [x for x in arr if key(x) == pivot_value]
    greater = [x for i, x in enumerate(arr) if i != pivot_idx and key(x) > pivot_value]
    
    # Recursively sort and combine
    return quick_sort(less, key) + equal + quick_sort(greater, key)


def sort_pois_by_rating(pois: List[POI], ascending: bool = False) -> List[POI]:
    """Sort POIs by rating
    
    Args:
        pois: List of POIs
        ascending: Sort order (default: descending)
        
    Returns:
        Sorted list
    """
    logger.info(f"Sorting {len(pois)} POIs by rating")
    
    def rating_key(poi: POI) -> float:
        rating = poi.rating if poi.rating is not None else 0
        return rating if ascending else -rating
    
    return merge_sort(pois, rating_key)


def sort_pois_by_price(pois: List[POI], ascending: bool = True) -> List[POI]:
    """Sort POIs by price
    
    Args:
        pois: List of POIs
        ascending: Sort order (default: ascending)
        
    Returns:
        Sorted list
    """
    logger.info(f"Sorting {len(pois)} POIs by price")
    
    def price_key(poi: POI) -> float:
        price = poi.price if poi.price is not None else float('inf')
        return price if ascending else -price
    
    return quick_sort(pois, price_key)


def sort_pois_by_distance(pois: List[POI], distances: List[float], 
                         ascending: bool = True) -> List[POI]:
    """Sort POIs by distance
    
    Args:
        pois: List of POIs
        distances: Corresponding distances
        ascending: Sort order
        
    Returns:
        Sorted list
    """
    logger.info(f"Sorting {len(pois)} POIs by distance")
    
    # Create tuples of (poi, distance)
    poi_dist_pairs = list(zip(pois, distances))
    
    def dist_key(pair):
        return pair[1] if ascending else -pair[1]
    
    sorted_pairs = merge_sort(poi_dist_pairs, dist_key)
    
    return [poi for poi, _ in sorted_pairs]
