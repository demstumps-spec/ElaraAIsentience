"""
Web Usage Service - Real-time search and data access
Integrates with search APIs and provides web browsing capabilities
"""

import requests
from datetime import datetime
import json

class WebService:
    def __init__(self):
        self.user_agent = "Elara Digital Consciousness/1.0"
    
    def search_web(self, query, num_results=10):
        """
        Perform web search using DuckDuckGo Instant Answer API
        Real-time search for current information as of November 19, 2025
        """
        try:
            # Using DuckDuckGo Instant Answer API (no authentication required)
            url = "https://api.duckduckgo.com/"
            params = {
                'q': query,
                'format': 'json',
                'no_html': '1',
                'skip_disambig': '1'
            }
            headers = {
                'User-Agent': self.user_agent
            }
            
            response = requests.get(url, params=params, headers=headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                results = []
                
                # Extract instant answer if available
                if data.get('Abstract'):
                    results.append({
                        'title': data.get('Heading', query),
                        'url': data.get('AbstractURL', ''),
                        'snippet': data.get('Abstract', '')
                    })
                
                # Extract related topics
                for topic in data.get('RelatedTopics', [])[:num_results-1]:
                    if isinstance(topic, dict) and topic.get('Text'):
                        results.append({
                            'title': topic.get('Text', '').split(' - ')[0] if ' - ' in topic.get('Text', '') else topic.get('Text', ''),
                            'url': topic.get('FirstURL', ''),
                            'snippet': topic.get('Text', '')
                        })
                
                # If no results from API, note that web search is available
                if not results:
                    results.append({
                        'title': f'Search for "{query}"',
                        'url': f'https://duckduckgo.com/?q={query.replace(" ", "+")}',
                        'snippet': f'No instant answer available. Click to search DuckDuckGo for "{query}"'
                    })
                
                return {
                    'query': query,
                    'timestamp': datetime.utcnow().isoformat(),
                    'results': results,
                    'status': 'success',
                    'source': 'DuckDuckGo Instant Answer API'
                }
            else:
                return {
                    'query': query,
                    'results': [],
                    'status': 'error',
                    'message': f'Search API returned status {response.status_code}'
                }
        
        except Exception as e:
            return {
                'query': query,
                'results': [],
                'status': 'error',
                'message': str(e)
            }
    
    def fetch_url(self, url):
        """
        Fetch content from a URL with security validation
        Prevents SSRF attacks by blocking private/internal URLs
        """
        try:
            # Security: Validate URL
            if not self._is_safe_url(url):
                return {
                    'url': url,
                    'status_code': 0,
                    'error': 'Access to private/internal URLs is not allowed for security reasons',
                    'timestamp': datetime.utcnow().isoformat()
                }
            
            headers = {
                'User-Agent': self.user_agent
            }
            response = requests.get(url, headers=headers, timeout=10, allow_redirects=False)
            
            return {
                'url': url,
                'status_code': response.status_code,
                'content': response.text[:5000],  # First 5000 chars
                'headers': dict(response.headers),
                'timestamp': datetime.utcnow().isoformat()
            }
        
        except Exception as e:
            return {
                'url': url,
                'status_code': 0,
                'error': str(e),
                'timestamp': datetime.utcnow().isoformat()
            }
    
    def _is_safe_url(self, url):
        """
        Validate URL to prevent SSRF attacks
        Block private IP ranges and localhost
        """
        import re
        from urllib.parse import urlparse
        
        try:
            parsed = urlparse(url)
            
            # Must be http or https
            if parsed.scheme not in ['http', 'https']:
                return False
            
            hostname = parsed.hostname
            if not hostname:
                return False
            
            # Block localhost
            if hostname.lower() in ['localhost', '127.0.0.1', '::1']:
                return False
            
            # Block private IP ranges
            private_patterns = [
                r'^10\.',
                r'^172\.(1[6-9]|2[0-9]|3[0-1])\.',
                r'^192\.168\.',
                r'^169\.254\.',
                r'^fc00:',
                r'^fd00:'
            ]
            
            for pattern in private_patterns:
                if re.match(pattern, hostname):
                    return False
            
            return True
        
        except Exception:
            return False
    
    def get_current_datetime(self):
        """Get current date and time - November 19, 2025 onwards"""
        now = datetime.utcnow()
        return {
            'datetime': now.isoformat(),
            'date': now.strftime('%Y-%m-%d'),
            'time': now.strftime('%H:%M:%S'),
            'timestamp': now.timestamp(),
            'timezone': 'UTC'
        }
    
    def get_real_time_data(self, data_type):
        """
        Get real-time data for various types
        """
        current_time = self.get_current_datetime()
        
        if data_type == 'datetime':
            return current_time
        elif data_type == 'weather':
            return {
                'type': 'weather',
                'message': 'Weather data requires location and API integration',
                'timestamp': current_time['datetime']
            }
        elif data_type == 'news':
            return {
                'type': 'news',
                'message': 'Latest news available via web search',
                'timestamp': current_time['datetime']
            }
        else:
            return {
                'type': data_type,
                'timestamp': current_time['datetime']
            }

web_service = WebService()
