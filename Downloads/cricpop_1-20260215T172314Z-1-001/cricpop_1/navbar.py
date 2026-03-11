from PyQt6.QtWidgets import (
    QWidget, QHBoxLayout, QFrame, QPushButton, QLabel,
    QLineEdit, QMenu, QWidgetAction, QMessageBox
)
from PyQt6.QtGui import QFont, QPixmap, QPainter, QBrush, QPen, QColor, QCursor, QIcon
from PyQt6.QtCore import Qt, QSize


class NavBar(QWidget):
    def __init__(self, parent=None, user=None):
        super().__init__(parent)
        self.parent_window = parent
        self.user = user

        # ------------------------------
        # ROOT NAVBAR LAYOUT
        # ------------------------------
        self.layout = QHBoxLayout()
        self.layout.setContentsMargins(18, 8, 18, 8)
        self.layout.setSpacing(20)
        self.setLayout(self.layout)
        self.setFixedHeight(64)

        self.setStyleSheet("""
            NavBar, NavBar QWidget {
                font-family: 'Segoe UI';
            }
            NavBar {
                background-color: rgba(15, 23, 42, 0.80);  
                border-radius: 14px;
                border: 1px solid rgba(148, 163, 184, 0.6);
            }
        """)

        # ------------------------------
        # LEFT : BRAND SECTION
        # ------------------------------
        brand_frame = QFrame()
        bl = QHBoxLayout()
        bl.setContentsMargins(0, 0, 0, 0)
        bl.setSpacing(8)
        brand_frame.setLayout(bl)

        # Logo
        logo = QLabel("C")
        logo.setAlignment(Qt.AlignmentFlag.AlignCenter)
        logo.setFixedSize(28, 28)
        logo.setStyleSheet("""
            QLabel {
                background-color: qlineargradient(x1:0, y1:0, x2:1, y2:1,
                    stop:0 #38bdf8, stop:1 #6366f1);
                color: white;
                border-radius: 14px;
                font-size: 14px;
                font-weight: 700;
            }
        """)
        bl.addWidget(logo)

        brand_label = QLabel("CricPop")
        brand_label.setFont(QFont("Segoe UI", 13, QFont.Weight.Bold))
        brand_label.setStyleSheet("color: #e5efff;")
        bl.addWidget(brand_label)

        tagline = QLabel("smart cricket reels")
        tagline.setFont(QFont("Segoe UI", 9))
        tagline.setStyleSheet("color: #a5b4fc;")
        bl.addWidget(tagline)

        self.layout.addWidget(brand_frame)

        # ------------------------------
        # CENTER NAVIGATION BUTTONS
        # ------------------------------
        nav_frame = QFrame()
        nl = QHBoxLayout()
        nl.setContentsMargins(0, 0, 0, 0)
        nl.setSpacing(10)
        nav_frame.setLayout(nl)

        # Buttons
        self.home_button = QPushButton("Home")
        self.features_button = QPushButton("Features")
        self.favorites_button = QPushButton("Favorites")
        self.my_reels_button = QPushButton("My Reels")

        # Click handlers
        self.home_button.clicked.connect(self.go_home)
        self.favorites_button.clicked.connect(self.go_favorites)
        self.my_reels_button.clicked.connect(self.go_my_reels)

        # Button styling
        for btn in [
            self.home_button,
            self.features_button,
            self.favorites_button,
            self.my_reels_button,
        ]:
            btn.setCursor(Qt.CursorShape.PointingHandCursor)
            btn.setFont(QFont("Segoe UI", 10, QFont.Weight.DemiBold))
            btn.setStyleSheet("""
                QPushButton {
                    background-color: transparent;
                    color: #e5e7eb;
                    padding: 8px 18px;
                    border-radius: 999px;
                    border: 1px solid transparent;
                }
                QPushButton:hover {
                    background-color: rgba(148, 163, 184, 0.25);
                    border: 1px solid rgba(148, 163, 184, 0.6);
                }
                QPushButton:pressed {
                    background-color: rgba(59, 130, 246, 0.7);
                    border: 1px solid rgba(59, 130, 246, 1.0);
                }
            """)
            nl.addWidget(btn)

        self.layout.addWidget(nav_frame)
        self.layout.addStretch()

        # ------------------------------
        # RIGHT USER SECTION
        # ------------------------------
        self.user_frame = QFrame()
        ul = QHBoxLayout()
        ul.setContentsMargins(0, 0, 0, 0)
        ul.setSpacing(10)
        self.user_frame.setLayout(ul)

        if self.user:
            # Avatar
            self.profile_button = QPushButton()
            self.profile_button.setFixedSize(40, 40)
            self.profile_button.clicked.connect(self.show_profile_menu)
            self.profile_button.setCursor(Qt.CursorShape.PointingHandCursor)

            name_display = self.user.get("username") or self.user.get("email", "").split("@")[0]
            initials = self.get_initials(name_display)

            avatar = self.create_profile_picture(initials)
            self.profile_button.setIcon(avatar)
            self.profile_button.setIconSize(QSize(40, 40))
            self.profile_button.setStyleSheet("""
                QPushButton {
                    border: 2px solid #38bdf8;
                    border-radius: 20px;
                    background-color: #020617;
                }
                QPushButton:hover {
                    border: 2px solid #0ea5e9;
                }
            """)

            ul.addWidget(self.profile_button)

            # Username text
            name_label = QLabel(name_display)
            name_label.setFont(QFont("Segoe UI", 10))
            name_label.setStyleSheet("color: #e5e7eb;")
            ul.addWidget(name_label)

            # Admin badge
            if self.is_admin():
                admin_chip = QLabel("Admin")
                admin_chip.setStyleSheet("""
                    QLabel {
                        background-color: rgba(234, 179, 8, 0.2);
                        color: #facc15;
                        border-radius: 8px;
                        padding: 2px 8px;
                        font-size: 9pt;
                        font-weight: 600;
                    }
                """)
                ul.addWidget(admin_chip)

        else:
            # Login + Sign Up (guest)
            login = QLabel("<a href='#'>Login</a>")
            login.setFont(QFont("Segoe UI", 10, QFont.Weight.DemiBold))
            login.setTextFormat(Qt.TextFormat.RichText)
            login.setOpenExternalLinks(False)
            login.linkActivated.connect(self.open_login)
            login.setStyleSheet("""
                QLabel { color: #e5e7eb; padding: 4px 10px; }
                QLabel:hover { color: #38bdf8; }
            """)
            login.setCursor(Qt.CursorShape.PointingHandCursor)
            ul.addWidget(login)

            signup = QPushButton("Sign Up")
            signup.setCursor(Qt.CursorShape.PointingHandCursor)
            signup.setFont(QFont("Segoe UI", 10, QFont.Weight.Bold))
            signup.clicked.connect(self.open_signup)
            signup.setStyleSheet("""
                QPushButton {
                    background: qlineargradient(x1:0,y1:0,x2:1,y2:0,
                        stop:0 #38bdf8, stop:1 #6366f1);
                    color: white;
                    border-radius: 999px;
                    padding: 8px 18px;
                }
                QPushButton:hover {
                    background: qlineargradient(x1:0,y1:0,x2:1,y2:0,
                        stop:0 #0ea5e9, stop:1 #4f46e5);
                }
            """)
            ul.addWidget(signup)

        self.layout.addWidget(self.user_frame)

    # -------------------------------------------------------
    # Utility functions
    # -------------------------------------------------------
    def get_initials(self, name: str) -> str:
        if not name:
            return "U"
        parts = name.strip().split()
        if len(parts) >= 2:
            return (parts[0][0] + parts[1][0]).upper()
        return parts[0][:2].upper()

    def create_profile_picture(self, initials: str) -> QIcon:
        size = 40
        pix = QPixmap(size, size)
        pix.fill(Qt.GlobalColor.transparent)

        p = QPainter(pix)
        p.setRenderHint(QPainter.RenderHint.Antialiasing)
        p.setBrush(QBrush(QColor("#38bdf8")))
        p.setPen(Qt.PenStyle.NoPen)
        p.drawEllipse(0, 0, size, size)

        p.setPen(QColor("white"))
        p.setFont(QFont("Segoe UI", 14, QFont.Weight.Bold))
        p.drawText(0, 0, size, size, Qt.AlignmentFlag.AlignCenter, initials)
        p.end()

        return QIcon(pix)

    # -------------------------------------------------------
    # Profile dropdown menu
    # -------------------------------------------------------
    def show_profile_menu(self):
        """Show dropdown menu when profile picture is clicked"""
        menu = QMenu(self)
        menu.setStyleSheet("""
            QMenu {
                background-color: #0b1120;
                border: 1px solid #1f2937;
                border-radius: 10px;
                padding: 6px 0px;
            }
            QMenu::item {
                padding: 9px 30px 9px 22px;
                color: #e5e7eb;
                font-family: 'Segoe UI';
                font-size: 10pt;
            }
            QMenu::item:selected {
                background-color: #111827;
            }
        """)

        username_display = self.user.get("username") or self.user.get("email", "").split("@")[0]
        email_display = self.user.get("email", "")

        header_widget = QWidget()
        header_layout = QHBoxLayout()
        header_layout.setContentsMargins(18, 10, 18, 6)
        header_widget.setLayout(header_layout)

        user_info = QLabel(
            f"<b style='color:#e5e7eb;'>{username_display}</b>"
            f"<br><span style='color:#9ca3af; font-size:9pt;'>{email_display}</span>"
        )
        user_info.setStyleSheet("background: transparent;")
        header_layout.addWidget(user_info)

        header_action = QWidgetAction(menu)
        header_action.setDefaultWidget(header_widget)
        menu.addAction(header_action)

        menu.addSeparator()

        # change password
        change_password_action = menu.addAction("🔑  Change password")
        change_password_action.triggered.connect(self.handle_change_password)

        # admin panel
        if self.is_admin():
            admin_action = menu.addAction("👨‍💼  Open admin panel")
            admin_action.triggered.connect(self.open_admin_panel)

        menu.addSeparator()

        # logout button
        logout_widget = QWidget()
        logout_layout = QHBoxLayout()
        logout_layout.setContentsMargins(18, 6, 18, 10)
        logout_widget.setLayout(logout_layout)

        logout_button = QPushButton("🚪  Logout")
        logout_button.setFont(QFont("Segoe UI", 10, QFont.Weight.DemiBold))
        logout_button.setCursor(Qt.CursorShape.PointingHandCursor)
        logout_button.clicked.connect(lambda: (menu.close(), self.handle_logout()))
        logout_button.setStyleSheet("""
            QPushButton {
                background-color: #b91c1c;
                color: white;
                border-radius: 7px;
                padding: 6px 16px;
            }
            QPushButton:hover {
                background-color: #dc2626;
            }
        """)
        logout_layout.addWidget(logout_button)

        logout_action = QWidgetAction(menu)
        logout_action.setDefaultWidget(logout_widget)
        menu.addAction(logout_action)

        pos = self.profile_button.mapToGlobal(self.profile_button.rect().bottomLeft())
        menu.exec(pos)

    # -------------------------------------------------------
    # NAVIGATION HANDLERS
    # -------------------------------------------------------
    def go_home(self):
        if self.parent_window:
            self.parent_window.show()
            self.parent_window.raise_()
            self.parent_window.activateWindow()

            if hasattr(self.parent_window, "prompt_box"):
                self.parent_window.prompt_box.clear()
            if hasattr(self.parent_window, "video_path"):
                self.parent_window.video_path = None
            if hasattr(self.parent_window, "video_preview"):
                self.parent_window.video_preview.setText(
                    "Drag & drop video here or click Browse"
                )

    def go_favorites(self):
        from favourites import FavouritesWindow
        win = FavouritesWindow(self.parent_window)
        win.show()

    def go_my_reels(self):
        from my_reels import MyReelsWindow
        win = MyReelsWindow(self.parent_window)
        win.show()

    # -------------------------------------------------------
    # Admin & login helpers
    # -------------------------------------------------------
    def is_admin(self) -> bool:
        if not self.user:
            return False
        admin_emails = ["admin@cricpop.com", "ncs@admin.com"]
        email = self.user.get("email", "").lower()
        role = self.user.get("user_metadata", {}).get("role")
        return email in admin_emails or role == "admin"

    def open_admin_panel(self):
        """Open the admin panel window (for admins only)."""
        if not self.is_admin():
            QMessageBox.warning(self, "Access denied", "You are not authorized to open the admin panel.")
            return

        from admin_panel import AdminPanel
        self.admin_panel = AdminPanel(admin_user=self.user)
        self.admin_panel.show()

    def open_login(self):
        from login import LoginWindow
        self.login_window = LoginWindow()
        self.login_window.show()

    def open_signup(self):
        from signup import SignupWindow
        self.signup_window = SignupWindow()
        self.signup_window.show()

    def handle_logout(self):
        from session_manager import session_manager

        reply = QMessageBox.question(
            self,
            "Logout",
            "Do you want to logout?",
            QMessageBox.StandardButton.Yes | QMessageBox.StandardButton.No,
        )
        if reply != QMessageBox.StandardButton.Yes:
            return

        session_manager.clear_session()

        from login import LoginWindow
        self.login_window = LoginWindow()

        def on_relogin_success(user):
            from app import VideoPromptApp
            new_main_window = VideoPromptApp(user=user)
            new_main_window.show()
            self.login_window.main_window = new_main_window

        self.login_window.login_successful.connect(on_relogin_success)
        self.login_window.show()

        if self.parent_window:
            self.parent_window.close()

    def handle_change_password(self):
        from PyQt6.QtWidgets import QInputDialog
        from auth import auth_client

        current, ok = QInputDialog.getText(
            self,
            "Change Password",
            "Enter current password:",
            QLineEdit.EchoMode.Password,
        )
        if not ok or not current:
            return

        user_email = self.user.get("email")
        verify = auth_client.sign_in(user_email, current)
        if not verify["success"]:
            QMessageBox.warning(self, "Error", "Incorrect password")
            return

        new, ok = QInputDialog.getText(
            self,
            "New Password",
            "Enter new password (min 6 characters):",
            QLineEdit.EchoMode.Password,
        )
        if not ok or len(new) < 6:
            QMessageBox.warning(self, "Error", "Password must be 6+ characters")
            return

        confirm, ok = QInputDialog.getText(
            self,
            "Confirm Password",
            "Re-enter new password:",
            QLineEdit.EchoMode.Password,
        )
        if not ok or new != confirm:
            QMessageBox.warning(self, "Error", "Passwords do not match")
            return

        result = auth_client.change_password(new)
        if result["success"]:
            QMessageBox.information(self, "Done", "Password updated successfully.")
        else:
            QMessageBox.warning(self, "Error", result["message"])
