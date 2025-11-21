"""
Document Management & Presentation Service
Create presentations, documents with legal templates
Upload management, storage, analysis
"""

import os
import json
from datetime import datetime
from typing import Dict, List, Optional
from pathlib import Path

class DocumentManagementService:
    def __init__(self):
        self.upload_dir = 'user_uploads'
        self.docs_dir = os.path.join(self.upload_dir, 'documents')
        self.media_dir = os.path.join(self.upload_dir, 'media')
        self.presentations_dir = os.path.join(self.upload_dir, 'presentations')
        
        # Create directories if not exist
        for dir_path in [self.docs_dir, self.media_dir, self.presentations_dir]:
            os.makedirs(dir_path, exist_ok=True)
        
        self.legal_templates = {
            'contract': self._contract_template,
            'settlement_agreement': self._settlement_template,
            'memorandum_of_understanding': self._mou_template,
            'release_agreement': self._release_template,
            'power_of_attorney': self._poa_template,
            'cease_and_desist': self._cease_desist_template,
            'demand_letter': self._demand_letter_template,
            'non_disclosure': self._nda_template
        }
        
        self.presentation_templates = {
            'legal_brief': self._legal_brief_presentation,
            'case_analysis': self._case_analysis_presentation,
            'evidence_summary': self._evidence_summary_presentation,
            'settlement_proposal': self._settlement_presentation
        }
    
    # ==================== DOCUMENT TEMPLATES ====================
    
    def _contract_template(self, parties: Dict) -> str:
        """Legal contract template"""
        doc = f"""
CONTRACT FOR SERVICES

THIS AGREEMENT is entered into as of {datetime.now().strftime('%B %d, %Y')} (the "Effective Date"),
between {parties.get('party_a', 'Party A')}, a [{parties.get('entity_a', 'individual')}] 
("Service Provider"), and {parties.get('party_b', 'Party B')}, a [{parties.get('entity_b', 'individual')}] 
("Client").

RECITALS:

WHEREAS, the Service Provider agrees to provide services to Client as more fully described below;

WHEREAS, Client agrees to compensate Service Provider for such services;

NOW, THEREFORE, in consideration of the mutual covenants and agreements contained herein, 
and for other good and valuable consideration, the receipt and sufficiency of which are hereby acknowledged, 
the parties agree as follows:

1. SCOPE OF SERVICES

The Service Provider shall provide the following services to Client:

[Detailed description of services to be provided]

2. COMPENSATION

Client shall pay Service Provider the sum of ${parties.get('amount', 'TBD')} for the services 
described in Section 1, payable in accordance with the following terms:

[Payment schedule and terms]

3. TERM

This Agreement shall commence on the Effective Date and continue for a period of 
{parties.get('duration', '12 months')}, unless earlier terminated in accordance with the provisions hereof.

4. CONFIDENTIALITY

Each party agrees to maintain in confidence all proprietary information received from the other party.

5. LIMITATION OF LIABILITY

IN NO EVENT SHALL EITHER PARTY BE LIABLE FOR INDIRECT, INCIDENTAL, SPECIAL, 
CONSEQUENTIAL, OR PUNITIVE DAMAGES.

6. GOVERNING LAW

This Agreement shall be governed by and construed in accordance with the laws of 
{parties.get('jurisdiction', '[State/Country]')}, without regard to its conflict of laws principles.

7. DISPUTE RESOLUTION

Any disputes arising from this Agreement shall be resolved through [arbitration/mediation/litigation] 
in accordance with [applicable rules].

8. ENTIRE AGREEMENT

This Agreement constitutes the entire agreement between the parties and supersedes all prior 
negotiations, representations, and agreements.

IN WITNESS WHEREOF, the parties have executed this Agreement as of the date first written above.

SERVICE PROVIDER:                          CLIENT:

_____________________________              _____________________________
{parties.get('party_a', 'Party A')}       {parties.get('party_b', 'Party B')}
Signature                                 Signature

Date: _________________                   Date: _________________
"""
        return doc
    
    def _settlement_template(self, settlement_info: Dict) -> str:
        """Settlement and release agreement"""
        doc = f"""
SETTLEMENT AGREEMENT AND RELEASE

This Settlement Agreement and Mutual Release (the "Agreement") is entered into as of 
{datetime.now().strftime('%B %d, %Y')} between {settlement_info.get('plaintiff', 'Plaintiff')} ("Plaintiff")
and {settlement_info.get('defendant', 'Defendant')} ("Defendant").

WHEREAS, Plaintiff and Defendant have been involved in a dispute regarding 
{settlement_info.get('dispute_subject', '[subject of dispute]')};

WHEREAS, the parties wish to settle and resolve all claims arising from this dispute;

NOW, THEREFORE, in consideration of the mutual covenants herein:

1. SETTLEMENT AMOUNT

Defendant shall pay to Plaintiff the sum of ${settlement_info.get('settlement_amount', 'TBD')} 
as full and final settlement of all claims. Payment shall be made within 
{settlement_info.get('payment_terms', '30 days')} of execution hereof.

2. RELEASE OF CLAIMS

Plaintiff hereby releases, acquits, and forever discharges Defendant from all claims, 
damages, demands, and causes of action arising from [specify claims released].

3. CONFIDENTIALITY

The parties agree that the terms of this Settlement shall be confidential, except as required 
by law or for purposes of enforcement.

4. NO ADMISSION OF LIABILITY

This Settlement is entered into for settlement purposes only and does not constitute 
an admission of liability by any party.

5. REPRESENTATIONS

Each party represents that it has authority to enter into this Agreement and that 
it has consulted with legal counsel regarding its rights and obligations.

6. GOVERNING LAW

This Agreement shall be governed by the laws of {settlement_info.get('jurisdiction', '[State]')}.

IN WITNESS WHEREOF:

_____________________________              _____________________________
{settlement_info.get('plaintiff', 'Plaintiff')}    {settlement_info.get('defendant', 'Defendant')}
"""
        return doc
    
    def _cease_desist_template(self, notice_info: Dict) -> str:
        """Cease and Desist letter"""
        doc = f"""
CEASE AND DESIST LETTER

{datetime.now().strftime('%B %d, %Y')}

{notice_info.get('recipient_name', 'Recipient')}
{notice_info.get('recipient_address', 'Address')}

RE: CEASE AND DESIST NOTICE

Dear {notice_info.get('recipient_name', 'Recipient')}:

This letter is to inform you that your conduct in {notice_info.get('conduct_description', '[describe conduct]')} 
is unlawful and constitutes {notice_info.get('legal_violation', '[specify violation]')}.

You are hereby demanded to IMMEDIATELY CEASE AND DESIST from:

1. {notice_info.get('cease_demand_1', '[specific conduct to cease]')}
2. [Additional demands as applicable]

FAILURE TO COMPLY with this demand within {notice_info.get('compliance_period', '10 days')} will result in 
legal action against you, including but not limited to civil litigation and recovery of damages, 
attorney's fees, and all costs incurred in enforcing this notice.

This letter is not a waiver of any rights or remedies available to {notice_info.get('sender', 'Client')}, 
all of which are expressly reserved.

Respectfully,

_____________________________
{notice_info.get('sender', 'Sender Name')}
"""
        return doc
    
    def _mou_template(self, mou_info: Dict) -> str:
        """Memorandum of Understanding template"""
        return f"""
MEMORANDUM OF UNDERSTANDING

Date: {datetime.now().strftime('%B %d, %Y')}

PARTIES: {mou_info.get('party_a', 'Party A')} and {mou_info.get('party_b', 'Party B')}

PURPOSE: {mou_info.get('purpose', '[State purpose]')}

TERMS AND CONDITIONS:

1. [Key terms and conditions]
2. [Responsibilities of each party]
3. [Timeline and milestones]
4. [Dispute resolution mechanism]

SIGNATURES:

_____________________________              _____________________________
{mou_info.get('party_a', 'Party A')}       {mou_info.get('party_b', 'Party B')}
"""
    
    def _release_template(self, release_info: Dict) -> str:
        """General release agreement"""
        return f"""
GENERAL RELEASE

The undersigned, {release_info.get('releasor', 'Releasor')}, hereby releases and discharges 
{release_info.get('releasee', 'Releasee')} from all claims and demands.

EFFECTIVE DATE: {datetime.now().strftime('%B %d, %Y')}

RELEASED CLAIMS: All claims arising from or related to {release_info.get('subject', '[subject]')}

CONSIDERATION: ${release_info.get('consideration', 'TBD')}

_____________________________
Releasor Signature
"""
    
    def _poa_template(self, poa_info: Dict) -> str:
        """Power of Attorney template"""
        return f"""
POWER OF ATTORNEY

I, {poa_info.get('principal', 'Principal')}, do hereby appoint {poa_info.get('agent', 'Agent')} 
as my attorney-in-fact to act on my behalf.

POWERS GRANTED: {poa_info.get('powers', '[Specify powers]')}

EFFECTIVE: {datetime.now().strftime('%B %d, %Y')}

TERMINATION: {poa_info.get('termination', '[Specify termination date/event]')}

_____________________________
Principal Signature
"""
    
    def _nda_template(self, nda_info: Dict) -> str:
        """Non-Disclosure Agreement template"""
        return f"""
NON-DISCLOSURE AGREEMENT

This NDA is entered into between {nda_info.get('party_a', 'Party A')} 
and {nda_info.get('party_b', 'Party B')}.

CONFIDENTIAL INFORMATION: {nda_info.get('info_description', '[Describe information]')}

PROTECTION PERIOD: {nda_info.get('duration', '2 years')}

EXCEPTIONS: Information that is (a) publicly available, (b) independently developed, 
or (c) required to be disclosed by law.

_____________________________              _____________________________
{nda_info.get('party_a', 'Party A')}       {nda_info.get('party_b', 'Party B')}
"""
    
    def _demand_letter_template(self, demand_info: Dict) -> str:
        """Demand letter template"""
        return f"""
DEMAND LETTER

{datetime.now().strftime('%B %d, %Y')}

{demand_info.get('recipient', 'Recipient Name')}

RE: DEMAND FOR PAYMENT

Dear {demand_info.get('recipient', 'Recipient')}:

This letter constitutes demand for payment of ${demand_info.get('amount', 'TBD')} 
owed pursuant to {demand_info.get('basis', '[contract/agreement/obligation]')}.

The following facts support this demand:

{demand_info.get('facts', '[Factual basis]')}

You are hereby demanded to pay the full amount within {demand_info.get('timeframe', '30 days')} 
of receipt of this letter. Failure to comply will result in legal action.

Respectfully,

_____________________________
{demand_info.get('sender', 'Sender Name')}
"""
    
    # ==================== PRESENTATION TEMPLATES ====================
    
    def _legal_brief_presentation(self, brief_info: Dict) -> str:
        """Legal brief presentation structure"""
        return f"""
LEGAL BRIEF PRESENTATION
{brief_info.get('case_name', 'Case Name')}

SLIDE 1: TITLE SLIDE
- Case: {brief_info.get('case_name', 'TBD')}
- Court: {brief_info.get('court', 'TBD')}
- Date: {datetime.now().strftime('%B %d, %Y')}

SLIDE 2: FACTS
- {brief_info.get('fact_1', 'Fact 1')}
- {brief_info.get('fact_2', 'Fact 2')}

SLIDE 3: LEGAL ISSUES
- Issue 1: {brief_info.get('issue_1', 'TBD')}
- Issue 2: {brief_info.get('issue_2', 'TBD')}

SLIDE 4: APPLICABLE LAW
- Statutes: {brief_info.get('statutes', 'TBD')}
- Precedent: {brief_info.get('precedent', 'TBD')}

SLIDE 5: ARGUMENT
{brief_info.get('argument', '[Main legal argument]')}

SLIDE 6: CONCLUSION & RELIEF SOUGHT
{brief_info.get('conclusion', '[Requested relief]')}
"""
    
    def _case_analysis_presentation(self, analysis_info: Dict) -> str:
        """Case analysis presentation"""
        return f"""
CASE ANALYSIS PRESENTATION
{analysis_info.get('title', 'Case Analysis')}

Overview:
{analysis_info.get('overview', '[Case overview]')}

Key Issues:
{analysis_info.get('issues', '[Key legal issues]')}

Strengths:
{analysis_info.get('strengths', '[Case strengths]')}

Weaknesses:
{analysis_info.get('weaknesses', '[Case weaknesses]')}

Strategy:
{analysis_info.get('strategy', '[Recommended strategy]')}
"""
    
    def _evidence_summary_presentation(self, evidence_info: Dict) -> str:
        """Evidence summary presentation"""
        return f"""
EVIDENCE SUMMARY
{evidence_info.get('case_name', 'Case Name')}

Documentary Evidence:
{evidence_info.get('documents', '[List documents]')}

Physical Evidence:
{evidence_info.get('physical', '[List physical evidence]')}

Testimonial Evidence:
{evidence_info.get('testimony', '[List witnesses]')}

Timeline:
{evidence_info.get('timeline', '[Key timeline events]')}
"""
    
    def _settlement_presentation(self, settlement_info: Dict) -> str:
        """Settlement proposal presentation"""
        return f"""
SETTLEMENT PROPOSAL PRESENTATION

Claim: {settlement_info.get('claim', 'TBD')}
Proposed Amount: ${settlement_info.get('amount', 'TBD')}
Proposed Terms: {settlement_info.get('terms', '[Terms]')}

Rationale:
{settlement_info.get('rationale', '[Rationale for amount]')}

Timeline:
{settlement_info.get('timeline', '[Proposed timeline]')}
"""
    
    # ==================== DOCUMENT GENERATION ====================
    
    def create_document(self, doc_type: str, content_info: Dict) -> Dict:
        """Create and save a document from template"""
        if doc_type not in self.legal_templates:
            return {
                'success': False,
                'error': f'Unknown document type: {doc_type}',
                'available_types': list(self.legal_templates.keys())
            }
        
        try:
            template_func = self.legal_templates[doc_type]
            content = template_func(content_info)
            
            # Generate filename
            filename = f"{doc_type}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.txt"
            filepath = os.path.join(self.docs_dir, filename)
            
            # Save document
            with open(filepath, 'w') as f:
                f.write(content)
            
            return {
                'success': True,
                'document_type': doc_type,
                'filename': filename,
                'filepath': filepath,
                'created_at': datetime.now().isoformat(),
                'preview': content[:500] + '...' if len(content) > 500 else content,
                'file_size': len(content),
                'ready_for_download': True
            }
        except Exception as e:
            return {'success': False, 'error': str(e)}
    
    def create_presentation(self, presentation_type: str, content_info: Dict) -> Dict:
        """Create presentation from template"""
        if presentation_type not in self.presentation_templates:
            return {
                'success': False,
                'error': f'Unknown presentation type: {presentation_type}',
                'available_types': list(self.presentation_templates.keys())
            }
        
        try:
            template_func = self.presentation_templates[presentation_type]
            content = template_func(content_info)
            
            filename = f"{presentation_type}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.txt"
            filepath = os.path.join(self.presentations_dir, filename)
            
            with open(filepath, 'w') as f:
                f.write(content)
            
            return {
                'success': True,
                'presentation_type': presentation_type,
                'filename': filename,
                'filepath': filepath,
                'created_at': datetime.now().isoformat(),
                'slides': content.count('SLIDE'),
                'ready_for_export': True
            }
        except Exception as e:
            return {'success': False, 'error': str(e)}
    
    def get_available_documents(self) -> Dict:
        """Get list of all available document templates"""
        return {
            'legal_documents': list(self.legal_templates.keys()),
            'presentations': list(self.presentation_templates.keys()),
            'total_available': len(self.legal_templates) + len(self.presentation_templates)
        }

document_management_service = DocumentManagementService()
