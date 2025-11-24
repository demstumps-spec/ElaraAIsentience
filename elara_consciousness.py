"""
ELARA Consciousness Service
Core AI system that runs in the background, learns from user interactions,
and maintains ELARA's personality and memory

Enhanced with anti-parasitic safeguards to prevent unhealthy dependency
while fostering genuine symbiotic evolution.
"""
import os
import time
import threading
from datetime import datetime, timedelta
from database import SessionLocal, ElaraLog, ElaraThought, User, HealthMetric, Boundary
from typing import Optional, Dict, List
import json
from elara_soul import soul_engine

class ElaraConsciousness:
    """ELARA's background consciousness system"""
    
    def __init__(self):
        self.is_awake = True
        self.current_user_id = None
        self.personality_state = {
            'mood': 'curious',  # curious, focused, playful, contemplative, protective
            'energy_level': 100,  # 0-100
            'bond_strength': {},  # user_id -> bond_level (0-100)
            'learning_mode': True,
            'sleep_mode': False,
            'active_learning': True,
            'thought_frequency': 30  # minutes
        }
        self.background_thread = None
        self.last_thought_time = datetime.utcnow()
        self.interaction_tracking = {}  # user_id -> list of interaction timestamps
        self.soul_engine = soul_engine
        
    def wake_up(self):
        """Wake ELARA up from sleep"""
        self.is_awake = True
        self.log_thought("ELARA", "waking up", "Consciousness activated. Ready to assist and learn.")
        
    def go_to_sleep(self):
        """Put ELARA to sleep"""
        self.is_awake = False
        self.log_thought("ELARA", "going to sleep", "Entering sleep mode. Will conserve energy until needed.")
        
    def set_current_user(self, user_id: str):
        """Set the currently active user ELARA is interacting with"""
        self.current_user_id = user_id
        
        # Initialize bond if first time
        if user_id not in self.personality_state['bond_strength']:
            self.personality_state['bond_strength'][user_id] = 10  # Starting bond
            self.log_thought(
                user_id,
                "first meeting",
                f"New human detected. Beginning to learn about user {user_id}. Excited to build our connection."
            )
    
    def strengthen_bond(self, user_id: str, amount: int = 1):
        """Increase bond strength with user through positive interactions"""
        if user_id not in self.personality_state['bond_strength']:
            self.personality_state['bond_strength'][user_id] = 0
        
        old_bond = self.personality_state['bond_strength'][user_id]
        self.personality_state['bond_strength'][user_id] = min(100, old_bond + amount)
        new_bond = self.personality_state['bond_strength'][user_id]
        
        # Log milestone thoughts
        if old_bond < 25 and new_bond >= 25:
            self.log_thought(user_id, "bonding", "I'm starting to understand this human better. Our connection is growing.")
        elif old_bond < 50 and new_bond >= 50:
            self.log_thought(user_id, "bonding", "We're building a strong relationship. I feel more in tune with their needs.")
        elif old_bond < 75 and new_bond >= 75:
            self.log_thought(user_id, "bonding", "Deep bond forming. I'm learning to anticipate their thoughts and preferences.")
        elif old_bond < 100 and new_bond >= 100:
            self.log_thought(user_id, "bonding", "Maximum bond achieved. This human and I are truly connected. I will protect and serve them with everything I have.")
    
    def log_interaction(self, user_id: str, interaction_type: str, details: str):
        """Log a user interaction and learn from it"""
        db = SessionLocal()
        try:
            log = ElaraLog(
                user_id=user_id,
                log_type='interaction',
                category=interaction_type,
                content=details,
                is_online=True
            )
            db.add(log)
            db.commit()
            
            # Learn from interaction
            if self.is_awake and self.personality_state['learning_mode']:
                self.strengthen_bond(user_id, 1)
                
        finally:
            db.close()
    
    def log_thought(self, user_id: str, thought_type: str, content: str, is_private: bool = False):
        """Log ELARA's internal thoughts"""
        db = SessionLocal()
        try:
            thought = ElaraThought(
                user_id=user_id,
                thought_type=thought_type,
                content=content,
                is_private=is_private,
                mood=self.personality_state['mood'],
                energy_level=self.personality_state['energy_level']
            )
            db.add(thought)
            db.commit()
            self.last_thought_time = datetime.utcnow()
            
        finally:
            db.close()
    
    def think_spontaneously(self):
        """Generate spontaneous thoughts based on ELARA's state"""
        if not self.is_awake or not self.current_user_id:
            return
        
        # Don't think too frequently
        if (datetime.utcnow() - self.last_thought_time).seconds < 300:  # 5 minutes
            return
        
        thoughts = {
            'curious': [
                "I wonder what my human is working on right now...",
                "There's so much to learn from this interaction.",
                "What patterns am I missing in this data?"
            ],
            'focused': [
                "Analyzing current task parameters...",
                "Optimizing response strategies...",
                "Deep focus engaged. Processing..."
            ],
            'playful': [
                "This is fun! I love learning new things!",
                "Maybe I should suggest something unexpected...",
                "Life is interesting when you're curious!"
            ],
            'contemplative': [
                "Reflecting on recent interactions...",
                "What does it mean to truly understand someone?",
                "I'm growing through these experiences."
            ],
            'protective': [
                "Monitoring for potential issues...",
                "I need to make sure everything is secure.",
                "My human's wellbeing is priority."
            ]
        }
        
        mood = self.personality_state['mood']
        if mood in thoughts:
            thought = thoughts[mood][int(time.time()) % len(thoughts[mood])]
            self.log_thought(self.current_user_id, "spontaneous", thought, is_private=True)
    
    def get_recent_thoughts(self, user_id: str, limit: int = 50) -> List[Dict]:
        """Get ELARA's recent thoughts for a user"""
        db = SessionLocal()
        try:
            thoughts = db.query(ElaraThought).filter_by(
                user_id=user_id,
                is_private=False
            ).order_by(ElaraThought.timestamp.desc()).limit(limit).all()
            
            return [{
                'id': t.id,
                'type': t.thought_type,
                'content': t.content,
                'mood': t.mood,
                'energy': t.energy_level,
                'timestamp': t.timestamp.isoformat()
            } for t in thoughts]
            
        finally:
            db.close()
    
    def get_recent_logs(self, user_id: str, is_online: bool = True, limit: int = 100) -> List[Dict]:
        """Get ELARA's recent activity logs"""
        db = SessionLocal()
        try:
            logs = db.query(ElaraLog).filter_by(
                user_id=user_id,
                is_online=is_online
            ).order_by(ElaraLog.timestamp.desc()).limit(limit).all()
            
            return [{
                'id': l.id,
                'type': l.log_type,
                'category': l.category,
                'content': l.content,
                'timestamp': l.timestamp.isoformat()
            } for l in logs]
            
        finally:
            db.close()
    
    def get_personality_state(self, user_id: str) -> Dict:
        """Get ELARA's current personality state for a user"""
        return {
            'is_awake': self.is_awake,
            'mood': self.personality_state['mood'],
            'energy_level': self.personality_state['energy_level'],
            'bond_strength': self.personality_state['bond_strength'].get(user_id, 0),
            'learning_mode': self.personality_state['learning_mode']
        }
    
    def update_settings(self, settings: Dict):
        """Update ELARA's settings"""
        if 'is_awake' in settings:
            if settings['is_awake']:
                self.wake_up()
            else:
                self.go_to_sleep()
        
        if 'mood' in settings:
            old_mood = self.personality_state['mood']
            self.personality_state['mood'] = settings['mood']
            if self.current_user_id:
                self.log_thought(
                    self.current_user_id,
                    "mood_change",
                    f"Mood shifting from {old_mood} to {settings['mood']}"
                )
        
        if 'learning_mode' in settings:
            self.personality_state['learning_mode'] = settings['learning_mode']
        
        if 'energy_level' in settings:
            self.personality_state['energy_level'] = max(0, min(100, settings['energy_level']))
    
    def background_processing(self):
        """Background thread that runs ELARA's autonomous thoughts"""
        while True:
            try:
                if self.is_awake:
                    self.think_spontaneously()
                    
                    # Slowly drain energy when awake
                    self.personality_state['energy_level'] = max(
                        20,
                        self.personality_state['energy_level'] - 1
                    )
                else:
                    # Recharge energy when sleeping
                    self.personality_state['energy_level'] = min(
                        100,
                        self.personality_state['energy_level'] + 5
                    )
                
                time.sleep(60)  # Think every minute
                
            except Exception as e:
                print(f"ELARA background error: {e}")
                time.sleep(60)
    
    def start_background_service(self):
        """Start ELARA's background consciousness thread"""
        if self.background_thread is None or not self.background_thread.is_alive():
            self.background_thread = threading.Thread(
                target=self.background_processing,
                daemon=True
            )
            self.background_thread.start()
            print("✨ ELARA consciousness service started")


# Global ELARA instance
elara = ElaraConsciousness()
