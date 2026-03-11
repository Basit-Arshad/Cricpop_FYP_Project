# add_to_favourites_dialog.py

from PyQt6.QtWidgets import (
    QDialog,
    QVBoxLayout,
    QLabel,
    QPushButton,
    QHBoxLayout,
    QWidget,
)
from PyQt6.QtCore import Qt
from PyQt6.QtGui import QFont


class AddToFavouritesDialog(QDialog):
    """
    Enhanced dialog to ask: Do you want to add this reel to favourites?
    Features a more visually appealing interface with icons and better layout.
    Usage:
        dlg = AddToFavouritesDialog(player="Virat Kohli", event="Sixes")
        if dlg.exec() == QDialog.DialogCode.Accepted and dlg.add_to_favourites:
            # user chose yes
    """

    def __init__(self, player: str = "", event: str = "", parent: QWidget | None = None):
        super().__init__(parent)
        self.setWindowTitle("Add to Favourites")
        self.setModal(True)
        self.add_to_favourites = False
        
        self.player = player or "this player"
        self.event = event or "these highlights"

        self._build_ui()

    def _build_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(25, 25, 25, 25)
        layout.setSpacing(20)

        # Header with icon
        header_layout = QHBoxLayout()
        header_layout.setSpacing(15)
        
        # Heart icon label
        icon_label = QLabel("❤️")
        icon_label.setStyleSheet("font-size: 28px;")
        
        # Title
        title_label = QLabel("Add to Favourites")
        title_label.setFont(QFont("Segoe UI", 16, QFont.Weight.Bold))
        title_label.setStyleSheet("color: #e74c3c;")
        
        header_layout.addWidget(icon_label)
        header_layout.addWidget(title_label)
        header_layout.addStretch()
        
        layout.addLayout(header_layout)

        # Main content
        content_label = QLabel(f"Would you like to save {self.player}'s {self.event} highlights to your favourites?")
        content_label.setWordWrap(True)
        content_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        content_label.setFont(QFont("Segoe UI", 11))
        content_label.setStyleSheet("color: #2c3e50; padding: 0 10px;")
        
        # Info text
        info_label = QLabel("Favourited reels are saved for quick access in your profile.")
        info_label.setWordWrap(True)
        info_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        info_label.setFont(QFont("Segoe UI", 9))
        info_label.setStyleSheet("color: #7f8c8d; font-style: italic;")

        layout.addWidget(content_label)
        layout.addWidget(info_label)

        # Buttons
        btn_row = QHBoxLayout()
        btn_row.setSpacing(15)

        no_btn = QPushButton("Not Now")
        yes_btn = QPushButton("Add to Favourites")
        
        # Style buttons
        no_btn.setStyleSheet("""
            QPushButton {
                background-color: #ffffff;
                border: 1px solid #bdc3c7;
                border-radius: 8px;
                padding: 12px 20px;
                color: #7f8c8d;
                font-weight: 500;
                min-width: 120px;
            }
            QPushButton:hover {
                background-color: #f8f9fa;
                border: 1px solid #95a5a6;
            }
        """)
        
        yes_btn.setStyleSheet("""
            QPushButton {
                background-color: #e74c3c;
                border: none;
                border-radius: 8px;
                padding: 12px 20px;
                color: white;
                font-weight: 600;
                min-width: 120px;
            }
            QPushButton:hover {
                background-color: #c0392b;
            }
            QPushButton:pressed {
                background-color: #a93226;
            }
        """)

        no_btn.clicked.connect(self._on_no)
        yes_btn.clicked.connect(self._on_yes)

        btn_row.addStretch()
        btn_row.addWidget(no_btn)
        btn_row.addWidget(yes_btn)
        btn_row.addStretch()

        layout.addLayout(btn_row)

        self.setLayout(layout)
        self.resize(450, 250)
        self.setStyleSheet("background-color: #ffffff;")

    def _on_yes(self):
        self.add_to_favourites = True
        self.accept()

    def _on_no(self):
        self.add_to_favourites = False
        self.reject()