# reel_detail_window.py

from PyQt6.QtWidgets import (
    QDialog, QWidget, QVBoxLayout, QHBoxLayout, QLabel,
    QTextEdit, QSizePolicy
)
    # Ensure size policy import is included
from PyQt6.QtGui import QFont
from PyQt6.QtCore import Qt


class ReelDetailWindow(QDialog):
    """
    Text-first Reel Detail window.

    - Left: reel preview area (future video player).
    - Top: player name + event badge + summary.
    - Middle: event chips + player info card (with initials avatar).
    - Bottom: original prompt.
    """

    def __init__(self, player, readable_event, prompt_text, favourite_header="", parent=None):
        super().__init__(parent)

        self.player = player or "Unknown Player"
        self.readable_event = readable_event or "highlights"
        self.prompt_text = prompt_text or ""
        self.favourite_header = favourite_header or ""

        self.setWindowTitle(f"Reel Details – {self.player}")
        self.setMinimumSize(800, 500)

        self._build_ui()

    # -------------------------
    # UI building
    # -------------------------
    def _build_ui(self):
        main_layout = QVBoxLayout(self)
        main_layout.setContentsMargins(20, 20, 20, 20)
        main_layout.setSpacing(16)

        # --- Header section ---
        title = QLabel(self.player)
        title.setFont(QFont("Segoe UI", 22, QFont.Weight.Bold))
        title.setAlignment(Qt.AlignmentFlag.AlignLeft)

        event_label = QLabel(self.readable_event.upper())
        event_label.setFont(QFont("Segoe UI", 12, QFont.Weight.Bold))
        event_label.setAlignment(Qt.AlignmentFlag.AlignLeft)
        event_label.setStyleSheet("""
            QLabel {
                color: #ffffff;
                background-color: #0078d4;
                padding: 4px 10px;
                border-radius: 10px;
            }
        """)

        subtitle = QLabel(
            f"This reel contains all {self.readable_event} by {self.player}."
        )
        subtitle.setWordWrap(True)
        subtitle.setStyleSheet("color: #555555;")

        main_layout.addWidget(title)
        main_layout.addWidget(event_label)
        main_layout.addWidget(subtitle)

        # --- Event chips row (SIXES, FOURS, WICKETS, etc.) ---
        chips_row = QHBoxLayout()
        chips_row.setSpacing(6)

        for chip_text in self._get_event_chips():
            chip = QLabel(chip_text)
            chip.setAlignment(Qt.AlignmentFlag.AlignCenter)
            chip.setStyleSheet("""
                QLabel {
                    padding: 3px 10px;
                    border-radius: 10px;
                    background-color: #e3f2ff;
                    color: #005799;
                    font-size: 10pt;
                    font-weight: 600;
                }
            """)
            chips_row.addWidget(chip)

        chips_row.addStretch(1)
        main_layout.addLayout(chips_row)

        # --- Middle: left preview + right player card ---
        middle_row = QHBoxLayout()
        middle_row.setSpacing(16)

        # Left: Reel preview placeholder (video player placeholder)
        preview_card = QWidget()
        preview_card.setMinimumSize(380, 220)
        pv_layout = QVBoxLayout(preview_card)
        pv_layout.setContentsMargins(14, 14, 14, 14)
        pv_layout.setSpacing(8)

        preview_title = QLabel("Reel preview")
        preview_title.setFont(QFont("Segoe UI", 11, QFont.Weight.Bold))
        preview_title.setStyleSheet("color: #333333;")
        preview_title.setAlignment(Qt.AlignmentFlag.AlignLeft)

        preview_desc = QLabel(
            "This area represents the preview of the generated highlight reel."
        )
        preview_desc.setWordWrap(True)
        preview_desc.setStyleSheet("color: #666666;")

        # visual box
        preview_box = QWidget()
        preview_box.setMinimumHeight(150)
        preview_box.setStyleSheet("""
            QWidget {
                background-color: #f5f7fb;
                border-radius: 14px;
                border: 2px dashed #c2cbe0;
            }
        """)
        pb_layout = QVBoxLayout(preview_box)
        pb_layout.setContentsMargins(0, 0, 0, 0)
        pb_layout.setSpacing(6)

        # round play icon
        play_circle = QLabel("▶")
        play_circle.setAlignment(Qt.AlignmentFlag.AlignCenter)
        play_circle.setFixedSize(64, 64)
        play_circle.setStyleSheet("""
            QLabel {
                background-color: #0078d4;
                color: white;
                border-radius: 32px;
                font-size: 26px;
                font-weight: bold;
            }
        """)

        play_caption = QLabel("Video player area")
        play_caption.setAlignment(Qt.AlignmentFlag.AlignCenter)
        play_caption.setStyleSheet("color: #888888;")
        play_caption.setWordWrap(True)

        pb_layout.addStretch(1)
        pb_layout.addWidget(play_circle, alignment=Qt.AlignmentFlag.AlignHCenter)
        pb_layout.addWidget(play_caption)
        pb_layout.addStretch(1)

        pv_layout.addWidget(preview_title)
        pv_layout.addWidget(preview_desc)
        pv_layout.addWidget(preview_box)

        middle_row.addWidget(preview_card, stretch=3)

        # Right: Player info card (no real image)
        player_card = QWidget()
        player_card.setSizePolicy(QSizePolicy.Policy.Fixed, QSizePolicy.Policy.Expanding)
        pc_layout = QVBoxLayout(player_card)
        pc_layout.setContentsMargins(14, 14, 14, 14)
        pc_layout.setSpacing(10)

        player_title = QLabel("Player summary")
        player_title.setFont(QFont("Segoe UI", 11, QFont.Weight.Bold))
        player_title.setStyleSheet("color: #333333;")
        pc_layout.addWidget(player_title)

        # Avatar with initials
        avatar = QLabel(self._player_initials())
        avatar.setAlignment(Qt.AlignmentFlag.AlignCenter)
        avatar.setFixedSize(90, 90)
        avatar.setStyleSheet("""
            QLabel {
                background-color: qlineargradient(
                    x1:0, y1:0, x2:1, y2:1,
                    stop:0 #4a90e2, stop:1 #9013fe
                );
                color: white;
                border-radius: 45px;
                font-size: 26px;
                font-weight: bold;
            }
        """)
        pc_layout.addWidget(avatar, alignment=Qt.AlignmentFlag.AlignHCenter)

        # Player name line
        name_label = QLabel(self.player)
        name_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        name_label.setFont(QFont("Segoe UI", 11, QFont.Weight.Bold))
        name_label.setStyleSheet("color: #222222;")
        pc_layout.addWidget(name_label)

        # Static descriptive text
        info_label = QLabel(
            "Key highlights:\n"
            f"• Focused on {self.readable_event}.\n"
            "• Clips are filtered according to the user-defined prompt.\n"
            "• Designed to showcase the most relevant cricket moments."
        )
        info_label.setWordWrap(True)
        info_label.setStyleSheet("color: #555555;")
        pc_layout.addWidget(info_label)

        pc_layout.addStretch(1)

        middle_row.addWidget(player_card, stretch=2)

        main_layout.addLayout(middle_row)

        # --- Prompt section ---
        prompt_label = QLabel("Prompt used to generate this reel:")
        prompt_label.setFont(QFont("Segoe UI", 11, QFont.Weight.Bold))
        prompt_label.setStyleSheet("color: #333333; margin-top: 8px;")

        prompt_box = QTextEdit()
        prompt_box.setReadOnly(True)
        prompt_box.setText(self.prompt_text)
        prompt_box.setMinimumHeight(80)
        prompt_box.setStyleSheet("""
            QTextEdit {
                background-color: #fdfdff;
                border-radius: 10px;
                border: 1px solid #d0d7e2;
                padding: 8px;
                color: #333333;
            }
        """)

        main_layout.addWidget(prompt_label)
        main_layout.addWidget(prompt_box)

    # -------------------------
    # Helpers
    # -------------------------
    def _player_initials(self) -> str:
        """Create initials from player name: 'Babar Azam' -> 'BA'."""
        parts = (self.player or "").split()
        if not parts:
            return "P"
        if len(parts) == 1:
            return parts[0][0].upper()
        return (parts[0][0] + parts[-1][0]).upper()

    def _get_event_chips(self):
        """Generate small chips like ['SIXES', 'FOURS'] from readable_event text."""
        t = (self.readable_event or "").lower()
        chips = []

        if "six" in t:
            chips.append("SIXES")
        if "four" in t:
            chips.append("FOURS")
        if "wicket" in t:
            chips.append("WICKETS")
        if "catch" in t:
            chips.append("CATCHES")

        if not chips and self.readable_event:
            chips.append(self.readable_event.upper())
        if not chips:
            chips.append("HIGHLIGHTS")

        return chips
