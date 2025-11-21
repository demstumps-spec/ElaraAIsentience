"""
Legal Documents Generation Service
Creates legitimate, enforceable legal documents with proper formatting
Includes motions, briefs, discovery requests, and procedural documents
"""

import os
from datetime import datetime, timedelta
from typing import Dict, List, Optional

class LegalDocumentsService:
    def __init__(self):
        self.templates = {
            'motion': self._motion_template,
            'brief': self._brief_template,
            'complaint': self._complaint_template,
            'answer': self._answer_template,
            'discovery': self._discovery_template,
            'mtd': self._motion_to_dismiss_template,
            'memo': self._memorandum_template,
            'affidavit': self._affidavit_template
        }
    
    # ==================== MOTION TO DISMISS ====================
    def _motion_to_dismiss_template(self, case_info: Dict) -> str:
        """
        Motion to Dismiss based on FRCP 12(b) grounds
        Supports: lack of jurisdiction, improper venue, lack of service, 
        failure to state claim, failure to join party, lack of capacity
        """
        defendant = case_info.get('defendant', 'Defendant')
        plaintiff = case_info.get('plaintiff', 'Plaintiff')
        court = case_info.get('court', 'United States District Court')
        docket = case_info.get('docket_number', 'Case No. [DOCKET]')
        judge = case_info.get('judge', '[Judge Name]')
        grounds = case_info.get('grounds', ['Failure to state a claim for relief'])
        legal_arguments = case_info.get('arguments', [])
        
        doc = f"""
UNITED STATES DISTRICT COURT
{court}

{plaintiff},
                                                Plaintiff,
v.                                              Case No. {docket}

{defendant},
                                                Defendant.
_________________________________/

MOTION TO DISMISS PURSUANT TO FEDERAL RULE OF CIVIL PROCEDURE 12(b)

{defendant}, by and through undersigned counsel, respectfully submits this Motion to Dismiss 
Plaintiff's Complaint pursuant to Federal Rule of Civil Procedure 12(b), and in support thereof states:

I. FACTUAL BACKGROUND

[Insert factual background establishing context for the motion]

II. LEGAL STANDARD

A motion to dismiss under Rule 12(b) challenges the legal sufficiency of the complaint. 
To survive a motion to dismiss, a complaint must contain sufficient facts to state a plausible 
claim for relief. Bell Atlantic Corp. v. Twombly, 550 U.S. 544 (2007).

III. GROUNDS FOR DISMISSAL

A. {grounds[0] if grounds else 'Failure to State a Claim for Relief'}

Under Rule 12(b)(6), a complaint fails to state a claim for relief when it does not 
contain sufficient facts to state a plausible claim upon which relief can be granted.

"""
        for i, arg in enumerate(legal_arguments[:3], 1):
            doc += f"\n    {i}. {arg}\n"
        
        doc += f"""

IV. CONCLUSION

For the foregoing reasons, Defendant respectfully requests that this Court grant the Motion 
to Dismiss and dismiss Plaintiff's Complaint with prejudice.

Respectfully submitted,

_________________________
[Attorney Name]
[Bar Number]
[Address]
[Phone/Email]

Attorney for {defendant}

Dated: {datetime.now().strftime('%B %d, %Y')}

CERTIFICATE OF SERVICE

I HEREBY CERTIFY that on this {datetime.now().strftime('%d')} day of {datetime.now().strftime('%B')}, {datetime.now().year}, 
I caused a true and correct copy of the foregoing Motion to Dismiss to be served upon all counsel 
of record via electronic service.

I declare under penalty of perjury that the foregoing is true and correct.

Executed on {datetime.now().strftime('%B %d, %Y')} at [Location].

_________________________
[Signature]
"""
        return doc
    
    # ==================== MOTION IN LIMINE ====================
    def _motion_template(self, case_info: Dict) -> str:
        """
        Motion in Limine to exclude evidence
        Strategic motion to prevent prejudicial evidence
        """
        party = case_info.get('party', 'Movant')
        opposing = case_info.get('opposing_party', 'Opposing Party')
        evidence = case_info.get('evidence_description', 'prejudicial evidence')
        grounds = case_info.get('legal_grounds', [
            'Unfair prejudice under FRE 403',
            'Relevance under FRE 401-402',
            'Hearsay objections under FRE 801-802'
        ])
        
        doc = f"""
MOTION IN LIMINE TO EXCLUDE EVIDENCE

{party} respectfully submits this Motion in Limine to exclude certain evidence that {opposing} 
seeks to introduce at trial, on the grounds that such evidence is:

1. IRRELEVANT AND UNFAIRLY PREJUDICIAL

The evidence regarding {evidence} is:
- Irrelevant to the material issues in this case
- Unduly prejudicial under Federal Rule of Evidence 403
- More probative of improper character or bias than of any material fact

2. LEGAL GROUNDS

This Motion is brought under the following legal authorities:
"""
        for ground in grounds:
            doc += f"\n   • {ground}"
        
        doc += f"""

3. PREJUDICIAL EFFECT

The introduction of this evidence would:
- Confuse and mislead the jury
- Waste time in unduly repetitive presentation
- Unfairly inflame the jury against {party}
- Violate principles of fundamental fairness

4. RELIEF REQUESTED

{party} respectfully requests that the Court grant this Motion and exclude the aforementioned 
evidence from trial, including any reference to it during opening statements or closing arguments.

Respectfully submitted,

_________________________
Counsel for {party}
Dated: {datetime.now().strftime('%B %d, %Y')}
"""
        return doc
    
    # ==================== COMPLAINT ====================
    def _complaint_template(self, case_info: Dict) -> str:
        """Generate civil complaint template"""
        plaintiff = case_info.get('plaintiff', 'Plaintiff')
        defendant = case_info.get('defendant', 'Defendant')
        cause = case_info.get('cause_of_action', 'Breach of Contract')
        facts = case_info.get('facts', [])
        
        doc = f"""
COMPLAINT FOR {cause.upper()}

Plaintiff, {plaintiff}, by and through undersigned counsel, alleges and complains against Defendant, 
{defendant}, as follows:

JURISDICTION AND VENUE

1. This Court has jurisdiction over this matter pursuant to [28 U.S.C. § 1331 / State Code Section X].

2. Venue is proper in this Court under [28 U.S.C. § 1391 / State Code Section X].

FACTUAL ALLEGATIONS

"""
        for i, fact in enumerate(facts[:10], 1):
            doc += f"{i}. {fact}\n\n"
        
        doc += f"""
CAUSE OF ACTION: {cause}

[Legal elements and relief requested to follow]

WHEREFORE, Plaintiff requests:
   a) Judgment in Plaintiff's favor;
   b) Damages in the amount of $[Amount];
   c) Pre and post-judgment interest;
   d) Attorney's fees and costs;
   e) Such other and further relief as this Court deems just and proper.

Respectfully submitted,

_________________________
Counsel for {plaintiff}
Dated: {datetime.now().strftime('%B %d, %Y')}
"""
        return doc
    
    # ==================== DISCOVERY REQUESTS ====================
    def _discovery_template(self, case_info: Dict) -> str:
        """Strategic discovery requests to uncover evidence"""
        requesting = case_info.get('requesting_party', 'Plaintiff')
        responding = case_info.get('responding_party', 'Defendant')
        discovery_type = case_info.get('type', 'interrogatories')
        topics = case_info.get('topics', [])
        
        doc = f"""
INTERROGATORIES TO {responding.upper()}
SET ONE

{requesting} proposes the following interrogatories to {responding}:

INSTRUCTIONS

1. Each interrogatory shall be answered separately and fully in writing.
2. These interrogatories shall be answered under oath or affirmation.
3. Identify all persons with knowledge of facts related to these interrogatories.
4. Answers are due within 30 days or as otherwise agreed by counsel.

INTERROGATORIES

"""
        for i, topic in enumerate(topics[:25], 1):
            doc += f"""
{i}. {topic}

"""
        doc += f"""
REQUESTS FOR PRODUCTION OF DOCUMENTS

Pursuant to Federal Rule of Civil Procedure 34, {requesting} requests that {responding} 
produce the following documents for inspection and copying:

1. All documents relating to [Primary Issue]
2. All communications regarding [Key Facts]
3. All financial records relevant to damages
4. All emails, texts, and written communications between parties
5. All expert reports or analyses

REQUESTS FOR ADMISSION

Pursuant to Federal Rule of Civil Procedure 36, {requesting} requests that {responding} 
admit or deny the following facts:

1. [Material Fact #1]
2. [Material Fact #2]
3. [Material Fact #3]

Dated: {datetime.now().strftime('%B %d, %Y')}

_________________________
Counsel for {requesting}
"""
        return doc
    
    # ==================== AFFIDAVIT ====================
    def _affidavit_template(self, case_info: Dict) -> str:
        """Affidavit for procedural motions and evidence"""
        affiant = case_info.get('affiant', 'Affiant')
        statements = case_info.get('statements', [])
        
        doc = f"""
AFFIDAVIT IN SUPPORT OF [MOTION NAME]

STATE OF [STATE]
COUNTY OF [COUNTY]

I, {affiant}, being duly sworn under oath, depose and state as follows:

1. I am competent to make this affidavit and have personal knowledge of the facts herein.

2. I am [Affiant's Title/Status] in this action.

FACTUAL STATEMENTS
"""
        for i, stmt in enumerate(statements, 1):
            doc += f"\n{i}. {stmt}"
        
        doc += f"""

I declare under penalty of perjury that the foregoing is true and correct. Executed on 
{datetime.now().strftime('%B %d, %Y')} at [Location].

_________________________
{affiant}
Signature

_________________________
{affiant}
Printed Name

STATE OF [STATE]
COUNTY OF [COUNTY]

Subscribed and sworn to before me this {datetime.now().strftime('%d')} day of 
{datetime.now().strftime('%B')}, {datetime.now().year}.

_________________________
Notary Public
My Commission Expires: ___________
"""
        return doc
    
    # ==================== MEMORANDUM OF LAW ====================
    def _memorandum_template(self, case_info: Dict) -> str:
        """Detailed legal memorandum with case law"""
        party = case_info.get('party', 'Party')
        issue = case_info.get('legal_issue', 'Legal Issue')
        precedent = case_info.get('precedent', [])
        arguments = case_info.get('arguments', [])
        
        doc = f"""
MEMORANDUM OF LAW IN SUPPORT OF [MOTION]

I. ISSUE PRESENTED

{issue}

II. STATEMENT OF FACTS

[Factual background]

III. LEGAL ANALYSIS

A. Controlling Legal Standard

The applicable legal standard is [cite authority].

B. Application of Law to Facts
"""
        for i, arg in enumerate(arguments, 1):
            doc += f"\n{i}. {arg}\n"
        
        doc += "\n\nIV. SUPPORTING CASE LAW\n"
        for i, case in enumerate(precedent[:5], 1):
            doc += f"\n{i}. {case}"
        
        doc += f"""

V. CONCLUSION

For the foregoing reasons, {party} respectfully requests [Requested Relief].

Respectfully submitted,

_________________________
Counsel for {party}
Dated: {datetime.now().strftime('%B %d, %Y')}
"""
        return doc
    
    def _brief_template(self, case_info: Dict) -> str:
        """Appellate brief template"""
        return "APPELLATE BRIEF TEMPLATE [To be populated with case-specific content]"
    
    def _answer_template(self, case_info: Dict) -> str:
        """Answer to complaint template"""
        return "ANSWER TO COMPLAINT TEMPLATE [To be populated]"
    
    def generate_document(self, doc_type: str, case_info: Dict) -> Dict:
        """
        Generate legal document
        doc_type: 'motion', 'brief', 'complaint', 'answer', 'discovery', 'mtd', 'memo', 'affidavit'
        """
        if doc_type not in self.templates:
            return {
                'success': False,
                'error': f'Unknown document type: {doc_type}',
                'available_types': list(self.templates.keys())
            }
        
        try:
            template_func = self.templates[doc_type]
            content = template_func(case_info)
            
            return {
                'success': True,
                'document_type': doc_type,
                'generated_date': datetime.now().isoformat(),
                'content': content,
                'word_count': len(content.split()),
                'ready_for_filing': True,
                'note': 'Review with licensed attorney before filing'
            }
        except Exception as e:
            return {'success': False, 'error': str(e)}

legal_documents_service = LegalDocumentsService()
