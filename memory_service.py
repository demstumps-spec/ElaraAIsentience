import re
import json
from datetime import datetime
from database import get_db, UserMemory, ConversationHistory

class MemoryService:
    """Intelligent memory system for Elara to remember and recall user context"""
    
    MEMORY_CATEGORIES = {
        'personal': ['name', 'birthday', 'age', 'location', 'family', 'pet'],
        'preferences': ['favorite', 'like', 'dislike', 'prefer', 'enjoy', 'hate', 'love'],
        'relationships': ['friend', 'partner', 'spouse', 'mother', 'father', 'sibling', 'colleague'],
        'goals': ['want', 'goal', 'dream', 'plan', 'aspire', 'hope', 'working on'],
        'events': ['happened', 'occurred', 'experienced', 'went to', 'attended'],
        'knowledge': ['learned', 'studied', 'know about', 'understand'],
        'important': ['remember', 'dont forget', 'important', 'critical', 'essential']
    }
    
    @staticmethod
    def detect_memory_intent(message):
        """Detect if user wants Elara to remember something"""
        remember_patterns = [
            r"remember\s+(this|that)?:?\s*(.+)",
            r"(don't|dont)\s+forget\s+(.+)",
            r"keep\s+in\s+mind\s+(.+)",
            r"make\s+a\s+note\s+(.+)",
            r"store\s+this\s+(.+)"
        ]
        
        message_lower = message.lower().strip()
        
        for pattern in remember_patterns:
            match = re.search(pattern, message_lower, re.IGNORECASE)
            if match:
                content = match.groups()[-1].strip()
                return True, content
        
        return False, None
    
    @staticmethod
    def categorize_memory(content):
        """Automatically categorize memory based on content"""
        content_lower = content.lower()
        
        for category, keywords in MemoryService.MEMORY_CATEGORIES.items():
            for keyword in keywords:
                if keyword in content_lower:
                    return category
        
        return 'general'
    
    @staticmethod
    def extract_key_value(content):
        """Extract key-value pairs from memory content"""
        patterns = [
            (r"my\s+(\w+)\s+is\s+(.+)", lambda m: (m.group(1), m.group(2))),
            (r"i\s+(like|love|prefer|enjoy)\s+(.+)", lambda m: (m.group(1), m.group(2))),
            (r"i\s+am\s+(.+)", lambda m: ('identity', m.group(1))),
            (r"(.+)\s+is\s+important", lambda m: (m.group(1), 'important')),
        ]
        
        for pattern, extractor in patterns:
            match = re.search(pattern, content.lower())
            if match:
                return extractor(match)
        
        return ('general_fact', content)
    
    @staticmethod
    def store_memory(user_id, content, category=None, importance=5):
        """Store a memory for the user"""
        try:
            with get_db() as db:
                if not category:
                    category = MemoryService.categorize_memory(content)
                
                key, value = MemoryService.extract_key_value(content)
                
                memory = UserMemory(
                    user_id=user_id,
                    category=category,
                    memory_key=key,
                    memory_value=value,
                    importance=importance,
                    context=content,
                    created_at=datetime.utcnow()
                )
                
                db.add(memory)
                db.commit()
                
                return {
                    'success': True,
                    'memory_id': memory.id,
                    'category': category,
                    'message': f'Stored in {category} memories'
                }
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }
    
    @staticmethod
    def recall_memories(user_id, query=None, category=None, limit=10):
        """Recall relevant memories for the user"""
        try:
            with get_db() as db:
                query_obj = db.query(UserMemory).filter(UserMemory.user_id == user_id)
                
                if category:
                    query_obj = query_obj.filter(UserMemory.category == category)
                
                if query:
                    search_term = f"%{query.lower()}%"
                    query_obj = query_obj.filter(
                        (UserMemory.memory_value.ilike(search_term)) |
                        (UserMemory.context.ilike(search_term)) |
                        (UserMemory.memory_key.ilike(search_term))
                    )
                
                memories = query_obj.order_by(
                    UserMemory.importance.desc(),
                    UserMemory.created_at.desc()
                ).limit(limit).all()
                
                for memory in memories:
                    memory.last_accessed = datetime.utcnow()
                    memory.access_count += 1
                
                db.commit()
                
                return [{
                    'id': m.id,
                    'category': m.category,
                    'key': m.memory_key,
                    'value': m.memory_value,
                    'context': m.context,
                    'importance': m.importance,
                    'created_at': m.created_at.isoformat(),
                    'access_count': m.access_count
                } for m in memories]
        except Exception as e:
            return []
    
    @staticmethod
    def get_relevant_context(user_id, current_message, max_memories=3):
        """Get relevant memories based on current conversation context"""
        try:
            message_lower = current_message.lower()
            keywords = [word for word in message_lower.split() if len(word) > 3]
            
            all_memories = []
            
            for keyword in keywords[:5]:
                memories = MemoryService.recall_memories(user_id, query=keyword, limit=2)
                all_memories.extend(memories)
            
            seen_ids = set()
            unique_memories = []
            for mem in all_memories:
                if mem['id'] not in seen_ids:
                    seen_ids.add(mem['id'])
                    unique_memories.append(mem)
            
            unique_memories.sort(key=lambda x: (x['importance'], x['access_count']), reverse=True)
            
            return unique_memories[:max_memories]
        except Exception as e:
            return []
    
    @staticmethod
    def store_conversation(user_id, role, content, session_id=None):
        """Store conversation history"""
        try:
            with get_db() as db:
                is_memory, memory_content = MemoryService.detect_memory_intent(content)
                
                conversation = ConversationHistory(
                    user_id=user_id,
                    session_id=session_id,
                    role=role,
                    content=content,
                    has_memory=is_memory,
                    memory_extracted=memory_content if is_memory else None,
                    timestamp=datetime.utcnow()
                )
                
                db.add(conversation)
                db.commit()
                
                if is_memory and role == 'user':
                    MemoryService.store_memory(user_id, memory_content, importance=8)
                
                return conversation.id
        except Exception as e:
            return None
    
    @staticmethod
    def get_conversation_history(user_id, limit=50):
        """Get recent conversation history"""
        try:
            with get_db() as db:
                conversations = db.query(ConversationHistory).filter(
                    ConversationHistory.user_id == user_id
                ).order_by(
                    ConversationHistory.timestamp.desc()
                ).limit(limit).all()
                
                return [{
                    'id': c.id,
                    'role': c.role,
                    'content': c.content,
                    'timestamp': c.timestamp.isoformat(),
                    'has_memory': c.has_memory
                } for c in reversed(conversations)]
        except Exception as e:
            return []
    
    @staticmethod
    def get_all_memories_by_category(user_id):
        """Get all memories organized by category"""
        try:
            with get_db() as db:
                memories = db.query(UserMemory).filter(
                    UserMemory.user_id == user_id
                ).order_by(
                    UserMemory.category,
                    UserMemory.importance.desc()
                ).all()
                
                categorized = {}
                for memory in memories:
                    cat = memory.category
                    if cat not in categorized:
                        categorized[cat] = []
                    
                    categorized[cat].append({
                        'id': memory.id,
                        'key': memory.memory_key,
                        'value': memory.memory_value,
                        'context': memory.context,
                        'importance': memory.importance,
                        'created_at': memory.created_at.isoformat(),
                        'access_count': memory.access_count
                    })
                
                return categorized
        except Exception as e:
            return {}
