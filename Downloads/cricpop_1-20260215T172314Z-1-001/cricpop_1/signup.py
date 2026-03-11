"""
Signup Page for Cricket Reel Generator (CricPop)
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


class SignupWindow(QMainWindow):
    # Emits user data dict on successful signup
    signup_successful = pyqtSignal(object)

    def __init__(self):
        super().__init__()
        self.setWindowTitle("Sign up • CricPop")
        self.showMaximized()
        self.setMinimumSize(900, 600)

        # ---------- Background gradient ----------
        pal = self.palette()
        grad = QLinearGradient(0, 0, 0, 1)
        grad.setCoordinateMode(QLinearGradient.CoordinateMode.ObjectBoundingMode)
        grad.setColorAt(0.0, QColor("#eef2ff"))
        grad.setColorAt(1.0, QColor("#e2e8f0"))
        pal.setBrush(QPalette.ColorRole.Window, grad)
        self.setPalette(pal)

        # Main widget/layout
        main_widget = QWidget()
        self.setCentralWidget(main_widget)

        main_layout = QHBoxLayout()
        main_layout.setContentsMargins(0, 0, 0, 0)
        main_layout.setSpacing(0)
        main_widget.setLayout(main_layout)

        # ====================================================
        # LEFT PANEL – Hero image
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
            self.hero_label.setStyleSheet("""
                QLabel {
                    background: qlineargradient(x1:0, y1:0, x2:0, y2:1,
                        stop:0 #0f172a, stop:1 #1d4ed8);
                    color: white;
                    font-size: 26pt;
                    font-weight: bold;
                }
            """)
            self.hero_label.setText("CricPop\nCreate your account")
        left_layout.addWidget(self.hero_label)

        main_layout.addWidget(self.left_panel, 1)

        # ====================================================
        # RIGHT PANEL – Signup card
        # ====================================================
        right_root = QWidget()
        right_layout = QVBoxLayout()
        right_layout.setContentsMargins(40, 30, 40, 30)
        right_layout.setSpacing(10)
        right_root.setLayout(right_layout)

        product_label = QLabel("CricPop • Cricket Reel Generator")
        product_label.setAlignment(Qt.AlignmentFlag.AlignRight)
        product_label.setFont(QFont("Segoe UI", 9))
        product_label.setStyleSheet("color: #64748b; margin-bottom: 10px;")
        right_layout.addWidget(product_label)

        card = QFrame()
        card.setObjectName("signupCard")
        card.setStyleSheet("""
            QFrame#signupCard {
                background-color: rgba(255,255,255,0.98);
                border-radius: 18px;
                border: 1px solid #dbe3f0;
            }
        """)
        card_layout = QVBoxLayout()
        card_layout.setContentsMargins(40, 32, 40, 32)
        card_layout.setSpacing(14)
        card.setLayout(card_layout)

        # Title / subtitle
        title = QLabel("Create your CricPop account")
        title.setFont(QFont("Segoe UI", 24, QFont.Weight.Bold))
        title.setStyleSheet("color: #0f172a; margin-bottom: 2px;")
        card_layout.addWidget(title)

        subtitle = QLabel("Sign up to generate AI-assisted cricket highlight reels.")
        subtitle.setFont(QFont("Segoe UI", 11))
        subtitle.setStyleSheet("color: #6b7280; margin-bottom: 14px;")
        card_layout.addWidget(subtitle)

        line = QFrame()
        line.setFrameShape(QFrame.Shape.HLine)
        line.setFrameShadow(QFrame.Shadow.Sunken)
        line.setStyleSheet("color: #e2e8f0;")
        card_layout.addWidget(line)

        # Full name
        name_label = QLabel("Full name")
        name_label.setFont(QFont("Segoe UI", 10))
        name_label.setStyleSheet("color: #111827; margin-top: 4px; margin-bottom: 3px;")
        card_layout.addWidget(name_label)

        self.name_input = QLineEdit()
        self.name_input.setPlaceholderText("e.g. Babar Azam")
        self.name_input.setFont(QFont("Segoe UI", 11))
        self.name_input.setMinimumHeight(42)
        self.name_input.setStyleSheet("""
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
        card_layout.addWidget(self.name_input)

        # Email
        email_label = QLabel("Email")
        email_label.setFont(QFont("Segoe UI", 10))
        email_label.setStyleSheet("color: #111827; margin-top: 10px; margin-bottom: 3px;")
        card_layout.addWidget(email_label)

        self.email_input = QLineEdit()
        self.email_input.setPlaceholderText("e.g. you@cricpop.com")
        self.email_input.setFont(QFont("Segoe UI", 11))
        self.email_input.setMinimumHeight(42)
        self.email_input.setStyleSheet("""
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
        card_layout.addWidget(self.email_input)

        # Password
        pw_label = QLabel("Password")
        pw_label.setFont(QFont("Segoe UI", 10))
        pw_label.setStyleSheet("color: #111827; margin-top: 10px; margin-bottom: 3px;")
        card_layout.addWidget(pw_label)

        self.password_input = QLineEdit()
        self.password_input.setPlaceholderText("At least 6 characters")
        self.password_input.setFont(QFont("Segoe UI", 11))
        self.password_input.setMinimumHeight(42)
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
        card_layout.addWidget(self.password_input)

        # Confirm password
        cpw_label = QLabel("Confirm password")
        cpw_label.setFont(QFont("Segoe UI", 10))
        cpw_label.setStyleSheet("color: #111827; margin-top: 10px; margin-bottom: 3px;")
        card_layout.addWidget(cpw_label)

        self.confirm_password_input = QLineEdit()
        self.confirm_password_input.setPlaceholderText("Re-enter your password")
        self.confirm_password_input.setFont(QFont("Segoe UI", 11))
        self.confirm_password_input.setMinimumHeight(42)
        self.confirm_password_input.setEchoMode(QLineEdit.EchoMode.Password)
        self.confirm_password_input.setStyleSheet("""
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
        self.confirm_password_input.returnPressed.connect(self.handle_signup)
        card_layout.addWidget(self.confirm_password_input)

        # Small hint
        pw_hint = QLabel("We’ll only use your email to secure your account and sign you in.")
        pw_hint.setWordWrap(True)
        pw_hint.setFont(QFont("Segoe UI", 8))
        pw_hint.setStyleSheet("color: #9ca3af; margin-top: 4px; margin-bottom: 8px;")
        card_layout.addWidget(pw_hint)

        # Sign up button
        self.signup_button = QPushButton("Create account")
        self.signup_button.setFont(QFont("Segoe UI", 12, QFont.Weight.Bold))
        self.signup_button.setMinimumHeight(46)
        self.signup_button.setCursor(Qt.CursorShape.PointingHandCursor)
        self.signup_button.clicked.connect(self.handle_signup)
        self.signup_button.setStyleSheet("""
            QPushButton {
                background: qlineargradient(x1:0,y1:0,x2:1,y2:0,
                    stop:0 #16a34a, stop:1 #15803d);
                color: #ffffff;
                border-radius: 999px;
                border: none;
            }
            QPushButton:hover {
                background: qlineargradient(x1:0,y1:0,x2:1,y2:0,
                    stop:0 #15803d, stop:1 #166534);
            }
            QPushButton:pressed {
                background: qlineargradient(x1:0,y1:0,x2:1,y2:0,
                    stop:0 #166534, stop:1 #14532d);
            }
        """)
        card_layout.addWidget(self.signup_button)

        # "Already have account" link
        bottom_row = QWidget()
        br_layout = QHBoxLayout()
        br_layout.setContentsMargins(0, 10, 0, 0)
        br_layout.setSpacing(4)
        bottom_row.setLayout(br_layout)

        have_text = QLabel("Already have an account?")
        have_text.setFont(QFont("Segoe UI", 10))
        have_text.setStyleSheet("color: #6b7280;")
        br_layout.addWidget(have_text)

        self.login_link = QLabel(
            "<a href='#' style='color:#2563eb; text-decoration:none; font-weight:600;'>Sign in</a>"
        )
        self.login_link.setFont(QFont("Segoe UI", 10))
        self.login_link.setTextFormat(Qt.TextFormat.RichText)
        self.login_link.setOpenExternalLinks(False)
        self.login_link.setCursor(Qt.CursorShape.PointingHandCursor)
        self.login_link.linkActivated.connect(self.open_login)
        br_layout.addWidget(self.login_link)

        br_layout.addStretch(1)
        card_layout.addWidget(bottom_row)

        right_layout.addWidget(card, 0, Qt.AlignmentFlag.AlignHCenter | Qt.AlignmentFlag.AlignVCenter)

        footer = QLabel("© 2025 CricPop.")
        footer.setAlignment(Qt.AlignmentFlag.AlignCenter)
        footer.setFont(QFont("Segoe UI", 8))
        footer.setStyleSheet("color: #9ca3af; margin-top: 8px;")
        right_layout.addWidget(footer)

        main_layout.addWidget(right_root, 1)

    # ----------------------------------------------------
    # Animations & resize
    # ----------------------------------------------------
    def showEvent(self, event):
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

    # ----------------------------------------------------
    # Signup logic
    # ----------------------------------------------------
    def handle_signup(self):
        """Validate and create new user"""
        name = self.name_input.text().strip()
        email = self.email_input.text().strip()
        password = self.password_input.text().strip()
        confirm = self.confirm_password_input.text().strip()

        if not name:
            QMessageBox.warning(self, "Error", "Please enter your full name.")
            self.name_input.setFocus()
            return

        if not email:
            QMessageBox.warning(self, "Error", "Please enter your email address.")
            self.email_input.setFocus()
            return

        if "@" not in email or "." not in email:
            QMessageBox.warning(self, "Invalid email", "Please enter a valid email address.")
            self.email_input.setFocus()
            return

        if not password:
            QMessageBox.warning(self, "Error", "Please enter a password.")
            self.password_input.setFocus()
            return

        if len(password) < 6:
            QMessageBox.warning(self, "Weak password", "Password must be at least 6 characters.")
            self.password_input.setFocus()
            return

        if password != confirm:
            QMessageBox.warning(self, "Mismatch", "Passwords do not match.")
            self.confirm_password_input.clear()
            self.confirm_password_input.setFocus()
            return

        # Call auth_client to sign up
        # Adjust this call if your auth_client has a slightly different API.
        result = auth_client.sign_up(email=email, password=password, username=name)

        if result.get("success"):
            # Save session & emit signal
            from session_manager import session_manager

            user = result.get("user")
            user_data = {
                "email": email,
                "id": getattr(user, "id", None) if user else None,
                "user_metadata": getattr(user, "user_metadata", {}) if user else {"full_name": name},
            }
            session_manager.save_session(user_data)

            QMessageBox.information(self, "Account created", "Your CricPop account has been created.")
            self.signup_successful.emit(user_data)
            self.close()
        else:
            QMessageBox.warning(self, "Signup failed", result.get("message", "Could not create account."))

    def open_login(self):
        """Open login window from signup screen"""
        from login import LoginWindow
        login_window = LoginWindow()
        # Forward login_successful to whoever is listening to signup_successful
        login_window.login_successful.connect(self.signup_successful.emit)
        login_window.show()
        self.close()


if __name__ == "__main__":
    app = QApplication(sys.argv)
    win = SignupWindow()
    win.show()
    sys.exit(app.exec())
