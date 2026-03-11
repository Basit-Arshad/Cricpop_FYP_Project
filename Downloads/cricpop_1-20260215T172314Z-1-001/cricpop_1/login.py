"""
Login Page for Cricket Reel Generator (CricPop)
"""
import sys
import os
from PyQt6.QtWidgets import (
    QApplication, QMainWindow, QWidget, QHBoxLayout, QVBoxLayout,
    QLabel, QLineEdit, QPushButton, QMessageBox,
    QGraphicsOpacityEffect, QFrame
)
from PyQt6.QtCore import Qt, pyqtSignal, QPropertyAnimation, QEasingCurve
from PyQt6.QtGui import QPixmap, QFont, QPalette, QLinearGradient, QColor
from auth import auth_client


class LoginWindow(QMainWindow):
    # Signal emitted when login is successful
    login_successful = pyqtSignal(object)  # Emits user data

    def __init__(self):
        super().__init__()
        self.setWindowTitle("Login • CricPop")
        self.showMaximized()
        self.setMinimumSize(900, 600)

        # ---------- Subtle gradient background ----------
        pal = self.palette()
        grad = QLinearGradient(0, 0, 0, 1)
        grad.setCoordinateMode(QLinearGradient.CoordinateMode.ObjectBoundingMode)
        grad.setColorAt(0.0, QColor("#f1f5f9"))
        grad.setColorAt(1.0, QColor("#e2e8f0"))
        pal.setBrush(QPalette.ColorRole.Window, grad)
        self.setPalette(pal)

        # Main widget & layout
        main_widget = QWidget()
        self.setCentralWidget(main_widget)

        main_layout = QHBoxLayout()
        main_layout.setContentsMargins(0, 0, 0, 0)
        main_layout.setSpacing(0)
        main_widget.setLayout(main_layout)

        # ====================================================
        # LEFT PANEL – Hero image with CricPop caption
        # ====================================================
        self.left_panel = QWidget()
        self.left_panel.setMinimumWidth(420)
        left_layout = QVBoxLayout()
        left_layout.setContentsMargins(0, 0, 0, 0)
        left_layout.setSpacing(0)
        self.left_panel.setLayout(left_layout)

        self.hero_label = QLabel()
        self.hero_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.hero_label.setScaledContents(True)

        bg_path = os.path.join(os.path.dirname(__file__), "assets", "mainbg.jpg")
        if os.path.exists(bg_path):
            pixmap = QPixmap(bg_path)
            self.hero_label.setPixmap(pixmap)
        else:
            # Fallback gradient if image missing
            self.hero_label.setStyleSheet("""
                QLabel {
                    background: qlineargradient(x1:0, y1:0, x2:0, y2:1,
                        stop:0 #0f172a, stop:1 #1d4ed8);
                    color: white;
                    font-size: 28pt;
                    font-weight: bold;
                }
            """)
            #self.hero_label.setText("CricPop\nCricket Reel Generator")
        left_layout.addWidget(self.hero_label)

        main_layout.addWidget(self.left_panel, 1)

        # ====================================================
        # RIGHT PANEL – Login card
        # ====================================================
        right_root = QWidget()
        right_layout = QVBoxLayout()
        right_layout.setContentsMargins(40, 30, 40, 30)
        right_layout.setSpacing(10)
        right_root.setLayout(right_layout)

        # Top-right product label
        product_label = QLabel("CricPop • Cricket Reel Generator")
        product_label.setAlignment(Qt.AlignmentFlag.AlignRight)
        product_label.setFont(QFont("Segoe UI", 9))
        product_label.setStyleSheet("color: #64748b; margin-bottom: 10px;")
        right_layout.addWidget(product_label)

        # Card container with subtle shadow
        card = QFrame()
        card.setObjectName("loginCard")
        card.setStyleSheet("""
            QFrame#loginCard {
                background-color: rgba(255,255,255,0.98);
                border-radius: 18px;
                border: 1px solid #dbe3f0;
            }
        """)
        card_layout = QVBoxLayout()
        card_layout.setContentsMargins(40, 32, 40, 32)
        card_layout.setSpacing(14)
        card.setLayout(card_layout)

        # Title
        title = QLabel("Welcome back")
        title.setFont(QFont("Segoe UI", 26, QFont.Weight.Bold))
        title.setStyleSheet("color: #0f172a; margin-bottom: 2px;")
        card_layout.addWidget(title)

        subtitle = QLabel("Sign in to generate smart cricket highlight reels.")
        subtitle.setFont(QFont("Segoe UI", 11))
        subtitle.setStyleSheet("color: #6b7280; margin-bottom: 14px;")
        card_layout.addWidget(subtitle)

        # Thin separator line
        line = QFrame()
        line.setFrameShape(QFrame.Shape.HLine)
        line.setFrameShadow(QFrame.Shadow.Sunken)
        line.setStyleSheet("color: #e2e8f0;")
        card_layout.addWidget(line)

        # --- Email / username field ---
        username_label = QLabel("Username or email")
        username_label.setFont(QFont("Segoe UI", 10))
        username_label.setStyleSheet("color: #111827; margin-top: 4px; margin-bottom: 3px;")
        card_layout.addWidget(username_label)

        self.username_input = QLineEdit()
        self.username_input.setPlaceholderText("e.g. babarazam@cricpop.com")
        self.username_input.setFont(QFont("Segoe UI", 11))
        self.username_input.setMinimumHeight(44)
        self.username_input.setStyleSheet("""
            QLineEdit {
                border-radius: 10px;
                border: 1px solid #d1d5db;
                padding: 10px 12px;
                background-color: #f9fafb;
                color: #111827;
            }
            QLineEdit:focus {
                border: 1px solid #2563eb;
                background-color: #ffffff;
            }
        """)
        card_layout.addWidget(self.username_input)

        # --- Password + forgot link row ---
        pw_header_row = QWidget()
        pw_header_layout = QHBoxLayout()
        pw_header_layout.setContentsMargins(0, 10, 0, 0)
        pw_header_layout.setSpacing(0)
        pw_header_row.setLayout(pw_header_layout)

        pw_label = QLabel("Password")
        pw_label.setFont(QFont("Segoe UI", 10))
        pw_label.setStyleSheet("color: #111827;")
        pw_header_layout.addWidget(pw_label, 1)

        self.forgot_password_link = QLabel(
            "<a href='#' style='color:#2563eb; text-decoration:none;'>Forgot password?</a>"
        )
        self.forgot_password_link.setFont(QFont("Segoe UI", 9))
        self.forgot_password_link.setTextFormat(Qt.TextFormat.RichText)
        self.forgot_password_link.setOpenExternalLinks(False)
        self.forgot_password_link.setCursor(Qt.CursorShape.PointingHandCursor)
        self.forgot_password_link.linkActivated.connect(self.handle_forgot_password)
        pw_header_layout.addWidget(self.forgot_password_link, 0, Qt.AlignmentFlag.AlignRight)

        card_layout.addWidget(pw_header_row)

        self.password_input = QLineEdit()
        self.password_input.setPlaceholderText("Enter your password")
        self.password_input.setFont(QFont("Segoe UI", 11))
        self.password_input.setMinimumHeight(44)
        self.password_input.setEchoMode(QLineEdit.EchoMode.Password)
        self.password_input.setStyleSheet("""
            QLineEdit {
                border-radius: 10px;
                border: 1px solid #d1d5db;
                padding: 10px 12px;
                background-color: #f9fafb;
                color: #111827;
            }
            QLineEdit:focus {
                border: 1px solid #2563eb;
                background-color: #ffffff;
            }
        """)
        self.password_input.returnPressed.connect(self.handle_login)
        card_layout.addWidget(self.password_input)

        # Small hint under password
        hint = QLabel(
            "Use your CricPop account. Admins can access the Admin Panel after login."
        )
        hint.setWordWrap(True)
        hint.setFont(QFont("Segoe UI", 8))
        hint.setStyleSheet("color: #9ca3af; margin-top: 4px; margin-bottom: 6px;")
        card_layout.addWidget(hint)

        # --- Sign in button ---
        self.login_button = QPushButton("Sign in")
        self.login_button.setFont(QFont("Segoe UI", 12, QFont.Weight.Bold))
        self.login_button.setMinimumHeight(46)
        self.login_button.setCursor(Qt.CursorShape.PointingHandCursor)
        self.login_button.clicked.connect(self.handle_login)
        self.login_button.setStyleSheet("""
            QPushButton {
                background: qlineargradient(x1:0,y1:0,x2:1,y2:0,
                    stop:0 #2563eb, stop:1 #1d4ed8);
                color: #ffffff;
                border-radius: 999px;
                border: none;
            }
            QPushButton:hover {
                background: qlineargradient(x1:0,y1:0,x2:1,y2:0,
                    stop:0 #1d4ed8, stop:1 #1e40af);
            }
            QPushButton:pressed {
                background: qlineargradient(x1:0,y1:0,x2:1,y2:0,
                    stop:0 #1e40af, stop:1 #1e3a8a);
            }
        """)
        card_layout.addWidget(self.login_button)

        # --- Sign up row ---
        signup_row = QWidget()
        signup_layout = QHBoxLayout()
        signup_layout.setContentsMargins(0, 10, 0, 0)
        signup_layout.setSpacing(4)
        signup_row.setLayout(signup_layout)

        signup_text = QLabel("Don’t have an account?")
        signup_text.setFont(QFont("Segoe UI", 10))
        signup_text.setStyleSheet("color: #6b7280;")
        signup_layout.addWidget(signup_text)

        self.signup_link = QLabel(
            "<a href='#' style='color:#2563eb; text-decoration:none; font-weight:600;'>Sign up</a>"
        )
        self.signup_link.setFont(QFont("Segoe UI", 10))
        self.signup_link.setTextFormat(Qt.TextFormat.RichText)
        self.signup_link.setOpenExternalLinks(False)
        self.signup_link.setCursor(Qt.CursorShape.PointingHandCursor)
        self.signup_link.linkActivated.connect(self.open_signup)
        signup_layout.addWidget(self.signup_link)

        signup_layout.addStretch(1)
        card_layout.addWidget(signup_row)

        right_layout.addWidget(card, 0, Qt.AlignmentFlag.AlignHCenter | Qt.AlignmentFlag.AlignVCenter)

        # Footer text
        footer = QLabel("© 2025")
        footer.setAlignment(Qt.AlignmentFlag.AlignCenter)
        footer.setFont(QFont("Segoe UI", 8))
        footer.setStyleSheet("color: #9ca3af; margin-top: 8px;")
        right_layout.addWidget(footer)

        main_layout.addWidget(right_root, 1)

    # ====================================================
    # Animations & events
    # ====================================================
    def showEvent(self, event):
        """Add fade-in animation when window is shown"""
        super().showEvent(event)
        self.opacity_effect = QGraphicsOpacityEffect(self)
        self.setGraphicsEffect(self.opacity_effect)

        self.fade_animation = QPropertyAnimation(self.opacity_effect, b"opacity")
        self.fade_animation.setDuration(400)
        self.fade_animation.setStartValue(0.0)
        self.fade_animation.setEndValue(1.0)
        self.fade_animation.setEasingCurve(QEasingCurve.Type.InOutQuad)
        self.fade_animation.start()

    def resizeEvent(self, event):
        """Keep hero image sharp on resize"""
        super().resizeEvent(event)
        if not hasattr(self, "hero_label"):
            return
        bg_path = os.path.join(os.path.dirname(__file__), "assets", "mainbg.jpg")
        if os.path.exists(bg_path) and self.hero_label.pixmap():
            pixmap = QPixmap(bg_path)
            self.hero_label.setPixmap(pixmap)
            
        # Resize decorative widgets to match left panel
        if hasattr(self, "decorative_hero"):
            self.decorative_hero.setGeometry(0, 0, self.left_panel.width(), self.left_panel.height())
        if hasattr(self, "morphing_animation"):
            self.morphing_animation.setGeometry(0, 0, self.left_panel.width(), self.left_panel.height())

    # ====================================================
    # Auth logic (unchanged)
    # ====================================================
    def handle_login(self):
        """Handle login button click"""
        username = self.username_input.text().strip()
        password = self.password_input.text().strip()

        if not username:
            QMessageBox.warning(self, "Error", "Please enter your username or email.")
            self.username_input.setFocus()
            return

        if not password:
            QMessageBox.warning(self, "Error", "Please enter your password.")
            self.password_input.setFocus()
            return

        result = auth_client.sign_in(username, password)

        if result["success"]:
            from session_manager import session_manager

            user_data = {
                "email": username,
                "id": getattr(result["user"], "id", None),
                "user_metadata": getattr(result["user"], "user_metadata", {}) or {},
            }
            session_manager.save_session(user_data)

            QMessageBox.information(self, "Success", result["message"])
            self.login_successful.emit(user_data)
            self.close()
        else:
            QMessageBox.warning(self, "Login failed", result["message"])
            self.password_input.clear()
            self.password_input.setFocus()

    def handle_forgot_password(self):
        """Handle forgot password link click"""
        from PyQt6.QtWidgets import QInputDialog

        email, ok = QInputDialog.getText(
            self,
            "Reset password",
            "Enter your email address to receive a password reset link:",
            QLineEdit.EchoMode.Normal,
            self.username_input.text() if "@" in self.username_input.text() else "",
        )

        if ok and email:
            email = email.strip()
            if "@" not in email or "." not in email:
                QMessageBox.warning(self, "Invalid email", "Please enter a valid email address.")
                return

            result = auth_client.reset_password_email(email)
            if result["success"]:
                QMessageBox.information(
                    self,
                    "Email sent",
                    f"Password reset instructions have been sent to {email}.",
                )
            else:
                QMessageBox.warning(self, "Error", result["message"])

    def open_signup(self):
        """Open the signup page"""
        from signup import SignupWindow

        self.signup_window = SignupWindow()
        self.signup_window.signup_successful.connect(self.handle_signup_success)
        self.signup_window.show()
        self.close()

    def handle_signup_success(self, user):
        """Handle successful signup from signup page"""
        self.login_successful.emit(user)


if __name__ == "__main__":
    app = QApplication(sys.argv)
    window = LoginWindow()
    window.show()
    sys.exit(app.exec())
