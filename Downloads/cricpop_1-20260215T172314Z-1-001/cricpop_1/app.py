import sys
import os
from PyQt6.QtWidgets import (
    QApplication, QMainWindow, QWidget, QVBoxLayout, QHBoxLayout, QLabel,
    QPushButton, QTextEdit, QFileDialog, QSpacerItem, QSizePolicy, QMessageBox,
    QGraphicsOpacityEffect, QDialog
)
from PyQt6.QtCore import Qt, QPropertyAnimation, QEasingCurve
from PyQt6.QtGui import QPixmap, QFont, QPainter, QColor, QLinearGradient
from navbar import NavBar  # Import the navbar module
from prompt_processing import process_prompt, validate_prompt
from reel_approval_dialog import ReelApprovalDialog
from add_to_favourites_dialog import AddToFavouritesDialog


class VideoPromptApp(QMainWindow):
    def __init__(self, user=None):
        super().__init__()

        self.current_user = user  # Store logged-in user info

        self.setWindowTitle("Cricket Reel Generator")
        self.showMaximized()  # Full window

        # Main container for whole window
        central_widget = QWidget()
        self.setCentralWidget(central_widget)
        self.layout = QVBoxLayout()
        self.layout.setContentsMargins(0, 0, 0, 20)
        self.layout.setSpacing(20)
        central_widget.setLayout(self.layout)

        # Background image
        bg_path = os.path.join(os.path.dirname(__file__), "assets", "gradient_bg.jpg")
        if not os.path.exists(bg_path):
            try:
                width, height = 1920, 1080
                pix = QPixmap(width, height)
                grad = QLinearGradient(0, 0, 0, height)
                grad.setColorAt(0.0, QColor("#1f3b70"))
                grad.setColorAt(1.0, QColor("#4e9ce6"))
                painter = QPainter(pix)
                painter.fillRect(0, 0, width, height, grad)
                painter.end()
                pix.save(bg_path, "JPG", quality=85)
            except Exception:
                pass

        # Navbar (full-width)
        self.navbar = NavBar(self, user=self.current_user)
        self.layout.addWidget(self.navbar)

        # ===== Heading area (centered) =====
        self.logo_title_frame = QWidget()
        self.logo_title_frame.setMaximumWidth(960)
        head_layout = QVBoxLayout()
        head_layout.setAlignment(Qt.AlignmentFlag.AlignHCenter)
        head_layout.setSpacing(4)
        self.logo_title_frame.setLayout(head_layout)

        # Logo
        self.logo_label = QLabel()
        pixmap = QPixmap("assets/logo.png").scaled(
            96,
            96,
            Qt.AspectRatioMode.KeepAspectRatio,
            Qt.TransformationMode.SmoothTransformation,
        )
        self.logo_label.setPixmap(pixmap)
        head_layout.addWidget(self.logo_label, alignment=Qt.AlignmentFlag.AlignHCenter)

        # Title
        self.title_label = QLabel("Cricket Reel Generator")
        self.title_label.setFont(QFont("Segoe UI", 28, QFont.Weight.Bold))
        self.title_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.title_label.setStyleSheet("color: #ffffff;")
        head_layout.addWidget(self.title_label)

        # Subtitle
        self.subtitle_label = QLabel(
            "Describe the reel you want, attach a highlight video, and generate a custom reel."
        )
        self.subtitle_label.setFont(QFont("Segoe UI", 11))
        self.subtitle_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.subtitle_label.setStyleSheet("color: #e0ecff;")
        head_layout.addWidget(self.subtitle_label)

        self.layout.addWidget(self.logo_title_frame, alignment=Qt.AlignmentFlag.AlignHCenter)

        # ===== Central content card =====
        self.content_card = QWidget()
        self.content_card.setMaximumWidth(1050)
        self.content_card.setStyleSheet("""
            QWidget {
                background-color: rgba(255,255,255,0.96);
                border-radius: 18px;
                border: 1px solid rgba(0,0,0,0.03);
            }
        """)
        content_layout = QVBoxLayout(self.content_card)
        content_layout.setContentsMargins(24, 20, 24, 20)
        content_layout.setSpacing(16)

        # Step indicator row
        step_row = QHBoxLayout()
        step_row.setSpacing(16)

        def _step_label(number: str, text: str):
            w = QWidget()
            l = QHBoxLayout(w)
            l.setContentsMargins(0, 0, 0, 0)
            l.setSpacing(8)
            circle = QLabel(number)
            circle.setAlignment(Qt.AlignmentFlag.AlignCenter)
            circle.setFixedSize(26, 26)
            circle.setStyleSheet("""
                QLabel {
                    background-color: #0078d4;
                    color: white;
                    border-radius: 13px;
                    font-weight: bold;
                }
            """)
            t = QLabel(text)
            t.setStyleSheet("color: #333333;")
            t.setFont(QFont("Segoe UI", 10, QFont.Weight.DemiBold))
            l.addWidget(circle)
            l.addWidget(t)
            return w

        step_row.addWidget(_step_label("1", "Write prompt"))
        step_row.addWidget(_step_label("2", "Upload video"))
        step_row.addWidget(_step_label("3", "Generate reel"))
        step_row.addStretch(1)
        content_layout.addLayout(step_row)

        # ===== Two-column main area =====
        main_row = QHBoxLayout()
        main_row.setSpacing(16)
        content_layout.addLayout(main_row)

        # ----- LEFT: Prompt panel -----
        self.prompt_card = QWidget()
        self.prompt_card.setStyleSheet("""
            QWidget {
                background-color: #f9fbff;
                border-radius: 14px;
                border: 1px solid #e0e6f4;
            }
        """)
        prompt_layout = QVBoxLayout(self.prompt_card)
        prompt_layout.setContentsMargins(14, 14, 14, 14)
        prompt_layout.setSpacing(8)

        prompt_label = QLabel("Prompt")
        prompt_label.setFont(QFont("Segoe UI", 13, QFont.Weight.Bold))
        prompt_layout.addWidget(prompt_label)

        prompt_helper = QLabel(
            "Example: “Show only sixes by Babar Azam.”"
        )
        prompt_helper.setFont(QFont("Segoe UI", 9))
        prompt_helper.setStyleSheet("color: #666666;")
        prompt_helper.setWordWrap(True)
        prompt_layout.addWidget(prompt_helper)

        self.prompt_box = QTextEdit()
        self.prompt_box.setFont(QFont("Segoe UI", 11))
        self.prompt_box.setPlaceholderText("Describe the shots, player and conditions you want to see...")
        self.prompt_box.setMinimumHeight(120)
        self.prompt_box.setStyleSheet("""
            QTextEdit {
                background: #ffffff;
                border: 1px solid #ccd6ea;
                border-radius: 10px;
                padding: 8px;
                color: #111111;
            }
            QTextEdit:focus {
                border: 1px solid #0078d4;
            }
        """)
        prompt_layout.addWidget(self.prompt_box)

        main_row.addWidget(self.prompt_card, stretch=3)

        # ----- RIGHT: Video panel -----
        self.video_card = QWidget()
        self.video_card.setStyleSheet("""
            QWidget {
                background-color: #fdfdfd;
                border-radius: 14px;
                border: 1px solid #e4e4e4;
            }
        """)
        video_layout = QVBoxLayout(self.video_card)
        video_layout.setContentsMargins(14, 14, 14, 14)
        video_layout.setSpacing(8)

        upload_label = QLabel("Highlight video")
        upload_label.setFont(QFont("Segoe UI", 13, QFont.Weight.Bold))
        video_layout.addWidget(upload_label)

        upload_helper = QLabel("Supported formats: MP4, MKV, AVI, MOV")
        upload_helper.setFont(QFont("Segoe UI", 9))
        upload_helper.setStyleSheet("color: #666666;")
        video_layout.addWidget(upload_helper)

        self.video_preview = QLabel("Drag & drop video here or click Browse")
        self.video_preview.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.video_preview.setMinimumHeight(80)
        self.video_preview.setWordWrap(True)
        self.video_preview.setStyleSheet("""
            QLabel {
                background: #f6f8fc;
                border: 2px dashed rgba(153,153,153,0.7);
                border-radius: 10px;
                color: #555555;
                font-size: 10.5pt;
            }
        """)
        video_layout.addWidget(self.video_preview)

        self.upload_button = QPushButton("Browse Video")
        self.upload_button.setFont(QFont("Segoe UI", 11))
        self.upload_button.setFixedHeight(40)
        self.upload_button.clicked.connect(self.upload_video)
        self.upload_button.setStyleSheet("""
            QPushButton {
                background-color: #0078d4;
                color: #ffffff;
                border-radius: 10px;
                padding: 6px 12px;
            }
            QPushButton:hover { background-color: #005fa3; }
        """)
        self.upload_button.setCursor(Qt.CursorShape.PointingHandCursor)
        video_layout.addWidget(self.upload_button)

        small_hint = QLabel("Tip: Give a clear and specific prompt for the best results.")
        small_hint.setFont(QFont("Segoe UI", 8))
        small_hint.setStyleSheet("color: #777777;")
        small_hint.setWordWrap(True)
        video_layout.addWidget(small_hint)

        video_layout.addStretch(1)

        main_row.addWidget(self.video_card, stretch=2)

        self.layout.addWidget(self.content_card, alignment=Qt.AlignmentFlag.AlignHCenter)

        # ===== Bottom controls =====
        self.submit_button = QPushButton("Generate Reel")
        self.submit_button.setFont(QFont("Segoe UI", 14, QFont.Weight.Bold))
        self.submit_button.setFixedHeight(48)
        self.submit_button.clicked.connect(self.generate_reel)
        self.submit_button.setStyleSheet("""
            QPushButton {
                background-color: #28a745;
                color: #ffffff;
                border-radius: 14px;
                padding: 10px 20px;
            }
            QPushButton:hover { background-color: #218838; }
            QPushButton:pressed { background-color: #1e7e34; }
        """)
        self.submit_button.setCursor(Qt.CursorShape.PointingHandCursor)
        self.submit_button.setMaximumWidth(260)
        self.layout.addWidget(self.submit_button, alignment=Qt.AlignmentFlag.AlignHCenter)

        # Status label
        self.status_label = QLabel("")
        self.status_label.setFont(QFont("Segoe UI", 9))
        self.status_label.setStyleSheet("color: #f0f0f0;")
        self.status_label.setAlignment(Qt.AlignmentFlag.AlignHCenter)
        self.layout.addWidget(self.status_label)

        # Spacer at bottom
        self.bottom_spacer = QSpacerItem(
            20, 40, QSizePolicy.Policy.Minimum, QSizePolicy.Policy.Expanding
        )
        self.layout.addSpacerItem(self.bottom_spacer)

        self.dark_mode = False
        self.apply_theme(self.dark_mode)

        # Drag & drop
        self.video_preview.setAcceptDrops(True)
        self.video_preview.dragEnterEvent = self.drag_enter
        self.video_preview.dropEvent = self.drop_file

    def showEvent(self, event):
        """Add fade-in animation when window is shown"""
        super().showEvent(event)
        if not hasattr(self, '_animated'):
            self._animated = True
            self.opacity_effect = QGraphicsOpacityEffect(self)
            self.setGraphicsEffect(self.opacity_effect)

            self.fade_animation = QPropertyAnimation(self.opacity_effect, b"opacity")
            self.fade_animation.setDuration(500)
            self.fade_animation.setStartValue(0.0)
            self.fade_animation.setEndValue(1.0)
            self.fade_animation.setEasingCurve(QEasingCurve.Type.InOutQuad)
            self.fade_animation.start()

    # Drag & Drop
    def drag_enter(self, event):
        if event.mimeData().hasUrls():
            event.accept()
        else:
            event.ignore()

    def drop_file(self, event):
        urls = event.mimeData().urls()
        if urls:
            path = urls[0].toLocalFile()
            self.video_path = path
            self.video_preview.setText(f"Selected: {os.path.basename(path)}")

    def upload_video(self):
        file_path, _ = QFileDialog.getOpenFileName(
            self,
            "Select Video",
            "",
            "Video Files (*.mp4 *.mkv *.avi *.mov)"
        )
        if file_path:
            self.video_path = file_path
            self.video_preview.setText(f"Selected: {os.path.basename(file_path)}")

    def _build_favourite_text(self, prompt: str, event: str | None, player: str | None) -> str:
        """Helper to build the text that will be stored in favourites."""
        parts = []
        if player:
            parts.append(player.title())
        if event:
            if parts:
                parts[-1] = f"{parts[-1]} – {event.upper()}"
            else:
                parts.append(event.upper())
        header = " | ".join(parts) if parts else "Highlight Reel"
        return f"{header} | Prompt: {prompt}"

    def generate_reel(self):
        """Handle the reel generation process"""
        from auth import auth_client  # local import to avoid circular issues

        prompt = self.prompt_box.toPlainText().strip()

        # Validate prompt
        is_valid, error_msg = validate_prompt(prompt)
        if not is_valid:
            QMessageBox.warning(self, "Invalid Prompt", error_msg)
            self.prompt_box.setFocus()
            return

        # Check if video is uploaded
        if not self.video_path:
            QMessageBox.warning(self, "No Video", "Please upload a video file first.")
            return

        # UI state: show status + disable button
        self.status_label.setText("Processing prompt and analyzing video...")
        self.submit_button.setEnabled(False)

        try:
            result = process_prompt(prompt, self.video_path)

            status = result.get('status')
            if status == 'success':
                user_id = None
                if self.current_user and self.current_user.get('id'):
                    user_id = self.current_user['id']
                    auth_client.save_user_prompt(user_id, prompt)

                event = result.get('event') or ""
                player = result.get('player') or ""

                approval_dialog = ReelApprovalDialog(
                    event=event,
                    player=player,
                    prompt=prompt,
                    parent=self
                )
                dlg_result = approval_dialog.exec()
                approved_flag = bool(getattr(approval_dialog, "approved", False))

                if not dlg_result or not approved_flag:
                    if user_id:
                        auth_client.save_reel_decision(
                            user_id=user_id,
                            prompt_text=prompt,
                            video_path=self.video_path,
                            event=event,
                            player=player,
                            decision='disapproved'
                        )
                    self.status_label.setText("Reel was disapproved.")
                    QMessageBox.information(self, "Reel Disapproved", "You disapproved this reel.")
                    return

                # Approved
                if user_id:
                    auth_client.save_reel_decision(
                        user_id=user_id,
                        prompt_text=prompt,
                        video_path=self.video_path,
                        event=event,
                        player=player,
                        decision='approved'
                    )

                favourites_dialog = AddToFavouritesDialog(
                    player=player or "this player", 
                    event=event or "these highlights", 
                    parent=self
                )
                fav_result = favourites_dialog.exec()

                if fav_result == QDialog.DialogCode.Accepted and getattr(favourites_dialog, "add_to_favourites", False):
                    if not user_id:
                        QMessageBox.warning(
                            self,
                            "Not Logged In",
                            "Reel approved, but you are not logged in, so it cannot be saved to favourites."
                        )
                        self.status_label.setText("Reel approved (not saved, user not logged in).")
                        return

                    favourite_text = self._build_favourite_text(prompt, event, player)
                    save_resp = auth_client.add_favorite_text(user_id, favourite_text)

                    self.status_label.setText("Reel approved and saved to favourites.")
                    QMessageBox.information(
                        self,
                        "Favourite",
                        save_resp.get('message', 'Reel added to favourites.')
                    )
                else:
                    self.status_label.setText("Reel approved (not added to favourites).")
                    QMessageBox.information(
                        self,
                        "Reel Approved",
                        "Reel approved but not added to favourites."
                    )

            elif status == 'warning':
                self.status_label.setText("Prompt matched partially.")
                QMessageBox.warning(
                    self,
                    "Partial Match",
                    result.get('message', 'Could not fully process the prompt')
                )
            elif status == 'error':
                self.status_label.setText("Prompt could not be processed.")
                QMessageBox.warning(
                    self,
                    "Prompt Not Recognized",
                    result.get('message', 'Could not process the prompt')
                )
                self.prompt_box.setFocus()
            else:
                self.status_label.setText("An unknown error occurred while processing.")
                QMessageBox.warning(
                    self,
                    "Processing Error",
                    result.get('message', 'Unknown error occurred')
                )
        except Exception as e:
            self.status_label.setText("An unexpected error occurred.")
            QMessageBox.critical(self, "Error", f"An error occurred: {str(e)}")
        finally:
            self.submit_button.setEnabled(True)

    # ----- Theme applying from navbar -----
    def apply_theme(self, dark_mode):
        self.dark_mode = dark_mode
        if self.dark_mode:
            self.setStyleSheet("""
                QMainWindow { 
                    background-color: #1e1e2f;
                    border-image: url(assets/gradient.jpg) 0 0 0 0 stretch stretch;
                }
                QLabel { color: #f0f0f0; }
                QTextEdit {
                    background-color: #2e2e3e;
                    color: #f0f0f0;
                    border: 2px solid #555555;
                    border-radius: 12px;
                    padding: 10px;
                }
                QTextEdit:focus { border: 2px solid #ff9c00; }
                QPushButton { background-color: #ff9c00; color: #1e1e2f; border-radius: 12px; padding: 10px; }
                QPushButton:hover { background-color: #e08800; }
                QPushButton:pressed { background-color: #b06a00; }
            """)
        else:
            self.setStyleSheet("""
                QMainWindow { 
                    background-color: #f7f9fc;
                    border-image: url(assets/gradient_bg.jpg) 0 0 0 0 stretch stretch;
                }
                QLabel { color: #333; }
                QTextEdit {
                    background: white;
                    border: 2px solid #cfd8e3;
                    border-radius: 12px;
                    padding: 10px;
                }
                QTextEdit:focus { border: 2px solid #0078d4; }
                QPushButton { background-color: #0078d4; color: white; border-radius: 12px; padding: 10px; }
                QPushButton:hover { background-color: #005fa3; }
                QPushButton:pressed { background-color: #003e6b; }
            """)

    def show_home_page(self):
        # Clear everything except navbar
        for i in reversed(range(self.layout.count())):
            item = self.layout.itemAt(i)
            widget = item.widget()
            if widget and widget != self.navbar:
                self.layout.removeWidget(widget)
                widget.setParent(None)
            elif widget is None:
                # spacer
                self.layout.removeItem(item)

        # Re-add heading, content card, button, status, spacer
        self.layout.addWidget(self.logo_title_frame, alignment=Qt.AlignmentFlag.AlignHCenter)
        self.layout.addWidget(self.content_card, alignment=Qt.AlignmentFlag.AlignHCenter)
        self.layout.addWidget(self.submit_button, alignment=Qt.AlignmentFlag.AlignHCenter)
        self.layout.addWidget(self.status_label)
        self.layout.addSpacerItem(self.bottom_spacer)

if __name__ == "__main__":
    from PyQt6.QtWidgets import QApplication
    import sys
    from session_manager import session_manager

    app = QApplication(sys.argv)

    # 1) Check existing session
    saved_user = session_manager.load_session()

    if saved_user:
        # User pehle se logged in hai → direct main app khol do
        from app import VideoPromptApp  # agar same file me ho to sirf VideoPromptApp use karo
        main_window = VideoPromptApp(user=saved_user)
        main_window.show()
    else:
        # Session nahi hai → pehle login dikhayo
        from login import LoginWindow

        login_window = LoginWindow()

        def on_login_success(user):
            """Login successful hone ke baad main window open karo"""
            from app import VideoPromptApp  # same file case me zarurat na ho, warna adjust karo
            main_window = VideoPromptApp(user=user)
            main_window.show()
            # reference save karein taki GC se na mare
            login_window.main_window = main_window

        login_window.login_successful.connect(on_login_success)
        login_window.show()

    sys.exit(app.exec())
