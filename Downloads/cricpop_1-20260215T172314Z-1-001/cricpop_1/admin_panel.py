"""
Admin Panel for Cricket Reel Generator
Manage users, view prompts, and favorite reels
"""
import sys
import os
from PyQt6.QtWidgets import (
    QApplication, QMainWindow, QWidget, QVBoxLayout, QHBoxLayout,
    QLabel, QPushButton, QTableWidget, QTableWidgetItem, QMessageBox,
    QHeaderView, QScrollArea, QFrame, QTextEdit, QSplitter
)
from PyQt6.QtCore import Qt, QThread, pyqtSignal
from PyQt6.QtGui import QFont, QColor
from auth import auth_client


class DataFetchThread(QThread):
    """Background thread for fetching data from Supabase"""
    data_fetched = pyqtSignal(dict)
    error_occurred = pyqtSignal(str)
    
    def __init__(self, user_id=None):
        super().__init__()
        self.user_id = user_id
    
    def run(self):
        """Fetch users, prompts, and favorites from Supabase"""
        try:
            if not auth_client.supabase:
                self.error_occurred.emit("Supabase not initialized")
                return
            
            # Fetch all users from auth.users via admin API or profiles table
            # Since we can't directly query auth.users, we'll get unique users from prompts
            users_from_prompts = auth_client.supabase.table('user_prompts').select('user_id').execute()
            users_from_favs = auth_client.supabase.table('user_favorite_texts').select('user_id').execute()
            
            # Combine and get unique user IDs
            user_ids = set()
            if users_from_prompts.data:
                for record in users_from_prompts.data:
                    user_ids.add(record.get('user_id'))
            if users_from_favs.data:
                for record in users_from_favs.data:
                    user_ids.add(record.get('user_id'))
            
            # Create user objects (in real scenario, fetch from profiles table)
            users = [{'id': uid, 'email': f'User {str(uid)[:8]}', 'username': f'user_{str(uid)[:8]}', 'created_at': 'N/A'} for uid in user_ids]
            
            # Fetch all user prompts
            prompts_response = auth_client.supabase.table('user_prompts').select('*').order('created_at', desc=True).execute()
            prompts = prompts_response.data if prompts_response.data else []
            
            # Fetch all favorites (user_favorite_texts)
            favorites_response = auth_client.supabase.table('user_favorite_texts').select('*').order('created_at', desc=True).execute()
            favorites = favorites_response.data if favorites_response.data else []
            
            self.data_fetched.emit({
                'users': users,
                'prompts': prompts,
                'favorites': favorites
            })
        except Exception as e:
            self.error_occurred.emit(f"Error fetching data: {str(e)}")


class AdminPanel(QMainWindow):
    def __init__(self, admin_user=None):
        super().__init__()
        self.admin_user = admin_user
        self.users_data = []
        self.prompts_data = []
        self.favorites_data = []
        
        self.setWindowTitle("Admin Panel - Cricket Reel Generator")
        self.showMaximized()
        
        # Main widget and layout
        main_widget = QWidget()
        self.setCentralWidget(main_widget)
        main_layout = QVBoxLayout()
        main_layout.setContentsMargins(20, 20, 20, 20)
        main_layout.setSpacing(15)
        main_widget.setLayout(main_layout)
        
        # Apply theme
        self.setStyleSheet("""
            QMainWindow {
                background-color: #f7f9fc;
            }
            QLabel {
                color: #1a1a1a;
            }
            QTableWidget {
                background-color: #ffffff;
                border: 1px solid #e0e0e0;
                border-radius: 8px;
                gridline-color: #e0e0e0;
            }
            QTableWidget::item {
                padding: 8px;
            }
            QTableWidget::item:selected {
                background-color: #0078d4;
                color: white;
            }
            QHeaderView::section {
                background-color: #0078d4;
                color: white;
                padding: 10px;
                border: none;
                font-weight: bold;
            }
            QPushButton {
                background-color: #0078d4;
                color: white;
                border: none;
                border-radius: 8px;
                padding: 10px 20px;
                font-weight: bold;
            }
            QPushButton:hover {
                background-color: #005fa3;
            }
            QPushButton:pressed {
                background-color: #004578;
            }
            QTextEdit {
                background-color: #ffffff;
                border: 1px solid #e0e0e0;
                border-radius: 8px;
                padding: 10px;
            }
        """)
        
        # Header
        header_layout = QHBoxLayout()
        
        title = QLabel(" Admin Panel")
        title.setFont(QFont("Segoe UI", 24, QFont.Weight.Bold))
        title.setStyleSheet("color: #0078d4;")
        header_layout.addWidget(title)
        
        header_layout.addStretch()
        
        # Refresh button
        refresh_btn = QPushButton(" Refresh Data")
        refresh_btn.setFont(QFont("Segoe UI", 11, QFont.Weight.Bold))
        refresh_btn.clicked.connect(self.load_data)
        refresh_btn.setCursor(Qt.CursorShape.PointingHandCursor)
        header_layout.addWidget(refresh_btn)
        
        # Back button (optional)
        # back_btn = QPushButton("← Back to App")
        # back_btn.setFont(QFont("Segoe UI", 11, QFont.Weight.Bold))
        # back_btn.clicked.connect(self.go_back)
        # back_btn.setCursor(Qt.CursorShape.PointingHandCursor)
        # header_layout.addWidget(back_btn)

        # Add header layout to main layout
        main_layout.addLayout(header_layout)

        # Splitter for users table and details
        splitter = QSplitter(Qt.Orientation.Horizontal)
        
        # Left side - Users table
        left_widget = QWidget()
        left_layout = QVBoxLayout()
        left_layout.setContentsMargins(0, 0, 0, 0)
        left_widget.setLayout(left_layout)
        
        users_label = QLabel(" All Users")
        users_label.setFont(QFont("Segoe UI", 16, QFont.Weight.Bold))
        left_layout.addWidget(users_label)
        
        # Users table
        self.users_table = QTableWidget()
        self.users_table.setColumnCount(4)
        self.users_table.setHorizontalHeaderLabels(["User ID", "Email", "Username", "Created At"])
        self.users_table.horizontalHeader().setSectionResizeMode(QHeaderView.ResizeMode.Stretch)
        self.users_table.setSelectionBehavior(QTableWidget.SelectionBehavior.SelectRows)
        self.users_table.setSelectionMode(QTableWidget.SelectionMode.SingleSelection)
        self.users_table.itemSelectionChanged.connect(self.on_user_selected)
        left_layout.addWidget(self.users_table)
        
        splitter.addWidget(left_widget)
        
        # Right side - User details
        right_widget = QWidget()
        right_layout = QVBoxLayout()
        right_layout.setContentsMargins(0, 0, 0, 0)
        right_widget.setLayout(right_layout)
        
        details_label = QLabel(" User Details")
        details_label.setFont(QFont("Segoe UI", 16, QFont.Weight.Bold))
        right_layout.addWidget(details_label)
        
        # User info card
        self.user_info_label = QLabel("Select a user to view details")
        self.user_info_label.setFont(QFont("Segoe UI", 11))
        self.user_info_label.setStyleSheet("""
            background-color: #ffffff;
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            padding: 15px;
        """)
        self.user_info_label.setWordWrap(True)
        right_layout.addWidget(self.user_info_label)
        
        # Prompts section
        prompts_label = QLabel(" User Prompts")
        prompts_label.setFont(QFont("Segoe UI", 14, QFont.Weight.Bold))
        prompts_label.setStyleSheet("margin-top: 10px;")
        right_layout.addWidget(prompts_label)
        
        self.prompts_display = QTextEdit()
        self.prompts_display.setReadOnly(True)
        self.prompts_display.setFont(QFont("Segoe UI", 10))
        self.prompts_display.setPlaceholderText("No prompts found for this user")
        right_layout.addWidget(self.prompts_display)
        
        # Favorites section
        favorites_label = QLabel(" Top 3 Favorite Reels")
        favorites_label.setFont(QFont("Segoe UI", 14, QFont.Weight.Bold))
        favorites_label.setStyleSheet("margin-top: 10px;")
        right_layout.addWidget(favorites_label)
        
        self.favorites_display = QTextEdit()
        self.favorites_display.setReadOnly(True)
        self.favorites_display.setFont(QFont("Segoe UI", 10))
        self.favorites_display.setPlaceholderText("No favorites found for this user")
        right_layout.addWidget(self.favorites_display)
        
        splitter.addWidget(right_widget)

        # Set splitter sizes (40% left, 60% right)
        splitter.setSizes([400, 600])
        main_layout.addWidget(splitter)

        # Load data
        self.load_data()

    def go_back(self):
        """Go back to main app (safe import to avoid circular imports)"""
        try:
            from app import VideoPromptApp
        except Exception:
            QMessageBox.information(self, "Info", "Unable to open main app (import failed)")
            return

        self.main_app = VideoPromptApp(user=self.admin_user)
        self.main_app.show()
        self.close()
    
    def load_data(self):
        """Load all data from Supabase"""
        # Show loading message
        self.users_table.setRowCount(0)
        self.user_info_label.setText("Loading data...")
        self.prompts_display.setText("Loading...")
        self.favorites_display.setText("Loading...")
        
        # Start background thread
        self.fetch_thread = DataFetchThread()
        self.fetch_thread.data_fetched.connect(self.on_data_fetched)
        self.fetch_thread.error_occurred.connect(self.on_error)
        self.fetch_thread.start()
    
    def on_data_fetched(self, data):
        """Handle fetched data"""
        self.users_data = data['users']
        self.prompts_data = data['prompts']
        self.favorites_data = data['favorites']
        
        # Populate users table
        self.populate_users_table()
        
        # Reset details
        self.user_info_label.setText("Select a user to view details")
        self.prompts_display.clear()
        self.favorites_display.clear()
    
    def on_error(self, error_msg):
        """Handle error"""
        QMessageBox.warning(self, "Error", error_msg)
        self.user_info_label.setText(f"Error: {error_msg}")
    
    def populate_users_table(self):
        """Populate the users table"""
        self.users_table.setRowCount(len(self.users_data))
        
        for row, user in enumerate(self.users_data):
            # User ID
            user_id = user.get('id', user.get('user_id', 'N/A'))
            self.users_table.setItem(row, 0, QTableWidgetItem(str(user_id)[:8] + "..."))
            
            # Email
            email = user.get('email', 'N/A')
            self.users_table.setItem(row, 1, QTableWidgetItem(email))
            
            # Username
            username = user.get('username', 'N/A')
            self.users_table.setItem(row, 2, QTableWidgetItem(username))
            
            # Created at
            created_at = user.get('created_at', 'N/A')
            self.users_table.setItem(row, 3, QTableWidgetItem(str(created_at)[:10] if created_at != 'N/A' else 'N/A'))
        
        # Show count
        self.user_info_label.setText(f" Total Users: {len(self.users_data)}")
    
    def on_user_selected(self):
        """Handle user selection"""
        selected_rows = self.users_table.selectedItems()
        if not selected_rows:
            return
        
        row = self.users_table.currentRow()
        if row < 0 or row >= len(self.users_data):
            return
        
        user = self.users_data[row]
        user_id = user.get('id', user.get('user_id'))
        
        # Display user info
        email = user.get('email', 'N/A')
        username = user.get('username', 'N/A')
        created_at = user.get('created_at', 'N/A')
        
        user_info = f"""
        <b>User ID:</b> {user_id}<br>
        <b>Email:</b> {email}<br>
        <b>Username:</b> {username}<br>
        <b>Created:</b> {created_at}
        """
        self.user_info_label.setText(user_info)
        
        # Display user prompts
        self.display_user_prompts(user_id)
        
        # Display user favorites
        self.display_user_favorites(user_id)
    
    def display_user_prompts(self, user_id):
        """Display prompts for selected user"""
        user_prompts = [p for p in self.prompts_data if p.get('user_id') == user_id]
        
        if not user_prompts:
            self.prompts_display.setText("User has no prompts yet.")
            return
        
        prompts_text = f"<b>Total Prompts: {len(user_prompts)}</b><br><br>"
        
        for i, prompt in enumerate(user_prompts[:10], 1):  # Show last 10 prompts
            prompt_text = prompt.get('prompt', 'N/A')
            created = prompt.get('created_at', 'N/A')
            created_date = str(created)[:19] if created != 'N/A' else 'N/A'
            
            prompts_text += f"""
            <div style='background-color: #f0f0f0; padding: 10px; margin: 5px 0; border-radius: 5px;'>
                <b>#{i}</b> - {created_date}<br>
                {prompt_text}
            </div>
            """
        
        if len(user_prompts) > 10:
            prompts_text += f"<br><i>... and {len(user_prompts) - 10} more prompts</i>"
        
        self.prompts_display.setHtml(prompts_text)
    
    def display_user_favorites(self, user_id):
        """Display top 3 favorites for selected user"""
        user_favorites = [f for f in self.favorites_data if f.get('user_id') == user_id]
        
        if not user_favorites:
            self.favorites_display.setHtml("""
                <div style='text-align: center; padding: 20px; color: #666;'>
                    <h3>User has no favorites</h3>
                </div>
            """)
            return
        
        # Get top 3 favorites (or less if user has fewer)
        top_favorites = user_favorites[:3]
        
        favorites_text = f"<b>Showing {len(top_favorites)} of {len(user_favorites)} favorite(s)</b><br><br>"
        
        for i, fav in enumerate(top_favorites, 1):
            content = fav.get('content', 'No content')
            created = fav.get('created_at', 'N/A')
            created_date = str(created)[:19] if created != 'N/A' else 'N/A'
            fav_id = fav.get('id', 'N/A')
            
            # Truncate content if too long
            display_content = content if len(content) <= 200 else content[:200] + "..."
            
            favorites_text += f"""
            <div style='background-color: #fff3cd; padding: 15px; margin: 10px 0; border-radius: 8px; border-left: 4px solid #ffc107;'>
                <h4 style='margin: 0 0 10px 0;'>⭐ #{i} - Favorite Text</h4>
                <p style='margin: 5px 0;'><b>ID:</b> {fav_id}</p>
                <p style='margin: 5px 0;'><b>Content:</b> {display_content}</p>
                <p style='margin: 5px 0;'><b>Added:</b> {created_date}</p>
            </div>
            """
        
        if len(user_favorites) > 3:
            favorites_text += f"<br><i>... and {len(user_favorites) - 3} more favorite(s)</i>"
        
        self.favorites_display.setHtml(favorites_text)
    
''' def go_back(self):
        """Go back to main app"""
        from app import VideoPromptApp
        self.main_app = VideoPromptApp(user=self.admin_user)
        self.main_app.show()
        self.close()'''


if __name__ == "__main__":
    app = QApplication(sys.argv)
    window = AdminPanel()
    window.show()
    sys.exit(app.exec())
