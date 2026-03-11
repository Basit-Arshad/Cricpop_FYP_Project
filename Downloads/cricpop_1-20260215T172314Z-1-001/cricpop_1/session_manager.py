"""
Session Manager for Cricket Reel Generator
Handles user session persistence
"""
import json
import os
from datetime import datetime, timedelta

SESSION_FILE = "user_session.json"

class SessionManager:
    def __init__(self):
        self.session_file = os.path.join(os.path.dirname(__file__), SESSION_FILE)
    
    def save_session(self, user_data, remember=True):
        """
        Save user session to file
        
        Args:
            user_data (dict): User information to save
            remember (bool): If True, session persists across app restarts
        """
        if not remember:
            return
        
        session_data = {
            'user': user_data,
            'timestamp': datetime.now().isoformat(),
            'expires': (datetime.now() + timedelta(days=30)).isoformat()
        }
        
        try:
            with open(self.session_file, 'w') as f:
                json.dump(session_data, f, indent=2)
        except Exception as e:
            print(f"Error saving session: {e}")
    
    def load_session(self):
        """
        Load user session from file
        
        Returns:
            dict: User data if session is valid, None otherwise
        """
        if not os.path.exists(self.session_file):
            return None
        
        try:
            with open(self.session_file, 'r') as f:
                session_data = json.load(f)
            
            # Check if session has expired
            expires = datetime.fromisoformat(session_data.get('expires', ''))
            if datetime.now() > expires:
                self.clear_session()
                return None
            
            return session_data.get('user')
        except Exception as e:
            print(f"Error loading session: {e}")
            return None
    
    def clear_session(self):
        """Clear the saved session (logout)"""
        try:
            if os.path.exists(self.session_file):
                os.remove(self.session_file)
        except Exception as e:
            print(f"Error clearing session: {e}")
    
    def is_logged_in(self):
        """Check if user has an active session"""
        return self.load_session() is not None

# Global session manager instance
session_manager = SessionManager()
