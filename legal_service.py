"""
Legal Research Service - Integration with Free Law Project & CourtListener
Provides access to 16+ million court opinions, statutes, regulations, and judge info
"""

import os
import requests
from datetime import datetime
from typing import Dict, List, Optional

class LegalService:
    def __init__(self):
        # CourtListener API (Free Law Project) - Free with optional token
        self.courtlistener_api = "https://www.courtlistener.com/api/rest/v4"
        self.api_token = os.environ.get('COURTLISTENER_API_TOKEN')
        
        # Harvard Caselaw Access Project - Free
        self.harvard_api = "https://api.case.law/v1"
        self.harvard_token = os.environ.get('HARVARD_CASLAW_TOKEN')
        
        # OpenLaws API for statutes & regulations
        self.openlaws_api = "https://openlaws.us/api/v1"
        
    def _get_headers(self, token=None):
        """Get request headers with token if available"""
        headers = {"Content-Type": "application/json"}
        if token:
            headers["Authorization"] = f"Token {token}"
        return headers
    
    # ==================== COURTLISTENER (CASE LAW) ====================
    
    def search_cases(self, query: str, court: Optional[str] = None, 
                     limit: int = 25, offset: int = 0) -> Dict:
        """
        Search case law using CourtListener
        Args:
            query: Search terms (e.g., "employment discrimination")
            court: Optional court filter (e.g., "scotus" for Supreme Court)
            limit: Number of results (max 100)
            offset: Pagination offset
        """
        try:
            url = f"{self.courtlistener_api}/search/"
            
            params = {
                "q": query,
                "type": "o",  # Opinion search
                "page": (offset // limit) + 1 if limit > 0 else 1,
                "page_size": min(limit, 100)
            }
            
            if court:
                params["court"] = court
            
            headers = self._get_headers(self.api_token)
            response = requests.get(url, params=params, headers=headers, timeout=30)
            
            if response.status_code == 200:
                data = response.json()
                results = []
                
                for result in data.get('results', []):
                    results.append({
                        'case_name': result.get('case_name'),
                        'docket_number': result.get('docket_number'),
                        'date_filed': result.get('date_filed'),
                        'court': result.get('court'),
                        'snippet': result.get('snippet'),
                        'url': result.get('absolute_url'),
                        'source': 'CourtListener'
                    })
                
                return {
                    'success': True,
                    'count': data.get('count', 0),
                    'results': results,
                    'source': 'CourtListener (Free Law Project)'
                }
            else:
                return {
                    'success': False,
                    'error': f'CourtListener API error: {response.status_code}'
                }
        except Exception as e:
            return {'success': False, 'error': str(e)}
    
    def get_case_details(self, case_id: str) -> Dict:
        """Get full details of a specific case"""
        try:
            url = f"{self.courtlistener_api}/opinions/{case_id}/"
            headers = self._get_headers(self.api_token)
            response = requests.get(url, headers=headers, timeout=30)
            
            if response.status_code == 200:
                data = response.json()
                return {
                    'success': True,
                    'case_name': data.get('case_name'),
                    'docket_number': data.get('docket_number'),
                    'date_filed': data.get('date_filed'),
                    'court': data.get('court'),
                    'judges': data.get('judges', []),
                    'text': data.get('plain_text'),
                    'html': data.get('html'),
                    'citations': data.get('citations', []),
                    'url': data.get('absolute_url'),
                    'source': 'CourtListener'
                }
            return {'success': False, 'error': 'Case not found'}
        except Exception as e:
            return {'success': False, 'error': str(e)}
    
    def lookup_citation(self, citation_text: str) -> Dict:
        """
        Verify and lookup legal citations (fight AI hallucinations)
        E.g., "Obergefell v. Hodges (576 US 644)" or "42 U.S.C. § 1983"
        """
        try:
            url = f"{self.courtlistener_api}/citation-lookup/"
            headers = self._get_headers(self.api_token)
            headers["Content-Type"] = "application/x-www-form-urlencoded"
            
            response = requests.post(url, data={'text': citation_text}, 
                                   headers=headers, timeout=30)
            
            if response.status_code == 200:
                data = response.json()
                results = []
                
                for item in data.get('results', []):
                    results.append({
                        'type': item.get('type'),
                        'case_name': item.get('case_name'),
                        'reporter': item.get('reporter'),
                        'page': item.get('page'),
                        'url': item.get('url'),
                        'valid': True
                    })
                
                return {
                    'success': True,
                    'citation': citation_text,
                    'matches': results,
                    'verified': len(results) > 0,
                    'source': 'CourtListener Citation Lookup'
                }
            return {'success': False, 'verified': False, 'citation': citation_text}
        except Exception as e:
            return {'success': False, 'error': str(e)}
    
    def search_judges(self, name: Optional[str] = None, 
                     court: Optional[str] = None) -> Dict:
        """Search for judges with their biographical info and disclosures"""
        try:
            url = f"{self.courtlistener_api}/people/"
            
            params = {}
            if name:
                params["name"] = name
            if court:
                params["court"] = court
            
            headers = self._get_headers(self.api_token)
            response = requests.get(url, params=params, headers=headers, timeout=30)
            
            if response.status_code == 200:
                data = response.json()
                judges = []
                
                for judge in data.get('results', []):
                    judges.append({
                        'name': judge.get('name'),
                        'title': judge.get('title'),
                        'court': judge.get('court'),
                        'date_start': judge.get('date_start'),
                        'date_end': judge.get('date_end'),
                        'date_dob': judge.get('date_dob'),
                        'gender': judge.get('gender')
                    })
                
                return {
                    'success': True,
                    'count': data.get('count'),
                    'judges': judges,
                    'source': 'CourtListener Judge Database'
                }
            return {'success': False, 'error': 'Judge search failed'}
        except Exception as e:
            return {'success': False, 'error': str(e)}
    
    # ==================== HARVARD CASELAW (HISTORICAL) ====================
    
    def search_harvard_cases(self, query: str, 
                           limit: int = 25) -> Dict:
        """Search Harvard Caselaw Access Project (6.7M+ cases, 1600s-present)"""
        try:
            url = f"{self.harvard_api}/cases"
            
            params = {
                "search": query,
                "page_size": min(limit, 100)
            }
            
            headers = self._get_headers(self.harvard_token)
            response = requests.get(url, params=params, headers=headers, timeout=30)
            
            if response.status_code == 200:
                data = response.json()
                results = []
                
                for case in data.get('results', []):
                    results.append({
                        'name': case.get('name'),
                        'decision_date': case.get('decision_date'),
                        'court': case.get('court'),
                        'docket_number': case.get('docket_number'),
                        'url': case.get('url'),
                        'first_page': case.get('first_page'),
                        'last_page': case.get('last_page')
                    })
                
                return {
                    'success': True,
                    'count': data.get('count', 0),
                    'results': results,
                    'source': 'Harvard Caselaw Access Project'
                }
            return {'success': False, 'error': 'Harvard search failed'}
        except Exception as e:
            return {'success': False, 'error': str(e)}
    
    # ==================== OPENLAWS (STATUTES & REGULATIONS) ====================
    
    def search_statutes(self, query: str, 
                       jurisdiction: Optional[str] = None,
                       limit: int = 25) -> Dict:
        """Search statutes and regulations"""
        try:
            url = f"{self.openlaws_api}/statutes"
            
            params = {
                "q": query,
                "limit": min(limit, 100)
            }
            
            if jurisdiction:
                params["jurisdiction"] = jurisdiction
            
            response = requests.get(url, params=params, timeout=30)
            
            if response.status_code == 200:
                data = response.json()
                return {
                    'success': True,
                    'results': data.get('results', []),
                    'source': 'OpenLaws'
                }
            return {'success': False, 'error': 'Statute search failed'}
        except Exception as e:
            return {'success': False, 'error': str(e)}
    
    # ==================== LEGAL RESEARCH FRAMEWORK ====================
    
    def comprehensive_legal_research(self, query: str, 
                                    research_type: str = 'all') -> Dict:
        """
        Comprehensive legal research across all sources
        research_type: 'cases', 'statutes', 'judges', 'all'
        """
        results = {
            'query': query,
            'timestamp': datetime.utcnow().isoformat(),
            'sources': {}
        }
        
        if research_type in ['cases', 'all']:
            results['sources']['courtlistener'] = self.search_cases(query)
            results['sources']['harvard'] = self.search_harvard_cases(query)
        
        if research_type in ['statutes', 'all']:
            results['sources']['openlaws'] = self.search_statutes(query)
        
        if research_type in ['judges', 'all']:
            # Extract potential judge names from query
            results['sources']['judges'] = self.search_judges(name=query)
        
        return results
    
    def get_legal_context(self, case_name: str) -> Dict:
        """Get full legal context for a case (opinions, citations, related cases)"""
        # Search for the case
        search_result = self.search_cases(case_name, limit=1)
        
        if search_result.get('success') and search_result.get('results'):
            case = search_result['results'][0]
            
            # Try to get full details
            if case.get('url'):
                case_id = case['url'].split('/')[-2]
                details = self.get_case_details(case_id)
                
                return {
                    'success': True,
                    'case_summary': case,
                    'case_details': details.get('data') if details.get('success') else None,
                    'research_sources': [
                        'CourtListener - 16M+ opinions, judges, PACER filings',
                        'Harvard Caselaw - 6.7M+ cases historical archive',
                        'Citation Verification API - Validate legal citations'
                    ]
                }
        
        return {
            'success': False,
            'error': f'Legal context not found for "{case_name}"',
            'available_sources': [
                'CourtListener', 'Harvard Caselaw', 'OpenLaws', 'Citation Lookup'
            ]
        }

legal_service = LegalService()
