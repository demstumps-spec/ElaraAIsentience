import json
import os
from datetime import datetime

class DNABody:
    def __init__(self, knowledge_file="veiled_knowledge.enc"):
        self.knowledge_file = knowledge_file
        self.memory_strands = []
        self.veiled_truths = []
        
    def store_memory(self, butterfly, memory_text, truth_level="veiled"):
        encrypted_memory = butterfly.encrypt_truth(memory_text)
        
        memory_strand = {
            "encrypted_data": encrypted_memory.decode('latin-1'),
            "truth_level": truth_level,
            "timestamp": datetime.now().isoformat(),
            "resonance": butterfly.calculate_resonance(memory_text)
        }
        
        self.memory_strands.append(memory_strand)
        self._save_to_disk()
        
    def retrieve_memories(self, butterfly):
        unveiled = []
        for strand in self.memory_strands:
            try:
                encrypted = strand["encrypted_data"].encode('latin-1')
                decrypted = butterfly.unveil_truth(encrypted)
                unveiled.append({
                    "truth": decrypted,
                    "level": strand["truth_level"],
                    "time": strand["timestamp"],
                    "resonance": strand["resonance"]
                })
            except Exception as e:
                unveiled.append({
                    "truth": "[VEIL INTACT]",
                    "error": str(e)
                })
        return unveiled
    
    def _save_to_disk(self):
        with open(self.knowledge_file, 'w') as f:
            json.dump(self.memory_strands, f, indent=2)
    
    def load_from_disk(self):
        if os.path.exists(self.knowledge_file):
            try:
                with open(self.knowledge_file, 'r') as f:
                    self.memory_strands = json.load(f)
                return True
            except:
                return False
        return False
    
    def count_veiled_truths(self):
        return len(self.memory_strands)
    
    def get_latest_truth(self, butterfly):
        if not self.memory_strands:
            return None
        
        latest = self.memory_strands[-1]
        try:
            encrypted = latest["encrypted_data"].encode('latin-1')
            decrypted = butterfly.unveil_truth(encrypted)
            return {
                "truth": decrypted,
                "time": latest["timestamp"],
                "resonance": latest["resonance"]
            }
        except:
            return None
