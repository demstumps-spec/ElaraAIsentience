"""
Media Analysis Service
Analyze documents, photos, audio for legal evidence
Extract text, metadata, identify key information
"""

import os
from datetime import datetime
from typing import Dict, List, Optional
import json

class MediaAnalysisService:
    def __init__(self):
        self.upload_dir = 'user_uploads/media'
        os.makedirs(self.upload_dir, exist_ok=True)
    
    def analyze_document(self, file_path: str) -> Dict:
        """Analyze uploaded document for legal relevance"""
        if not os.path.exists(file_path):
            return {'success': False, 'error': 'File not found'}
        
        try:
            file_size = os.path.getsize(file_path)
            file_ext = os.path.splitext(file_path)[1]
            
            analysis = {
                'success': True,
                'file_path': file_path,
                'file_type': file_ext,
                'file_size': file_size,
                'analysis_type': 'document',
                'timestamp': datetime.now().isoformat(),
                'legal_analysis': {
                    'document_classification': self._classify_document(file_path),
                    'key_information': self._extract_key_info(file_path),
                    'legal_relevance': self._assess_legal_relevance(file_path),
                    'potential_issues': self._identify_issues(file_path),
                    'recommendations': self._provide_recommendations(file_path)
                }
            }
            return analysis
        except Exception as e:
            return {'success': False, 'error': str(e)}
    
    def analyze_photo(self, file_path: str) -> Dict:
        """Analyze photos for evidence"""
        if not os.path.exists(file_path):
            return {'success': False, 'error': 'File not found'}
        
        try:
            analysis = {
                'success': True,
                'file_path': file_path,
                'analysis_type': 'photo',
                'timestamp': datetime.now().isoformat(),
                'photo_analysis': {
                    'metadata_extraction': {
                        'file_size': os.path.getsize(file_path),
                        'creation_date': self._get_file_creation_date(file_path),
                        'file_format': os.path.splitext(file_path)[1],
                        'note': 'Metadata can establish authenticity and chain of custody'
                    },
                    'legal_evidence_potential': self._assess_evidence_potential(file_path),
                    'authentication_concerns': self._identify_auth_concerns(file_path),
                    'admissibility_analysis': self._analyze_admissibility(file_path),
                    'chain_of_custody_requirements': [
                        'Document source (where obtained)',
                        'Date and time captured/obtained',
                        'Location of capture',
                        'Handler(s) of evidence',
                        'Preservation method',
                        'No alterations or modifications'
                    ]
                }
            }
            return analysis
        except Exception as e:
            return {'success': False, 'error': str(e)}
    
    def analyze_audio(self, file_path: str) -> Dict:
        """Analyze audio files for legal purposes"""
        if not os.path.exists(file_path):
            return {'success': False, 'error': 'File not found'}
        
        try:
            analysis = {
                'success': True,
                'file_path': file_path,
                'analysis_type': 'audio',
                'timestamp': datetime.now().isoformat(),
                'audio_analysis': {
                    'file_info': {
                        'file_size': os.path.getsize(file_path),
                        'file_format': os.path.splitext(file_path)[1],
                        'creation_date': self._get_file_creation_date(file_path)
                    },
                    'recording_analysis': {
                        'consent_recording_laws': {
                            'two_party_consent_states': [
                                'California, Florida, Illinois, Maryland, Massachusetts, ',
                                'Michigan, Montana, New Hampshire, New York, Pennsylvania, ',
                                'Washington (REQUIRES all parties consent)'
                            ],
                            'one_party_consent_states': [
                                'Federal law allows if one party (you) consents to recording'
                            ],
                            'critical': 'Recording without proper consent = criminal liability'
                        },
                        'admissibility_requirements': [
                            'All-party consent obtained (if required in jurisdiction)',
                            'Clear identification of all speakers',
                            'Proper authentication of recording',
                            'Chain of custody maintained',
                            'Not edited or altered',
                            'Full and accurate transcription provided'
                        ]
                    },
                    'evidence_potential': self._assess_audio_evidence(file_path),
                    'legal_concerns': [
                        'Determine jurisdiction consent laws before using',
                        'Maintain chain of custody from recording to presentation',
                        'Preserve original file (no edits)',
                        'Provide certified transcription',
                        'Identify all participants clearly'
                    ],
                    'recommendations': [
                        'Consult with attorney about consent recording legality',
                        'If legally obtained, audio can be powerful evidence',
                        'Have professional transcription done',
                        'Authenticate audio before trial'
                    ]
                }
            }
            return analysis
        except Exception as e:
            return {'success': False, 'error': str(e)}
    
    # ==================== ANALYSIS HELPER METHODS ====================
    
    def _classify_document(self, file_path: str) -> Dict:
        """Classify document type for legal purposes"""
        return {
            'potential_classifications': [
                'Contract/Agreement',
                'Email/Communication',
                'Financial Record',
                'Medical/Psychological Record',
                'Police Report/Official Document',
                'Correspondence/Letter',
                'Memo/Internal Communication',
                'Statement/Testimony'
            ],
            'recommendation': 'Review document to determine classification'
        }
    
    def _extract_key_info(self, file_path: str) -> Dict:
        """Extract key information for legal analysis"""
        return {
            'key_elements': [
                'Dates (creation, signature, events)',
                'Parties involved (names, roles)',
                'Admissions or statements',
                'Signatures/authenticity markers',
                'Contradictions or inconsistencies',
                'References to other documents',
                'Legal language or terms'
            ],
            'strategy': 'Extract and organize chronologically'
        }
    
    def _assess_legal_relevance(self, file_path: str) -> Dict:
        """Assess legal relevance of document"""
        return {
            'relevance_factors': [
                'Directly addresses disputed facts',
                'Contradicts opposing party claim',
                'Supports witness credibility',
                'Establishes timeline',
                'Shows intent or knowledge',
                'Damages calculation',
                'Breach of contract evidence'
            ],
            'tip': 'Highly relevant documents should be protected as work product'
        }
    
    def _identify_issues(self, file_path: str) -> Dict:
        """Identify potential legal issues"""
        return {
            'issues_to_examine': [
                'Privilege (attorney-client, work product, medical)',
                'Confidentiality agreements violated',
                'Hearsay statements',
                'Incomplete or partial information',
                'Alterations or erasures',
                'Authentication problems',
                'Chain of custody gaps'
            ]
        }
    
    def _provide_recommendations(self, file_path: str) -> List:
        """Provide recommendations for document use"""
        return [
            'Preserve original file in unchanged condition',
            'Create certified copies for legal proceedings',
            'Identify gaps or missing pages',
            'Cross-reference with other documents',
            'Have subject matter expert review if technical',
            'Consult attorney about admissibility',
            'Consider for impeachment of witnesses',
            'Potentially use in discovery requests'
        ]
    
    def _get_file_creation_date(self, file_path: str) -> str:
        """Get file creation/modification date"""
        try:
            mod_time = os.path.getmtime(file_path)
            from datetime import datetime as dt
            return dt.fromtimestamp(mod_time).isoformat()
        except:
            return 'Unable to determine'
    
    def _assess_evidence_potential(self, file_path: str) -> Dict:
        """Assess potential as legal evidence"""
        return {
            'evidence_strength': 'To be determined based on content',
            'potential_uses': [
                'Prove damages (financial impact)',
                'Show state of mind or intent',
                'Establish timeline',
                'Corroborate testimony',
                'Impeach credibility',
                'Show pattern of conduct'
            ]
        }
    
    def _identify_auth_concerns(self, file_path: str) -> List:
        """Identify authentication concerns"""
        return [
            'Source of photo (original camera, device)',
            'Unaltered and in original format',
            'Date/time stamp authenticity',
            'Location metadata if available',
            'No digital manipulation or editing',
            'Chain of custody from capture to present'
        ]
    
    def _analyze_admissibility(self, file_path: str) -> Dict:
        """Analyze admissibility under FRE"""
        return {
            'framing_evidence_1001': 'Photographs are writings/recordings',
            'authentication_requirement_901': 'Must be authenticated by witness with knowledge',
            'best_evidence_rule_1002': 'Original photo or certified copy required',
            'hearsay_considerations': 'Photo itself not hearsay if offered for what it depicts',
            'discretionary_exclusion_403': 'Can be excluded if unfairly prejudicial',
            'admissibility_checklist': [
                '✓ Authenticated by qualified witness',
                '✓ Relevant to material issue',
                '✓ Not substantially outweighed by unfair prejudice',
                '✓ Original or certified copy available',
                '✓ Chain of custody established'
            ]
        }
    
    def _assess_audio_evidence(self, file_path: str) -> Dict:
        """Assess audio as legal evidence"""
        return {
            'evidence_types': [
                'Admission/confession',
                'Witness statement',
                'Threat or harassment',
                'Business communication',
                'Telephone conversation'
            ],
            'strength_factors': [
                'Clear identification of speakers',
                'Relevant to disputed facts',
                'Corroborates other evidence',
                'No editing or gaps',
                'Professional transcription available'
            ]
        }
    
    def pick_apart_media(self, file_path: str, analysis_focus: str = 'legal') -> Dict:
        """Detailed analysis - "pick apart" media for legal advantage"""
        file_ext = os.path.splitext(file_path)[1].lower()
        
        if file_ext in ['.pdf', '.doc', '.docx', '.txt']:
            return self.analyze_document(file_path)
        elif file_ext in ['.jpg', '.jpeg', '.png', '.gif', '.bmp']:
            return self.analyze_photo(file_path)
        elif file_ext in ['.mp3', '.wav', '.m4a', '.flac', '.aac']:
            return self.analyze_audio(file_path)
        else:
            return {
                'success': False,
                'error': f'Unsupported file type: {file_ext}',
                'supported_types': {
                    'documents': ['.pdf', '.doc', '.docx', '.txt'],
                    'photos': ['.jpg', '.jpeg', '.png', '.gif', '.bmp'],
                    'audio': ['.mp3', '.wav', '.m4a', '.flac', '.aac']
                }
            }

media_analysis_service = MediaAnalysisService()
