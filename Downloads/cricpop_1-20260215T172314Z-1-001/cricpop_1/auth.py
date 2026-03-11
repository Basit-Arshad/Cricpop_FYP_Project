# Supabase Authentication Module for Cricket Reel Generator

from supabase import create_client, Client

#  Supabase credentials
SUPABASE_URL = "https://deptqpxrvukspvlyuxhz.supabase.co"
SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRlcHRxcHhydnVrc3B2bHl1eGh6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQxNzcyNzEsImV4cCI6MjA3OTc1MzI3MX0.mKdEAjwhyQOfJkXCmVPPBOGMjfbspUWkHdZTZKCkyjc"


class SupabaseAuth:
    def __init__(self):
        try:
            self.supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
            self.current_user = None
        except Exception as e:
            print(f"Supabase initialization error: {e}")
            self.supabase = None

    # ---------------- USER CHECK / AUTH ----------------
    def check_user_exists(self, email=None, username=None):
        """Check if a user with the given email or username already exists"""
        try:
            if not self.supabase:
                return {"email_exists": False, "username_exists": False}

            email_exists = False
            username_exists = False

            if email:
                try:
                    resp = (
                        self.supabase.table("profiles")
                        .select("email")
                        .eq("email", email)
                        .execute()
                    )
                    email_exists = bool(resp.data)
                except Exception:
                    pass

            if username:
                try:
                    resp = (
                        self.supabase.table("profiles")
                        .select("username")
                        .eq("username", username)
                        .execute()
                    )
                    username_exists = bool(resp.data)
                except Exception:
                    pass

            return {
                "email_exists": email_exists,
                "username_exists": username_exists,
            }
        except Exception as e:
            print(f"Check user exists error: {e}")
            return {"email_exists": False, "username_exists": False}

    def sign_up(self, email, password, username=None):
        """Sign up a new user"""
        try:
            if not self.supabase:
                return {
                    "success": False,
                    "message": "Supabase not initialized. Please add valid credentials.",
                    "user": None,
                }

            response = self.supabase.auth.sign_up(
                {
                    "email": email,
                    "password": password,
                    "options": {
                        "data": {
                            "username": username or email.split("@")[0],
                        }
                    },
                }
            )

            if response.user:
                self.current_user = response.user
                return {
                    "success": True,
                    "message": "Account created successfully!",
                    "user": response.user,
                }
            else:
                return {
                    "success": False,
                    "message": "Failed to create account",
                    "user": None,
                }

        except Exception as e:
            return {
                "success": False,
                "message": f"Sign up error: {e}",
                "user": None,
            }

    def sign_in(self, email, password):
        """Sign in an existing user"""
        try:
            if not self.supabase:
                return {
                    "success": False,
                    "message": "Supabase not initialized. Please add valid credentials.",
                    "user": None,
                }

            response = self.supabase.auth.sign_in_with_password(
                {"email": email, "password": password}
            )

            if response.user:
                self.current_user = response.user
                return {
                    "success": True,
                    "message": "Login successful!",
                    "user": response.user,
                }
            else:
                return {
                    "success": False,
                    "message": "Invalid email or password",
                    "user": None,
                }

        except Exception as e:
            return {
                "success": False,
                "message": f"Login error: {e}",
                "user": None,
            }

    def sign_out(self):
        """Sign out the current user"""
        try:
            if self.supabase:
                self.supabase.auth.sign_out()
            self.current_user = None
            return {"success": True, "message": "Signed out successfully"}
        except Exception as e:
            return {"success": False, "message": f"Sign out error: {e}"}

    def get_current_user(self):
        """Get the currently authenticated user"""
        try:
            if self.supabase:
                user = self.supabase.auth.get_user()
                self.current_user = user
                return user
            return None
        except Exception as e:
            print(f"Get user error: {e}")
            return None

    def sign_in_with_google(self):
        """Initiate Google OAuth sign in"""
        try:
            if not self.supabase:
                return {
                    "success": False,
                    "message": "Supabase not initialized",
                    "url": None,
                }

            response = self.supabase.auth.sign_in_with_oauth({"provider": "google"})

            return {
                "success": True,
                "message": "Redirecting to Google...",
                "url": getattr(response, "url", None),
            }
        except Exception as e:
            return {
                "success": False,
                "message": f"Google sign in error: {e}",
                "url": None,
            }

    def sign_in_with_facebook(self):
        """Initiate Facebook OAuth sign in"""
        try:
            if not self.supabase:
                return {
                    "success": False,
                    "message": "Supabase not initialized",
                    "url": None,
                }

            response = self.supabase.auth.sign_in_with_oauth({"provider": "facebook"})

            return {
                "success": True,
                "message": "Redirecting to Facebook...",
                "url": getattr(response, "url", None),
            }
        except Exception as e:
            return {
                "success": False,
                "message": f"Facebook sign in error: {e}",
                "url": None,
            }

    def change_password(self, new_password):
        """Change password for the currently authenticated user"""
        try:
            if not self.supabase:
                return {
                    "success": False,
                    "message": "Supabase not initialized. Please add valid credentials.",
                }

            response = self.supabase.auth.update_user({"password": new_password})

            if response.user:
                return {"success": True, "message": "Password changed successfully!"}
            else:
                return {"success": False, "message": "Failed to change password"}
        except Exception as e:
            return {
                "success": False,
                "message": f"Password change error: {e}",
            }

    def reset_password_email(self, email):
        """Send password reset email to user"""
        try:
            if not self.supabase:
                return {
                    "success": False,
                    "message": "Supabase not initialized. Please add valid credentials.",
                }

            self.supabase.auth.reset_password_email(email)

            return {
                "success": True,
                "message": "Password reset email sent! Please check your inbox.",
            }
        except Exception as e:
            return {
                "success": False,
                "message": f"Error sending reset email: {e}",
            }

    # ---------------- PROMPTS / FAVOURITES ----------------
    def save_user_prompt(self, user_id, prompt_text):
        """Save user prompt to database"""
        try:
            if not self.supabase:
                return {"success": False, "message": "Supabase not initialized."}

            resp = (
                self.supabase.table("user_prompts")
                .insert({"user_id": user_id, "prompt": prompt_text})
                .execute()
            )

            if resp.data:
                return {"success": True, "message": "Prompt saved successfully"}
            else:
                return {"success": False, "message": "Failed to save prompt"}
        except Exception as e:
            return {
                "success": False,
                "message": f"Error saving prompt: {e}",
            }

    def add_favorite_text(self, user_id, content):
        """
        Add text to user's favorites (used by approve + add-to-favourites flow)
        """
        try:
            if not self.supabase:
                return {"success": False, "message": "Supabase not initialized."}

            resp = (
                self.supabase.table("user_favorite_texts")
                .insert({"user_id": user_id, "content": content})
                .execute()
            )

            if resp.data:
                return {
                    "success": True,
                    "message": "Added to favourites successfully",
                }
            else:
                return {"success": False, "message": "Failed to add to favourites"}
        except Exception as e:
            error_msg = str(e)
            if "duplicate key value" in error_msg.lower() or "unique constraint" in error_msg.lower():
                return {
                    "success": False,
                    "message": "This text is already in your favourites",
                }
            return {
                "success": False,
                "message": f"Error adding to favourites: {error_msg}",
            }

    # ---------------- REEL DECISION LOGGING ----------------
    def save_reel_decision(self, user_id, prompt_text, video_path, event, player, decision):
        """
        Save user's decision (approved / disapproved) for a generated reel.
        Uses soft delete pattern via is_deleted flag in reel_feedback table.
        """
        try:
            if not self.supabase:
                return {"success": False, "message": "Supabase not initialized."}

            payload = {
                "user_id": user_id,
                "prompt": prompt_text,
                "video_path": video_path,
                "event": event,
                "player": player,
                "decision": decision,
                "is_deleted": False,  # always false when inserting
            }

            resp = (
                self.supabase.table("reel_feedback")
                .insert(payload)
                .execute()
            )

            if resp.data:
                return {"success": True, "message": "Reel decision saved."}
            else:
                return {"success": False, "message": "Failed to save reel decision."}

        except Exception as e:
            return {
                "success": False,
                "message": f"Error saving reel decision: {e}",
            }


# Global auth instance
auth_client = SupabaseAuth()
