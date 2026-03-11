# reel_approval_dialog.py

from PyQt6.QtWidgets import (
    QDialog,
    QVBoxLayout,
    QLabel,
    QPushButton,
    QHBoxLayout,
    QWidget,
    QTextEdit,
)
from PyQt6.QtCore import Qt
from PyQt6.QtGui import QFont


class ReelApprovalDialog(QDialog):
    """
    Dialog to show generated reel preview and ask user: Approve reel / Disapprove reel.
    Usage:
        dlg = ReelApprovalDialog(event=..., player=..., prompt=...)
        if dlg.exec() == QDialog.DialogCode.Accepted and dlg.approved:
            # user approved
    """

    def __init__(self, event: str, player: str, prompt: str, parent: QWidget | None = None):
        super().__init__(parent)
        self.setWindowTitle("Review & Approve Reel")
        self.setModal(True)
        self.approved = False  # public flag

        self.event = event or "N/A"
        self.player = player or "N/A"
        self.prompt = prompt or ""

        self._build_ui()

    def _build_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(20, 20, 20, 20)
        layout.setSpacing(16)

        # --- Header section ---
        title_label = QLabel("Review Generated Reel")
        title_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        title_label.setStyleSheet(
            "font-size: 18px; font-weight: 600; color: #2c3e50;"
        )

        # Player and event info
        info_text = (
            f"<b>Player:</b> {self.player}<br>"
            f"<b>Event:</b> {self.event}"
        )
        info_label = QLabel(info_text)
        info_label.setWordWrap(True)
        info_label.setStyleSheet("font-size: 11px; color: #34495e;")

        layout.addWidget(title_label)
        layout.addWidget(info_label)

        # --- Reel Preview Section ---
        preview_card = QWidget()
        preview_card.setStyleSheet("""
            QWidget {
                background-color: #ffffff;
                border-radius: 12px;
                border: 1px solid #e1e8ed;
            }
        """)
        pv_layout = QVBoxLayout(preview_card)
        pv_layout.setContentsMargins(14, 14, 14, 14)
        pv_layout.setSpacing(8)

        preview_title = QLabel("Reel Preview")
        preview_title.setFont(QFont("Segoe UI", 11, QFont.Weight.Bold))
        preview_title.setStyleSheet("color: #2c3e50;")

        # Visual preview box (similar to reel_detail_window.py)
        preview_box = QWidget()
        preview_box.setMinimumHeight(200)
        preview_box.setStyleSheet("""
            QWidget {
                background: qlineargradient(x1:0, y1:0, x2:1, y2:1, stop:0 #f8f9fa, stop:1 #e9ecef);
                border-radius: 14px;
                border: 2px dashed #ced4da;
            }
        """)
        pb_layout = QVBoxLayout(preview_box)
        pb_layout.setContentsMargins(0, 0, 0, 0)
        pb_layout.setSpacing(6)

        # Play icon
        play_circle = QLabel("▶")
        play_circle.setAlignment(Qt.AlignmentFlag.AlignCenter)
        play_circle.setFixedSize(64, 64)
        play_circle.setStyleSheet("""
            QLabel {
                background-color: #3498db;
                color: white;
                border-radius: 32px;
                font-size: 26px;
                font-weight: bold;
            }
        """)

        play_caption = QLabel("Generated Highlight Reel")
        play_caption.setAlignment(Qt.AlignmentFlag.AlignCenter)
        play_caption.setStyleSheet("color: #7f8c8d; font-weight: 500;")
        play_caption.setWordWrap(True)

        pb_layout.addStretch(1)
        pb_layout.addWidget(play_circle, alignment=Qt.AlignmentFlag.AlignHCenter)
        pb_layout.addWidget(play_caption)
        pb_layout.addStretch(1)

        pv_layout.addWidget(preview_title)
        pv_layout.addWidget(preview_box)

        layout.addWidget(preview_card)

        # --- Prompt Section ---
        prompt_title = QLabel("Generation Prompt:")
        prompt_title.setFont(QFont("Segoe UI", 10, QFont.Weight.Bold))
        prompt_title.setStyleSheet("margin-top: 8px; color: #2c3e50;")

        prompt_display = QTextEdit()
        prompt_display.setReadOnly(True)
        prompt_display.setText(self.prompt)
        prompt_display.setMaximumHeight(100)
        prompt_display.setStyleSheet("""
            QTextEdit {
                background-color: #ffffff;
                border-radius: 8px;
                border: 1px solid #ced4da;
                padding: 8px;
                color: #2c3e50;
                font-family: Consolas, monospace;
                font-size: 9pt;
            }
        """)

        layout.addWidget(prompt_title)
        layout.addWidget(prompt_display)

        # --- Approval Question ---
        question_label = QLabel("Do you want to approve this reel?")
        question_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        question_label.setStyleSheet("margin-top: 8px; font-size: 12pt; font-weight: 500; color: #2c3e50;")

        # --- Buttons ---
        btn_row = QHBoxLayout()
        btn_row.setSpacing(15)

        disapprove_btn = QPushButton("Disapprove")
        approve_btn = QPushButton("Approve Reel")

        disapprove_btn.clicked.connect(self._on_disapprove)
        approve_btn.clicked.connect(self._on_approve)

        disapprove_btn.setStyleSheet("""
            QPushButton {
                padding: 10px 24px;
                border-radius: 6px;
                background-color: #ffffff;
                border: 1px solid #e1e8ed;
                color: #7f8c8d;
                font-weight: 500;
            }
            QPushButton:hover {
                background-color: #f8f9fa;
                border: 1px solid #ced4da;
            }
        """)
        
        approve_btn.setStyleSheet("""
            QPushButton {
                padding: 10px 24px;
                border-radius: 6px;
                background-color: #27ae60;
                color: white;
                font-weight: 600;
            }
            QPushButton:hover {
                background-color: #219653;
            }
        """)

        btn_row.addStretch()
        btn_row.addWidget(disapprove_btn)
        btn_row.addWidget(approve_btn)
        btn_row.addStretch()

        layout.addWidget(question_label)
        layout.addLayout(btn_row)

        self.setLayout(layout)
        self.resize(520, 550)

    def _on_approve(self):
        self.approved = True
        self.accept()

    def _on_disapprove(self):
        self.approved = False
        self.reject()