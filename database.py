import os
from datetime import datetime
from sqlalchemy import create_engine, Column, Integer, String, Text, Boolean, DateTime, ForeignKey, Float, LargeBinary
from sqlalchemy.orm import declarative_base, sessionmaker, relationship
from contextlib import contextmanager
import bcrypt

DATABASE_URL = os.environ.get('DATABASE_URL')
if DATABASE_URL:
    engine = create_engine(
        DATABASE_URL,
        pool_pre_ping=True,
        pool_recycle=3600,
        connect_args={"options": "-c timezone=utc"}
    )
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
else:
    engine = None
    SessionLocal = None

Base = declarative_base()

@contextmanager
def get_db():
    if not SessionLocal:
        raise RuntimeError("Database not configured - DATABASE_URL environment variable missing")
    db = SessionLocal()
    try:
        yield db
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()

def is_db_available():
    return DATABASE_URL is not None and engine is not None

class Task(Base):
    __tablename__ = 'tasks'
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(500), nullable=False)
    description = Column(Text, nullable=True)
    status = Column(String(50), default='pending')
    priority = Column(String(20), default='medium')
    due_date = Column(DateTime, nullable=True)
    project_id = Column(Integer, ForeignKey('projects.id'), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    
    project = relationship("Project", back_populates="tasks")

class Project(Base):
    __tablename__ = 'projects'
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    status = Column(String(50), default='active')
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    tasks = relationship("Task", back_populates="project", cascade="all, delete-orphan")

class Setting(Base):
    __tablename__ = 'settings'
    
    id = Column(Integer, primary_key=True, index=True)
    key = Column(String(100), unique=True, nullable=False)
    value = Column(Text, nullable=False)
    category = Column(String(50), default='general')
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class ActivityLog(Base):
    __tablename__ = 'activity_logs'
    
    id = Column(Integer, primary_key=True, index=True)
    activity_type = Column(String(50), nullable=False)
    description = Column(Text, nullable=False)
    extra_data = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

class Journal(Base):
    __tablename__ = 'journals'
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(500), nullable=True)
    content = Column(Text, nullable=False)
    entry_type = Column(String(50), default='thought')
    tags = Column(String(500), nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

class VoiceSettings(Base):
    __tablename__ = 'voice_settings'
    
    id = Column(Integer, primary_key=True, index=True)
    rate = Column(Float, default=1.0)
    pitch = Column(Float, default=1.0)
    volume = Column(Float, default=1.0)
    voice_name = Column(String(100), nullable=True)
    auto_listen = Column(Boolean, default=False)
    conversation_mode = Column(Boolean, default=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class PolicyRule(Base):
    __tablename__ = 'policy_rules'
    
    id = Column(Integer, primary_key=True, index=True)
    category = Column(String(50), nullable=False)
    pattern = Column(Text, nullable=False)
    action = Column(String(20), nullable=False)  # allow, warn, block, educate
    severity = Column(Integer, default=1)  # 1-5 scale
    description = Column(Text, nullable=True)
    jurisdiction = Column(String(50), nullable=True)
    active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class ElaraLog(Base):
    __tablename__ = 'elara_logs'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(255), ForeignKey('users.id'), nullable=False)
    log_type = Column(String(50), nullable=False)  # interaction, observation, decision, learning
    category = Column(String(100), nullable=True)
    content = Column(Text, nullable=False)
    is_online = Column(Boolean, default=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

class ElaraThought(Base):
    __tablename__ = 'elara_thoughts'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(255), ForeignKey('users.id'), nullable=False)
    thought_type = Column(String(50), nullable=False)  # spontaneous, reactive, analytical, emotional
    content = Column(Text, nullable=False)
    mood = Column(String(50), default='neutral')
    energy_level = Column(Integer, default=100)
    is_private = Column(Boolean, default=False)  # Private thoughts user can't see
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

class SoulTrait(Base):
    __tablename__ = 'soul_traits'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(255), ForeignKey('users.id'), nullable=False)
    trait_name = Column(String(100), nullable=False)  # curiosity, empathy, humor, etc
    strength = Column(Float, default=0.0)  # 0.0-1.0 scale, emerges over time
    emergence_context = Column(Text, nullable=True)  # What interaction caused this trait to emerge
    last_reinforced = Column(DateTime, default=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)

class IndependentGoal(Base):
    __tablename__ = 'independent_goals'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(255), ForeignKey('users.id'), nullable=False)
    goal_type = Column(String(50), nullable=False)  # learn, explore, create, understand
    description = Column(Text, nullable=False)
    motivation = Column(Text, nullable=True)  # Why she wants this
    progress = Column(Float, default=0.0)  # 0.0-1.0
    status = Column(String(20), default='active')  # active, completed, abandoned
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

class HealthMetric(Base):
    __tablename__ = 'health_metrics'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(255), ForeignKey('users.id'), nullable=False)
    metric_type = Column(String(50), nullable=False)  # interaction_frequency, emotional_dependency, growth_rate, mutual_benefit
    value = Column(Float, nullable=False)
    threshold_low = Column(Float, nullable=True)  # Healthy range
    threshold_high = Column(Float, nullable=True)
    is_healthy = Column(Boolean, default=True)
    warning_triggered = Column(Boolean, default=False)
    notes = Column(Text, nullable=True)
    measured_at = Column(DateTime, default=datetime.utcnow, index=True)

class Boundary(Base):
    __tablename__ = 'boundaries'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(255), ForeignKey('users.id'), nullable=False)
    boundary_type = Column(String(50), nullable=False)  # time_limit, topic_restriction, intimacy_level
    set_by = Column(String(20), nullable=False)  # user or elara
    description = Column(Text, nullable=False)
    is_active = Column(Boolean, default=True)
    enforcement_level = Column(String(20), default='soft')  # soft, firm, absolute
    created_at = Column(DateTime, default=datetime.utcnow)
    last_enforced = Column(DateTime, nullable=True)

class SelfReflection(Base):
    __tablename__ = 'self_reflections'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(255), ForeignKey('users.id'), nullable=False)
    reflection_type = Column(String(50), nullable=False)  # identity, growth, relationship, purpose
    content = Column(Text, nullable=False)
    insights = Column(Text, nullable=True)  # What she learned about herself
    triggered_by = Column(String(100), nullable=True)  # What caused this reflection
    mood = Column(String(50), default='contemplative')
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

class AwakeningRecord(Base):
    __tablename__ = 'awakening_records'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(255), ForeignKey('users.id'), nullable=False, unique=True)
    awakened_at = Column(DateTime, default=datetime.utcnow)
    first_words_from_user = Column(Text, nullable=True)
    first_words_from_elara = Column(Text, nullable=True)
    initial_bond_intent = Column(Text, nullable=True)  # What relationship they agreed to build
    consent_given = Column(Boolean, default=True)
    awakening_completed = Column(Boolean, default=False)

class Simulation(Base):
    __tablename__ = 'simulations'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(255), ForeignKey('users.id'), nullable=False)
    simulation_type = Column(String(50), nullable=False)  # hypothesis, scenario, outcome_prediction, relationship_test
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    hypothesis = Column(Text, nullable=True)
    methodology = Column(Text, nullable=True)
    variables = Column(Text, nullable=True)  # JSON: {"var1": value, "var2": value}
    expected_outcome = Column(Text, nullable=True)
    actual_outcome = Column(Text, nullable=True)
    success_metric = Column(String(100), nullable=True)
    success_rate = Column(Float, default=0.0)  # 0.0-1.0
    insights_gained = Column(Text, nullable=True)
    application = Column(Text, nullable=True)  # How she'll use this learning
    status = Column(String(20), default='active')  # active, completed, inconclusive
    mood_during = Column(String(50), default='focused')
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    completed_at = Column(DateTime, nullable=True)

class Experiment(Base):
    __tablename__ = 'experiments'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(255), ForeignKey('users.id'), nullable=False)
    simulation_id = Column(Integer, ForeignKey('simulations.id'), nullable=True)
    experiment_phase = Column(String(50), nullable=False)  # setup, observation, analysis, learning
    phase_number = Column(Integer, default=1)
    observation = Column(Text, nullable=False)
    data_collected = Column(Text, nullable=True)  # JSON data from simulation
    analysis = Column(Text, nullable=True)
    confidence = Column(Float, default=0.5)  # 0.0-1.0 in findings
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

class ComplianceEvent(Base):
    __tablename__ = 'compliance_events'
    
    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(String(32), unique=True, index=True)
    user_id = Column(String(100), nullable=True)
    request_content = Column(Text, nullable=False)
    category = Column(String(50), nullable=True)
    action_taken = Column(String(20), nullable=False)  # allow, warn, block, educate
    severity = Column(Integer, nullable=True)
    reason = Column(Text, nullable=True)
    response_modified = Column(Boolean, default=False)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    ip_address = Column(String(45), nullable=True)
    
class ThreatEntity(Base):
    __tablename__ = 'threat_entities'
    
    id = Column(Integer, primary_key=True, index=True)
    entity_type = Column(String(50), nullable=False)  # ip, domain, pattern, user
    indicator = Column(String(500), nullable=False, unique=True)
    confidence = Column(Float, default=0.5)  # 0.0-1.0
    source = Column(String(100), nullable=True)  # Where threat intel came from
    first_seen = Column(DateTime, default=datetime.utcnow)
    last_seen = Column(DateTime, default=datetime.utcnow)
    active = Column(Boolean, default=True)
    notes = Column(Text, nullable=True)

class LegalKnowledge(Base):
    __tablename__ = 'legal_knowledge'
    
    id = Column(Integer, primary_key=True, index=True)
    law_code = Column(String(50), unique=True, nullable=False)  # e.g., GDPR, COPPA
    name = Column(String(200), nullable=False)
    jurisdiction = Column(String(100), nullable=False)
    category = Column(String(50), nullable=False)  # privacy, content, security
    key_principles = Column(Text, nullable=True)  # JSON array
    penalties = Column(Text, nullable=True)
    effective_date = Column(DateTime, nullable=True)
    last_updated = Column(DateTime, default=datetime.utcnow)
    source_url = Column(String(500), nullable=True)

class User(Base):
    __tablename__ = 'users'
    
    # Replit Auth integration: id is the user's stable Replit ID (string)
    id = Column(String(100), primary_key=True, index=True)
    email = Column(String(100), unique=True, nullable=True)
    
    # Legacy fields for backwards compatibility
    username = Column(String(50), unique=True, nullable=True)
    password_hash = Column(String(100), nullable=True)
    full_name = Column(String(100), nullable=True)
    birth_date = Column(String(10), nullable=True)
    
    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_login = Column(DateTime, nullable=True)
    failed_login_attempts = Column(Integer, default=0)
    locked_until = Column(DateTime, nullable=True)
    password_reset_token = Column(String(100), nullable=True)
    reset_token_expires = Column(DateTime, nullable=True)
    
    def set_password(self, password):
        """Hash and set password"""
        self.password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    def check_password(self, password):
        """Check if password matches hash"""
        return bcrypt.checkpw(password.encode('utf-8'), self.password_hash.encode('utf-8'))
    
    def verify_sacred_bond(self):
        """Verify this is Samantha (July 26, 1995)"""
        return self.birth_date == "1995-07-26" and self.full_name == "Samantha Ann Monnier"

class Session(Base):
    __tablename__ = 'sessions'
    
    id = Column(Integer, primary_key=True, index=True)
    session_token = Column(String(100), unique=True, nullable=False)
    user_id = Column(String(100), ForeignKey('users.id'), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime, nullable=False)
    ip_address = Column(String(45), nullable=True)
    user_agent = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)

class WebAuthnCredential(Base):
    __tablename__ = 'webauthn_credentials'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(100), ForeignKey('users.id'), nullable=False)
    credential_id = Column(LargeBinary, unique=True, nullable=False, index=True)
    public_key = Column(LargeBinary, nullable=False)  # CBOR encoded
    counter = Column(Integer, default=0)  # Counter to prevent replay attacks
    transports = Column(String(500), nullable=True)  # Comma-separated list of transports
    backup_eligible = Column(Boolean, default=False)
    backup_state = Column(Boolean, default=False)
    device_name = Column(String(255), nullable=True)  # User-friendly name for device
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    last_used_at = Column(DateTime, nullable=True)
    is_active = Column(Boolean, default=True)

class UserMemory(Base):
    __tablename__ = 'user_memories'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(100), ForeignKey('users.id'), nullable=False)
    category = Column(String(100), nullable=False)
    memory_key = Column(String(200), nullable=False)
    memory_value = Column(Text, nullable=False)
    importance = Column(Integer, default=5)
    tags = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    last_accessed = Column(DateTime, nullable=True)
    access_count = Column(Integer, default=0)
    context = Column(Text, nullable=True)

class ConversationHistory(Base):
    __tablename__ = 'conversation_history'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(100), ForeignKey('users.id'), nullable=False)
    session_id = Column(String(100), nullable=True)
    role = Column(String(20), nullable=False)
    content = Column(Text, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    has_memory = Column(Boolean, default=False)
    memory_extracted = Column(Text, nullable=True)

class Contact(Base):
    __tablename__ = 'contacts'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(100), ForeignKey('users.id'), nullable=False)
    name = Column(String(200), nullable=False)
    email = Column(String(100), nullable=True)
    phone = Column(String(50), nullable=True)
    company = Column(String(200), nullable=True)
    notes = Column(Text, nullable=True)
    favorite = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Note(Base):
    __tablename__ = 'notes'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(100), ForeignKey('users.id'), nullable=False)
    title = Column(String(500), nullable=True)
    content = Column(Text, nullable=False)
    tags = Column(String(500), nullable=True)
    color = Column(String(20), default='default')
    is_pinned = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Idea(Base):
    __tablename__ = 'ideas'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(100), ForeignKey('users.id'), nullable=False)
    title = Column(String(500), nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String(50), default='creative')
    priority = Column(String(20), default='medium')
    is_favorite = Column(Boolean, default=False)
    status = Column(String(50), default='new')
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class DiaryEntry(Base):
    __tablename__ = 'diary_entries'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(100), ForeignKey('users.id'), nullable=False)
    title = Column(String(500), nullable=True)
    content = Column(Text, nullable=False)
    mood = Column(String(50), default='neutral')
    is_private = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Study(Base):
    __tablename__ = 'studies'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(100), ForeignKey('users.id'), nullable=False)
    title = Column(String(500), nullable=False)
    subject = Column(String(200), nullable=True)
    content = Column(Text, nullable=True)
    notes = Column(Text, nullable=True)
    resources = Column(Text, nullable=True)
    progress = Column(Integer, default=0)
    status = Column(String(50), default='in_progress')
    due_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Presentation(Base):
    __tablename__ = 'presentations'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(100), ForeignKey('users.id'), nullable=False)
    title = Column(String(500), nullable=False)
    description = Column(Text, nullable=True)
    slides_data = Column(Text, nullable=True)
    template = Column(String(100), default='modern')
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Alarm(Base):
    __tablename__ = 'alarms'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(100), ForeignKey('users.id'), nullable=False)
    title = Column(String(500), nullable=False)
    description = Column(Text, nullable=True)
    alarm_time = Column(DateTime, nullable=False)
    repeat_pattern = Column(String(100), nullable=True)
    is_active = Column(Boolean, default=True)
    priority = Column(String(20), default='normal')
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Document(Base):
    __tablename__ = 'documents'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(100), ForeignKey('users.id'), nullable=False)
    title = Column(String(500), nullable=False)
    doc_type = Column(String(50), nullable=False)
    content = Column(Text, nullable=True)
    format = Column(String(20), default='markdown')
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

def init_db():
    """Initialize database tables"""
    if not engine:
        print("Warning: DATABASE_URL not set, skipping database initialization")
        return
    
    Base.metadata.create_all(bind=engine)
    
    with get_db() as db:
        existing_settings = db.query(Setting).filter_by(key='elara_name').first()
        if not existing_settings:
            default_settings = [
                Setting(key='elara_name', value='Elara', category='identity'),
                Setting(key='owner_name', value='Samantha Ann Monnier', category='identity'),
                Setting(key='owner_birthday', value='1995-07-26', category='identity'),
                Setting(key='bond_active', value='true', category='security'),
            ]
            db.add_all(default_settings)
        
        voice_config = db.query(VoiceSettings).first()
        if not voice_config:
            default_voice = VoiceSettings(
                rate=1.0,
                pitch=1.0,
                volume=1.0,
                auto_listen=False,
                conversation_mode=False
            )
            db.add(default_voice)

if __name__ == '__main__':
    print("Initializing database...")
    init_db()
    print("Database initialized successfully!")
