import os
from PyQt6.QtWidgets import (
    QMainWindow, QWidget, QVBoxLayout, QLabel, QScrollArea,
    QHBoxLayout, QSizePolicy, QMessageBox, QPushButton,
    QLineEdit, QComboBox, QDialog
)
from PyQt6.QtGui import QFont
from PyQt6.QtCore import Qt

from auth import auth_client
from session_manager import session_manager


class ReelDetailsDialog(QDialog):
    """
    Clean dialog to show reel details (text only for now).
    """

    def __init__(self, reel_row: dict, parent=None):
        super().__init__(parent)
        self.reel_row = reel_row

        self.setWindowTitle("Reel Details")
        self.resize(540, 380)

        layout = QVBoxLayout(self)
        layout.setContentsMargins(22, 22, 22, 22)
        layout.setSpacing(14)

        # Header
        player = (reel_row.get("player") or "").strip()
        event = (reel_row.get("event") or "").strip()

        header_parts = []
        if player:
            header_parts.append(player.title())
        if event:
            header_parts.append(event.upper())
        header_text = " – ".join(header_parts) if header_parts else "Highlight Reel"

        title_lbl = QLabel(header_text)
        title_lbl.setFont(QFont("Segoe UI", 17, QFont.Weight.Bold))
        title_lbl.setStyleSheet("color: #0f172a;")
        layout.addWidget(title_lbl)

        # Sub text
        sub_lbl = QLabel(self._build_description(player, event))
        sub_lbl.setFont(QFont("Segoe UI", 10))
        sub_lbl.setStyleSheet("color: #475569;")
        sub_lbl.setWordWrap(True)
        layout.addWidget(sub_lbl)

        # Divider
        divider = QLabel()
        divider.setFixedHeight(1)
        divider.setStyleSheet("background-color: #e2e8f0; margin-top: 4px; margin-bottom: 6px;")
        layout.addWidget(divider)

        # Prompt section
        prompt_title = QLabel("Prompt")
        prompt_title.setFont(QFont("Segoe UI", 11, QFont.Weight.DemiBold))
        prompt_title.setStyleSheet("color: #1e293b; margin-top: 2px;")
        layout.addWidget(prompt_title)

        prompt_text = (reel_row.get("prompt") or "").strip()
        prompt_lbl = QLabel(prompt_text)
        prompt_lbl.setFont(QFont("Segoe UI", 10))
        prompt_lbl.setStyleSheet("""
            QLabel {
                color: #0f172a;
                background-color: #f8fafc;
                border-radius: 9px;
                padding: 9px 11px;
                border: 1px solid #e2e8f0;
            }
        """)
        prompt_lbl.setWordWrap(True)
        layout.addWidget(prompt_lbl)

        # Meta section
        meta_title = QLabel("Reel summary")
        meta_title.setFont(QFont("Segoe UI", 11, QFont.Weight.DemiBold))
        meta_title.setStyleSheet("color: #1e293b; margin-top: 10px;")
        layout.addWidget(meta_title)

        meta_lbl = QLabel(self._build_meta_text(player, event))
        meta_lbl.setFont(QFont("Segoe UI", 10))
        meta_lbl.setStyleSheet("color: #475569;")
        meta_lbl.setWordWrap(True)
        layout.addWidget(meta_lbl)

        # Info note
        info_lbl = QLabel(
            "Note: This reel summary is based on your prompt and the detected player/event.\n"
            "Video preview will be added in a later phase."
        )
        info_lbl.setFont(QFont("Segoe UI", 9))
        info_lbl.setStyleSheet("color: #94a3b8; margin-top: 8px;")
        info_lbl.setWordWrap(True)
        layout.addWidget(info_lbl)

        # Footer button
        btn_row = QHBoxLayout()
        btn_row.addStretch(1)
        close_btn = QPushButton("Close")
        close_btn.setFixedWidth(90)
        close_btn.clicked.connect(self.accept)
        close_btn.setStyleSheet("""
            QPushButton {
                background-color: #0f172a;
                color: white;
                border-radius: 6px;
                padding: 6px 14px;
            }
            QPushButton:hover {
                background-color: #1e293b;
            }
        """)
        btn_row.addWidget(close_btn)
        layout.addLayout(btn_row)

    def _pretty_event(self, event: str) -> str:
        e = (event or "").strip().lower()
        mapping = {
            "six": "sixes",
            "sixes": "sixes",
            "four": "fours",
            "fours": "fours",
            "wicket": "wickets",
            "wickets": "wickets",
            "run": "runs",
            "runs": "runs",
        }
        return mapping.get(e, e if e else "highlights")

    def _build_description(self, player: str, event: str) -> str:
        if not player and not event:
            return "This reel contains key highlight moments from your uploaded match."
        pretty_ev = self._pretty_event(event)
        if player:
            return f"This reel contains all {pretty_ev} by {player.title()}."
        return f"This reel contains all {pretty_ev} detected in the video."

    def _build_meta_text(self, player: str, event: str) -> str:
        base = "Reel status: approved\n"
        if player or event:
            base += "Detected entities: "
            parts = []
            if player:
                parts.append(f"Player – {player.title()}")
            if event:
                parts.append(f"Event – {event.upper()}")
            base += ", ".join(parts)
        else:
            base += "Detected entities: (not available)"
        return base


class MyReelsWindow(QMainWindow):
    """
    My Reels Screen:
      - Shows ALL approved reels for the logged-in user (excluding soft-deleted)
      - Search + sort
      - Per-card actions:
          • Add to favourites / In favourites
          • Open details
          • Delete reel (soft delete → is_deleted = true)
    """

    def __init__(self, parent_or_user=None, parent=None):
        if parent is None and isinstance(parent_or_user, QWidget):
            parent = parent_or_user

        super().__init__(parent)

        # Resolve current_user
        self.current_user = None
        if isinstance(parent_or_user, dict):
            self.current_user = parent_or_user
        elif hasattr(parent_or_user, "current_user"):
            self.current_user = getattr(parent_or_user, "current_user", None)

        if not self.current_user:
            self.current_user = session_manager.load_session()

        self.setWindowTitle("My Reels")
        self.resize(980, 720)

        # Data containers
        self._reel_rows = []        # all approved reels (not deleted)
        self._favourites_map = {}   # favourite_text -> fav_id/True

        self._build_ui()
        self.load_reels()

    # -------------------------
    # UI
    # -------------------------
    def _build_ui(self):
        central = QWidget()
        self.setCentralWidget(central)

        self.root_layout = QVBoxLayout(central)
        self.root_layout.setContentsMargins(18, 18, 18, 18)
        self.root_layout.setSpacing(12)

        self.setStyleSheet("""
            QMainWindow {
                background-color: #020617;
            }
        """)

        # Header card
        header_card = QWidget()
        header_card.setStyleSheet("""
            QWidget {
                background: qlineargradient(x1:0, y1:0, x2:1, y2:0,
                    stop:0 #0f172a, stop:1 #1e293b);
                border-radius: 14px;
                border: 1px solid rgba(148,163,184,0.55);
            }
        """)
        header_layout = QVBoxLayout(header_card)
        header_layout.setContentsMargins(16, 12, 16, 14)
        header_layout.setSpacing(4)

        title_row = QHBoxLayout()
        title_lbl = QLabel("My Approved Reels")
        title_lbl.setFont(QFont("Segoe UI", 18, QFont.Weight.Bold))
        title_lbl.setStyleSheet("color: #e5e7eb;")
        title_row.addWidget(title_lbl)

        status_chip = QLabel("Approved only")
        status_chip.setAlignment(Qt.AlignmentFlag.AlignCenter)
        status_chip.setStyleSheet("""
            QLabel {
                background-color: rgba(34,197,94,0.20);
                color: #4ade80;
                border-radius: 999px;
                padding: 3px 10px;
                font-size: 9pt;
                font-weight: 600;
            }
        """)
        title_row.addStretch(1)
        title_row.addWidget(status_chip)

        header_layout.addLayout(title_row)

        sub_lbl = QLabel("Browse all reels you’ve generated and approved from your prompts.")
        sub_lbl.setFont(QFont("Segoe UI", 10))
        sub_lbl.setStyleSheet("color: #94a3b8;")
        header_layout.addWidget(sub_lbl)

        self.root_layout.addWidget(header_card)

        # Info row
        info_row = QHBoxLayout()
        info_row.setSpacing(8)

        self.count_label = QLabel("0 reels")
        self.count_label.setFont(QFont("Segoe UI", 9))
        self.count_label.setStyleSheet("color: #9ca3af;")
        info_row.addWidget(self.count_label)

        info_row.addStretch(1)
        self.root_layout.addLayout(info_row)

        # Search + sort row
        control_row = QHBoxLayout()
        control_row.setSpacing(8)

        self.search_input = QLineEdit()
        self.search_input.setPlaceholderText("Search by player, event, or prompt...")
        self.search_input.setClearButtonEnabled(True)
        self.search_input.setStyleSheet("""
            QLineEdit {
                border-radius: 10px;
                border: 1px solid #1f2937;
                padding: 7px 11px;
                background-color: #020617;
                color: #e5e7eb;
            }
            QLineEdit:focus {
                border: 1px solid #38bdf8;
            }
        """)
        self.search_input.textChanged.connect(self._apply_filters)
        control_row.addWidget(self.search_input, stretch=2)

        self.sort_combo = QComboBox()
        self.sort_combo.addItems([
            "Sort: Most Recent",
            "Sort: Player A–Z",
            "Sort: Event type",
        ])
        self.sort_combo.currentIndexChanged.connect(self._apply_filters)
        self.sort_combo.setStyleSheet("""
            QComboBox {
                border-radius: 10px;
                border: 1px solid #1f2937;
                padding: 5px 10px;
                background-color: #020617;
                color: #e5e7eb;
            }
            QComboBox::drop-down {
                border: none;
            }
            QComboBox QAbstractItemView {
                background-color: #020617;
                color: #e5e7eb;
                selection-background-color: #1e293b;
            }
        """)
        control_row.addWidget(self.sort_combo, stretch=1)

        refresh_btn = QPushButton("Refresh")
        refresh_btn.setFixedWidth(95)
        refresh_btn.clicked.connect(self.load_reels)
        refresh_btn.setStyleSheet("""
            QPushButton {
                background-color: #38bdf8;
                color: white;
                border-radius: 10px;
                padding: 7px 12px;
                font-weight: 600;
            }
            QPushButton:hover {
                background-color: #0ea5e9;
            }
        """)
        control_row.addWidget(refresh_btn)

        self.root_layout.addLayout(control_row)

        # Scroll area
        self.scroll_area = QScrollArea()
        self.scroll_area.setWidgetResizable(True)
        self.scroll_area.setHorizontalScrollBarPolicy(Qt.ScrollBarPolicy.ScrollBarAlwaysOff)
        self.scroll_area.setStyleSheet("""
            QScrollArea {
                border: none;
                background-color: transparent;
            }
        """)

        self.scroll_content = QWidget()
        self.scroll_layout = QVBoxLayout(self.scroll_content)
        self.scroll_layout.setContentsMargins(0, 12, 0, 0)
        self.scroll_layout.setSpacing(10)

        self.scroll_area.setWidget(self.scroll_content)
        self.root_layout.addWidget(self.scroll_area)

    # -------------------------
    # Data loading
    # -------------------------
    def load_reels(self):
        """Load approved, non-deleted reels + favourites from Supabase."""
        # Clear UI
        while self.scroll_layout.count():
            item = self.scroll_layout.takeAt(0)
            w = item.widget()
            if w:
                w.deleteLater()

        self._reel_rows = []
        self._favourites_map = {}

        # Check user
        if not (self.current_user and isinstance(self.current_user, dict) and self.current_user.get("id")):
            self.count_label.setText("0 reels")
            no_user = QLabel("Please log in to see your reels.")
            no_user.setAlignment(Qt.AlignmentFlag.AlignCenter)
            no_user.setFont(QFont("Segoe UI", 10))
            no_user.setStyleSheet("color: #64748b; margin-top: 40px;")
            self.scroll_layout.addWidget(no_user)
            return

        user_id = self.current_user["id"]
        supabase = auth_client.supabase

        if not supabase:
            self.count_label.setText("0 reels")
            err = QLabel("Supabase client is not initialized.")
            err.setAlignment(Qt.AlignmentFlag.AlignCenter)
            err.setFont(QFont("Segoe UI", 10))
            err.setStyleSheet("color: #f97373; margin-top: 40px;")
            self.scroll_layout.addWidget(err)
            return

        try:
            # 🔹 Only approved AND not deleted
            resp_reels = (
                supabase.table("reel_feedback")
                .select("*")
                .eq("user_id", user_id)
                .eq("decision", "approved")
                .eq("is_deleted", False)
                .order("created_at", desc=True)
                .execute()
            )
            self._reel_rows = resp_reels.data or []

            # Favourites
            resp_favs = (
                supabase.table("user_favorite_texts")
                .select("id, content")
                .eq("user_id", user_id)
                .execute()
            )
            favs = resp_favs.data or []
            self._favourites_map = {f["content"]: f["id"] for f in favs}

        except Exception as e:
            self.count_label.setText("0 reels")
            err = QLabel(f"Failed to load reels:\n{e}")
            err.setAlignment(Qt.AlignmentFlag.AlignCenter)
            err.setFont(QFont("Segoe UI", 10))
            err.setStyleSheet("color: #f97373; margin-top: 40px;")
            self.scroll_layout.addWidget(err)
            return

        self._apply_filters()

    # -------------------------
    # Filtering + sorting
    # -------------------------
    def _apply_filters(self):
        # Clear UI
        while self.scroll_layout.count():
            item = self.scroll_layout.takeAt(0)
            w = item.widget()
            if w:
                w.deleteLater()

        if not self._reel_rows:
            self.count_label.setText("0 reels")
            empty = QWidget()
            lay = QVBoxLayout(empty)
            lay.setContentsMargins(0, 40, 0, 0)
            lay.setSpacing(6)

            title = QLabel("No reels yet")
            title.setAlignment(Qt.AlignmentFlag.AlignCenter)
            title.setFont(QFont("Segoe UI", 12, QFont.Weight.Bold))
            title.setStyleSheet("color: #e5e7eb;")
            lay.addWidget(title)

            hint = QLabel("Approve at least one generated reel to see it listed here.")
            hint.setAlignment(Qt.AlignmentFlag.AlignCenter)
            hint.setFont(QFont("Segoe UI", 10))
            hint.setStyleSheet("color: #64748b;")
            lay.addWidget(hint)

            self.scroll_layout.addWidget(empty)
            return

        search_text = (self.search_input.text() or "").strip().lower()

        filtered = []
        for row in self._reel_rows:
            player = (row.get("player") or "").lower()
            event = (row.get("event") or "").lower()
            prompt = (row.get("prompt") or "").lower()

            if not search_text:
                filtered.append(row)
            else:
                if (search_text in player) or (search_text in event) or (search_text in prompt):
                    filtered.append(row)

        mode = self.sort_combo.currentIndex() if hasattr(self, "sort_combo") else 0
        if mode == 1:  # Player A–Z
            filtered.sort(key=lambda r: (r.get("player") or "").lower())
        elif mode == 2:  # Event type
            filtered.sort(key=lambda r: (r.get("event") or "").lower())
        # mode 0 = most recent (already desc by created_at)

        if not filtered:
            self.count_label.setText("0 reels")
            empty = QLabel("No reels match your search.")
            empty.setAlignment(Qt.AlignmentFlag.AlignCenter)
            empty.setFont(QFont("Segoe UI", 10))
            empty.setStyleSheet("color: #64748b; margin-top: 40px;")
            self.scroll_layout.addWidget(empty)
            return

        for row in filtered:
            self._add_reel_card(row)

        self.scroll_layout.addStretch(1)
        self.count_label.setText(f"{len(filtered)} reel{'s' if len(filtered) != 1 else ''}")

    # -------------------------
    # Card helpers
    # -------------------------
    def _build_favourite_text(self, prompt: str, event: str | None, player: str | None) -> str:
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

    def _add_reel_card(self, row: dict):
        prompt = row.get("prompt", "") or ""
        event = row.get("event", "") or ""
        player = row.get("player", "") or ""
        reel_id = row.get("id")

        header_parts = []
        if player:
            header_parts.append(player.title())
        if event:
            header_parts.append(event.upper())
        header_text = " – ".join(header_parts) if header_parts else "Highlight Reel"

        favourite_text = self._build_favourite_text(prompt, event, player)
        is_already_fav = favourite_text in self._favourites_map

        # Card container
        card = QWidget()
        card_layout = QHBoxLayout(card)
        card_layout.setContentsMargins(14, 12, 14, 12)
        card_layout.setSpacing(14)

        card.setStyleSheet("""
            QWidget {
                background-color: rgba(15,23,42,0.97);
                border-radius: 12px;
                border: 1px solid rgba(51,65,85,0.9);
            }
            QWidget:hover {
                border: 1px solid rgba(56,189,248,0.8);
            }
        """)
        card.setSizePolicy(QSizePolicy.Policy.Expanding, QSizePolicy.Policy.Fixed)

        # LEFT column: chips
        left_col = QWidget()
        left_layout = QVBoxLayout(left_col)
        left_layout.setContentsMargins(0, 0, 0, 0)
        left_layout.setSpacing(6)

        event_chip_text = event.upper() if event else "MIXED"
        event_chip = QLabel(event_chip_text)
        event_chip.setAlignment(Qt.AlignmentFlag.AlignCenter)
        event_chip.setStyleSheet("""
            QLabel {
                background-color: rgba(56,189,248,0.16);
                color: #7dd3fc;
                border-radius: 999px;
                padding: 3px 10px;
                font-size: 9pt;
                font-weight: 600;
            }
        """)
        left_layout.addWidget(event_chip)

        if player:
            player_chip = QLabel(player.title())
        else:
            player_chip = QLabel("Unknown player")

        player_chip.setAlignment(Qt.AlignmentFlag.AlignCenter)
        player_chip.setStyleSheet("""
            QLabel {
                background-color: rgba(129,140,248,0.16);
                color: #c7d2fe;
                border-radius: 999px;
                padding: 3px 10px;
                font-size: 9pt;
            }
        """)
        left_layout.addWidget(player_chip)

        status = QLabel("Approved")
        status.setAlignment(Qt.AlignmentFlag.AlignCenter)
        status.setStyleSheet("""
            QLabel {
                background-color: rgba(34,197,94,0.20);
                color: #4ade80;
                border-radius: 999px;
                padding: 2px 8px;
                font-size: 8.5pt;
                margin-top: 2px;
            }
        """)
        left_layout.addWidget(status)
        left_layout.addStretch(1)

        card_layout.addWidget(left_col)

        # MIDDLE: title + prompt
        text_container = QWidget()
        text_layout = QVBoxLayout(text_container)
        text_layout.setContentsMargins(0, 0, 0, 0)
        text_layout.setSpacing(6)

        title_label = QLabel(header_text)
        title_label.setFont(QFont("Segoe UI", 12, QFont.Weight.Bold))
        title_label.setStyleSheet("color: #e5e7eb;")
        title_label.setWordWrap(True)

        prompt_label = QLabel(prompt)
        prompt_label.setFont(QFont("Segoe UI", 10))
        prompt_label.setStyleSheet("color: #cbd5f5;")
        prompt_label.setWordWrap(True)

        text_layout.addWidget(title_label)
        text_layout.addWidget(prompt_label)
        card_layout.addWidget(text_container, stretch=1)

        # RIGHT: buttons
        buttons_col = QWidget()
        btn_layout = QVBoxLayout(buttons_col)
        btn_layout.setContentsMargins(0, 0, 0, 0)
        btn_layout.setSpacing(6)

        # Favourites button
        fav_btn = QPushButton()
        fav_btn.setCursor(Qt.CursorShape.PointingHandCursor)
        fav_btn.setFixedHeight(32)
        fav_btn.setMinimumWidth(150)

        if is_already_fav:
            fav_btn.setText("In favourites ❤️")
            fav_btn.setEnabled(False)
            fav_btn.setStyleSheet("""
                QPushButton {
                    background-color: rgba(148,163,184,0.38);
                    color: #e5e7eb;
                    border-radius: 16px;
                    border: none;
                    padding: 6px 12px;
                }
            """)
        else:
            fav_btn.setText("Add to favourites")
            fav_btn.setStyleSheet("""
                QPushButton {
                    background-color: #22c55e;
                    color: white;
                    border-radius: 16px;
                    border: none;
                    padding: 6px 12px;
                }
                QPushButton:hover {
                    background-color: #16a34a;
                }
                QPushButton:pressed {
                    background-color: #15803d;
                }
            """)
            fav_btn.clicked.connect(
                lambda _, ft=favourite_text, btn=fav_btn: self._handle_add_to_favourites(ft, btn)
            )

        btn_layout.addWidget(fav_btn)

        # Details button
        details_btn = QPushButton("Open details")
        details_btn.setCursor(Qt.CursorShape.PointingHandCursor)
        details_btn.setFixedHeight(30)
        details_btn.setMinimumWidth(150)
        details_btn.setStyleSheet("""
            QPushButton {
                background-color: transparent;
                color: #e5e7eb;
                border-radius: 14px;
                border: 1px solid rgba(148,163,184,0.9);
                padding: 4px 10px;
            }
            QPushButton:hover {
                background-color: rgba(148,163,184,0.25);
            }
        """)
        details_btn.clicked.connect(lambda _, r=row: self._open_reel_details(r))
        btn_layout.addWidget(details_btn)

        # Delete button (soft delete)
        delete_btn = QPushButton("Delete reel")
        delete_btn.setCursor(Qt.CursorShape.PointingHandCursor)
        delete_btn.setFixedHeight(28)
        delete_btn.setMinimumWidth(150)
        delete_btn.setStyleSheet("""
            QPushButton {
                background-color: transparent;
                color: #fca5a5;
                border-radius: 14px;
                border: 1px solid rgba(248,113,113,0.7);
                padding: 3px 10px;
                font-size: 9pt;
            }
            QPushButton:hover {
                background-color: rgba(239,68,68,0.12);
            }
        """)
        delete_btn.clicked.connect(lambda _, rid=reel_id: self._soft_delete_reel(rid))
        btn_layout.addWidget(delete_btn)

        btn_layout.addStretch(1)
        card_layout.addWidget(buttons_col, alignment=Qt.AlignmentFlag.AlignTop)

        self.scroll_layout.addWidget(card)

    # -------------------------
    # Details dialog
    # -------------------------
    def _open_reel_details(self, row: dict):
        dlg = ReelDetailsDialog(row, parent=self)
        dlg.exec()

    # -------------------------
    # Add to favourites with UX fix
    # -------------------------
    def _handle_add_to_favourites(self, favourite_text: str, button: QPushButton):
        if not (self.current_user and self.current_user.get("id")):
            QMessageBox.warning(self, "Login Required", "Please log in to add favourites.")
            return

        user_id = self.current_user["id"]

        # Already known as favourite? (local map)
        if favourite_text in self._favourites_map:
            QMessageBox.information(self, "Already Added", "This reel is already in your favourites.")
            button.setText("In favourites ❤️")
            button.setEnabled(False)
            button.setStyleSheet("""
                QPushButton {
                    background-color: rgba(148,163,184,0.38);
                    color: #e5e7eb;
                    border-radius: 16px;
                    border: none;
                    padding: 6px 12px;
                }
            """)
            return

        save_resp = auth_client.add_favorite_text(user_id, favourite_text)
        msg = (save_resp.get("message") or "").lower()

        if save_resp.get("success"):
            self._favourites_map[favourite_text] = True
            QMessageBox.information(self, "Added", "Reel added to favourites successfully!")
            button.setText("In favourites ❤️")
            button.setEnabled(False)
            button.setStyleSheet("""
                QPushButton {
                    background-color: rgba(148,163,184,0.38);
                    color: #e5e7eb;
                    border-radius: 16px;
                    border: none;
                    padding: 6px 12px;
                }
            """)
        else:
            if "already in your favorites" in msg or "already in your favourites" in msg:
                QMessageBox.information(self, "Already Added", "This reel is already in your favourites.")
                self._favourites_map[favourite_text] = True
                button.setText("In favourites ❤️")
                button.setEnabled(False)
                button.setStyleSheet("""
                    QPushButton {
                        background-color: rgba(148,163,184,0.38);
                        color: #e5e7eb;
                        border-radius: 16px;
                        border: none;
                        padding: 6px 12px;
                    }
                """)
            else:
                QMessageBox.warning(
                    self,
                    "Error",
                    save_resp.get("message", "Failed to add to favourites.")
                )

    # -------------------------
    # Soft delete helper
    # -------------------------
    def _soft_delete_reel(self, reel_id):
        if not reel_id:
            return

        confirm = QMessageBox.question(
            self,
            "Delete Reel",
            "Are you sure you want to delete this reel from your list?\n"
            "You won’t see it in My Reels anymore (admin can still audit it).",
            QMessageBox.StandardButton.Yes | QMessageBox.StandardButton.No,
            QMessageBox.StandardButton.No
        )
        if confirm != QMessageBox.StandardButton.Yes:
            return

        supabase = auth_client.supabase
        if not supabase:
            QMessageBox.warning(self, "Error", "Supabase client is not initialized.")
            return

        try:
            supabase.table("reel_feedback").update({
                "is_deleted": True
            }).eq("id", reel_id).execute()
        except Exception as e:
            QMessageBox.warning(self, "Error", f"Failed to delete reel:\n{e}")
            return

        # Remove locally & refresh UI
        self._reel_rows = [r for r in self._reel_rows if r.get("id") != reel_id]
        self._apply_filters()
        QMessageBox.information(self, "Deleted", "Reel removed from your list.")

# For direct testing
if __name__ == "__main__":
    from PyQt6.QtWidgets import QApplication
    import sys

    app = QApplication(sys.argv)

    saved_user = session_manager.load_session()
    win = MyReelsWindow(saved_user)
    win.show()

    sys.exit(app.exec())
