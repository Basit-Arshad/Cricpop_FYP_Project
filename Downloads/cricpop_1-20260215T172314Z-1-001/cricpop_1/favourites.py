import os
from PyQt6.QtWidgets import (
    QMainWindow, QWidget, QVBoxLayout, QLabel, QScrollArea,
    QHBoxLayout, QSizePolicy, QMessageBox, QPushButton, QLineEdit,
    QComboBox, QGraphicsOpacityEffect, QFrame
)
from PyQt6.QtGui import QFont, QCursor, QColor
from PyQt6.QtCore import Qt, QEvent, QPropertyAnimation, QEasingCurve, QTimer

from auth import auth_client
from reel_detail_window import ReelDetailWindow


SPORTS_BG_STYLE = """
QMainWindow {
    background-color: #020817;
}

/* Scroll area background slightly darker */
QScrollArea {
    border: none;
    background-color: transparent;
}

QScrollArea > QWidget > QWidget {
    background-color: transparent;
}
"""


class FavouritesWindow(QMainWindow):
    """
    Sports-themed Favourites Screen:
      - Shows user's favourite reels (TEXT-based)
      - Each favourite = 1 glossy card with:
          • event-based icon (6 / 4 / W / C / 6-4 / W-C)
          • main line (player – EVENT)
          • prompt text + hint line
      - Click card → open ReelDetailWindow
      - Features:
          1) Delete favourite (with soft delete)
          2) Search bar (player / event / prompt)
          3) Sort dropdown
          4) Count pill
          5) Card fade-in animation
          6) Hover “lift” effect on cards
    """

    def __init__(self, parent_or_user=None, parent=None):
        if parent is None and isinstance(parent_or_user, QWidget):
            parent = parent_or_user

        super().__init__(parent)

        # Map from widget → info dict for click/hover handling
        # { widget: {"header": ..., "prompt": ..., "content": ...} }
        self._widget_header_map = {}
        self._all_rows = []
        self._card_animations = []  # keep references so animations aren't GC'd

        # Resolve current_user from whatever was passed
        self.current_user = None
        if isinstance(parent_or_user, dict):
            self.current_user = parent_or_user
        elif hasattr(parent_or_user, "current_user"):
            self.current_user = getattr(parent_or_user, "current_user", None)

        self.setWindowTitle("Favourite Reels")
        self.resize(1100, 700)
        self.setStyleSheet(SPORTS_BG_STYLE)

        self._build_ui()

        if self.current_user and isinstance(self.current_user, dict) and self.current_user.get("id"):
            self.load_favourites()
        else:
            QMessageBox.information(
                self,
                "Not logged in",
                "Please log in to see your favourite reels."
            )

    # -------------------------
    # UI
    # -------------------------
    def _build_ui(self):
        central = QWidget()
        self.setCentralWidget(central)

        root_layout = QVBoxLayout(central)
        root_layout.setContentsMargins(24, 20, 24, 20)
        root_layout.setSpacing(14)

        # ---------- Hero header ----------
        header_container = QWidget()
        header_layout = QVBoxLayout(header_container)
        header_layout.setContentsMargins(18, 16, 18, 16)
        header_layout.setSpacing(6)

        header_container.setStyleSheet("""
            QWidget {
                background: qlineargradient(x1:0, y1:0, x2:1, y2:1,
                    stop:0 #0b1220, stop:1 #020617);
                border-radius: 16px;
                border: 1px solid rgba(148,163,184,0.6);
            }
        """)

        title_row = QHBoxLayout()
        title_row.setSpacing(10)

        title_label = QLabel("Your favourite reels")
        title_label.setFont(QFont("Segoe UI", 20, QFont.Weight.Bold))
        title_label.setStyleSheet("color: #e5f0ff;")
        title_row.addWidget(title_label)

        title_row.addStretch()

        # Count pill on the right
        self.count_pill = QLabel("0 favourite reels")
        self.count_pill.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.count_pill.setStyleSheet("""
            QLabel {
                background-color: rgba(34,197,94,0.18);
                color: #bbf7d0;
                border-radius: 999px;
                padding: 6px 18px;
                font-size: 10pt;
                font-weight: 600;
            }
        """)
        title_row.addWidget(self.count_pill)

        header_layout.addLayout(title_row)

        subtitle = QLabel(
            "Quickly revisit the reels you liked the most. "
            "Use search and sort to find any highlight, and click a card to see full reel details."
        )
        subtitle.setWordWrap(True)
        subtitle.setStyleSheet("color: #9ca3af; font-size: 9pt;")
        header_layout.addWidget(subtitle)

        root_layout.addWidget(header_container)

        # ---------- Search + sort row ----------
        control_row = QHBoxLayout()
        control_row.setSpacing(10)

        # Search field in its own glass frame to look like a search bar
        search_frame = QFrame()
        search_frame.setFrameShape(QFrame.Shape.StyledPanel)
        sf_layout = QHBoxLayout(search_frame)
        sf_layout.setContentsMargins(14, 6, 14, 6)
        sf_layout.setSpacing(8)

        search_frame.setStyleSheet("""
            QFrame {
                background-color: rgba(15,23,42,0.85);
                border-radius: 999px;
                border: 1px solid rgba(148,163,184,0.55);
            }
        """)

        search_icon = QLabel("🔍")
        search_icon.setStyleSheet("font-size: 12pt;")
        sf_layout.addWidget(search_icon)

        self.search_input = QLineEdit()
        self.search_input.setPlaceholderText("Search by player, event or prompt…")
        self.search_input.setFont(QFont("Segoe UI", 10))
        self.search_input.setStyleSheet("""
            QLineEdit {
                background: transparent;
                border: none;
                color: #e5e7eb;
                padding: 4px 2px;
            }
            QLineEdit::placeholder {
                color: #6b7280;
            }
        """)
        self.search_input.textChanged.connect(self._apply_filters)
        sf_layout.addWidget(self.search_input)

        control_row.addWidget(search_frame, stretch=3)

        # Sort combo
        self.sort_combo = QComboBox()
        self.sort_combo.addItems([
            "Sort: Most recent",
            "Sort: Player A–Z",
            "Sort: Event type",
        ])
        self.sort_combo.setCursor(Qt.CursorShape.PointingHandCursor)
        self.sort_combo.setStyleSheet("""
            QComboBox {
                background-color: rgba(15,23,42,0.95);
                color: #e5e7eb;
                border-radius: 999px;
                padding: 6px 12px;
                border: 1px solid rgba(148,163,184,0.7);
                min-width: 170px;
            }
            QComboBox::drop-down {
                border: none;
            }
            QComboBox::down-arrow {
                image: none;
            }
        """)
        self.sort_combo.currentIndexChanged.connect(self._apply_filters)
        control_row.addWidget(self.sort_combo, stretch=1)

        # Refresh button
        refresh_btn = QPushButton("Refresh")
        refresh_btn.setCursor(Qt.CursorShape.PointingHandCursor)
        refresh_btn.setFixedWidth(110)
        refresh_btn.setStyleSheet("""
            QPushButton {
                background-color: #2563eb;
                color: white;
                border-radius: 999px;
                padding: 8px 14px;
                font-weight: 600;
            }
            QPushButton:hover {
                background-color: #1d4ed8;
            }
            QPushButton:pressed {
                background-color: #1e40af;
            }
        """)
        refresh_btn.clicked.connect(self.load_favourites)
        control_row.addWidget(refresh_btn)

        root_layout.addLayout(control_row)

        # ---------- Scroll area for cards ----------
        self.scroll_area = QScrollArea()
        self.scroll_area.setWidgetResizable(True)
        self.scroll_area.setHorizontalScrollBarPolicy(Qt.ScrollBarPolicy.ScrollBarAlwaysOff)

        self.scroll_content = QWidget()
        self.scroll_layout = QVBoxLayout(self.scroll_content)
        self.scroll_layout.setContentsMargins(0, 12, 0, 16)
        self.scroll_layout.setSpacing(10)

        self.scroll_area.setWidget(self.scroll_content)
        root_layout.addWidget(self.scroll_area)

    # -------------------------
    # Data loading
    # -------------------------
    def load_favourites(self):
        """Fetch favourite texts from Supabase and render cards."""
        self._all_rows = []
        self._widget_header_map.clear()
        self._card_animations.clear()

        while self.scroll_layout.count():
            item = self.scroll_layout.takeAt(0)
            w = item.widget()
            if w:
                w.deleteLater()

        if not (self.current_user and isinstance(self.current_user, dict) and self.current_user.get("id")):
            self._update_count(0)
            return

        user_id = self.current_user["id"]

        try:
            resp = (
                auth_client.supabase
                .table("user_favorite_texts")
                .select("*")
                .eq("user_id", user_id)
                .execute()
            )
            rows = resp.data or []
            self._all_rows = rows
        except Exception as e:
            QMessageBox.warning(
                self,
                "Error",
                f"Failed to load favourites:\n{e}"
            )
            self._update_count(0)
            return

        self._apply_filters()

    def _apply_filters(self):
        """Filter + sort _all_rows based on search text & sort combo, then render."""
        while self.scroll_layout.count():
            item = self.scroll_layout.takeAt(0)
            w = item.widget()
            if w:
                w.deleteLater()

        self._widget_header_map.clear()
        self._card_animations.clear()

        if not self._all_rows:
            self._update_count(0)
            empty_label = QLabel("You haven’t added any favourites yet.")
            empty_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
            empty_label.setStyleSheet("color: #9ca3af; margin-top: 40px;")
            self.scroll_layout.addWidget(empty_label)
            return

        search_text = (self.search_input.text() or "").strip().lower()
        filtered = []
        for row in self._all_rows:
            content = row.get("content", "") or ""
            if not search_text or search_text in content.lower():
                filtered.append(row)

        mode = self.sort_combo.currentIndex()
        if mode == 1:  # Player A–Z
            filtered.sort(
                key=lambda r: (
                    self._parse_header(self._split_content(r.get("content", ""))[0])[0] or ""
                ).lower()
            )
        elif mode == 2:  # Event type
            filtered.sort(
                key=lambda r: (
                    self._parse_header(self._split_content(r.get("content", ""))[0])[1] or ""
                ).lower()
            )

        if not filtered:
            self._update_count(0)
            empty_label = QLabel("No favourites match your search.")
            empty_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
            empty_label.setStyleSheet("color: #9ca3af; margin-top: 40px;")
            self.scroll_layout.addWidget(empty_label)
        else:
            for idx, row in enumerate(filtered):
                self._add_favourite_card(row, idx)
            self.scroll_layout.addStretch(1)
            self._update_count(len(filtered))

    def _update_count(self, n: int):
        text = f"{n} favourite reel{'s' if n != 1 else ''}"
        self.count_pill.setText(text)

    # -------------------------
    # Card builder
    # -------------------------
    def _add_favourite_card(self, row: dict, index: int):
        fav_id = row.get("id")
        content = row.get("content", "") or ""

        card = QWidget()
        card.setAttribute(Qt.WidgetAttribute.WA_Hover, True)
        card_layout = QHBoxLayout(card)
        card_layout.setContentsMargins(14, 12, 14, 12)
        card_layout.setSpacing(14)

        base_card_style = """
            QWidget {
                background-color: rgba(15,23,42,0.96);
                border-radius: 16px;
                border: 1px solid rgba(30,64,175,0.7);
            }
        """
        hover_card_style = """
            QWidget {
                background-color: rgba(15,23,42,0.98);
                border-radius: 16px;
                border: 1px solid rgba(56,189,248,0.9);
            }
        """
        card._base_style = base_card_style
        card._hover_style = hover_card_style
        card.setStyleSheet(base_card_style)
        card.setCursor(QCursor(Qt.CursorShape.PointingHandCursor))

        header_text, prompt_text = self._split_content(content)
        player, event = self._parse_header(header_text)
        full_text = f"{header_text} {prompt_text}"

        # Left icon
        icon_label = QLabel()
        icon_label.setFixedSize(54, 54)
        icon_label.setAlignment(Qt.AlignmentFlag.AlignCenter)

        icon_letter, icon_color = self._event_icon_style(event, full_text)

        icon_label.setText(icon_letter)
        icon_label.setFont(QFont("Segoe UI", 18, QFont.Weight.Bold))
        icon_label.setStyleSheet(f"""
            QLabel {{
                background-color: {icon_color};
                border-radius: 18px;
                color: white;
                padding: 4px;
            }}
        """)

        card_layout.addWidget(icon_label)

        # Middle text block
        text_container = QWidget()
        text_layout = QVBoxLayout(text_container)
        text_layout.setContentsMargins(0, 0, 0, 0)
        text_layout.setSpacing(4)

        header_label = QLabel(header_text)
        header_label.setFont(QFont("Segoe UI", 12, QFont.Weight.Bold))
        header_label.setStyleSheet("color: #f9fafb;")
        header_label.setWordWrap(True)

        body_label = QLabel(prompt_text)
        body_label.setFont(QFont("Segoe UI", 10))
        body_label.setStyleSheet("color: #e5e7eb;")
        body_label.setWordWrap(True)

        hint_label = QLabel("Click this card to open reel details.")
        hint_label.setStyleSheet("color: #9ca3af; font-size: 8.5pt;")
        hint_label.setWordWrap(True)

        text_layout.addWidget(header_label)
        text_layout.addWidget(body_label)
        text_layout.addWidget(hint_label)

        card_layout.addWidget(text_container, stretch=1)

        # Right section → small meta + delete button
        right_container = QWidget()
        right_layout = QVBoxLayout(right_container)
        right_layout.setContentsMargins(0, 0, 0, 0)
        right_layout.setSpacing(6)

        # Small meta label
        readable_event = self._pretty_event(event, full_text)
        meta_label = QLabel(f"{readable_event.title()} • {player if player else 'Unknown player'}")
        meta_label.setStyleSheet("color: #6b7280; font-size: 8.5pt;")
        meta_label.setAlignment(Qt.AlignmentFlag.AlignRight)
        right_layout.addWidget(meta_label)

        # Delete button
        delete_btn = QPushButton("🗑")
        delete_btn.setToolTip("Remove from favourites")
        delete_btn.setFixedSize(32, 32)
        delete_btn.setCursor(Qt.CursorShape.PointingHandCursor)
        delete_btn.setStyleSheet("""
            QPushButton {
                background-color: rgba(239,68,68,0.14);
                color: #fecaca;
                border-radius: 16px;
                border: 1px solid rgba(239,68,68,0.8);
                font-size: 13pt;
            }
            QPushButton:hover {
                background-color: rgba(239,68,68,0.25);
            }
            QPushButton:pressed {
                background-color: rgba(220,38,38,0.6);
            }
        """)
        delete_btn.clicked.connect(lambda _, fid=fav_id: self._delete_favourite(fid))
        right_layout.addWidget(delete_btn, alignment=Qt.AlignmentFlag.AlignRight)

        card_layout.addWidget(right_container)

        card.setSizePolicy(QSizePolicy.Policy.Expanding, QSizePolicy.Policy.Fixed)
        self.scroll_layout.addWidget(card)

        # Register for click + hover
        info = {
            "header": header_text,
            "prompt": prompt_text,
            "content": content,
        }
        for w in (card, icon_label, header_label, body_label, text_container):
            w.installEventFilter(self)
            self._widget_header_map[w] = info

        # Fade-in animation with slight delay per card
        self._animate_card_in(card, index)

    def _animate_card_in(self, card: QWidget, index: int):
        effect = QGraphicsOpacityEffect(card)
        card.setGraphicsEffect(effect)
        effect.setOpacity(0.0)

        anim = QPropertyAnimation(effect, b"opacity", card)
        anim.setDuration(450)
        anim.setStartValue(0.0)
        anim.setEndValue(1.0)
        anim.setEasingCurve(QEasingCurve.Type.OutCubic)

        # Stagger delay
        delay_ms = 60 * min(index, 10)  # cap delay
        QTimer.singleShot(delay_ms, anim.start)

        self._card_animations.append(anim)

    # -------------------------
    # Click & hover handling
    # -------------------------
    def eventFilter(self, watched, event):
        if watched in self._widget_header_map:
            # Hover effects on the card itself
            if isinstance(watched, QWidget) and hasattr(watched, "_base_style"):
                if event.type() == QEvent.Type.Enter:
                    watched.setStyleSheet(watched._hover_style)
                elif event.type() == QEvent.Type.Leave:
                    watched.setStyleSheet(watched._base_style)

            # Click → open detail
            if (
                event.type() == QEvent.Type.MouseButtonRelease
                and event.button() == Qt.MouseButton.LeftButton
            ):
                info = self._widget_header_map[watched]
                header_text = info.get("header", "")
                prompt_text = info.get("prompt", "")

                player, event_name = self._parse_header(header_text)
                full_text = f"{header_text} {prompt_text}"
                readable_event = self._pretty_event(event_name, full_text)

                dlg = ReelDetailWindow(
                    player=player,
                    readable_event=readable_event,
                    prompt_text=prompt_text.replace("Prompt:", "", 1).strip(),
                    favourite_header=header_text,
                    parent=self,
                )
                dlg.exec()
                return True

        return super().eventFilter(watched, event)

    # -------------------------
    # Delete favourite + archive
    # -------------------------
    def _delete_favourite(self, fav_id):
        if not fav_id:
            return

        confirm = QMessageBox.question(
            self,
            "Remove favourite",
            "Are you sure you want to remove this reel from favourites?",
            QMessageBox.StandardButton.Yes | QMessageBox.StandardButton.No
        )
        if confirm != QMessageBox.StandardButton.Yes:
            return

        try:
            supabase = auth_client.supabase
            if not supabase:
                QMessageBox.warning(
                    self,
                    "Error",
                    "Supabase client is not initialized."
                )
                return

            resp = (
                supabase.table("user_favorite_texts")
                .select("*")
                .eq("id", fav_id)
                .limit(1)
                .execute()
            )
            row = resp.data[0] if resp.data else None

            if row:
                archive_payload = {
                    "original_fav_id": row.get("id"),
                    "user_id": row.get("user_id"),
                    "content": row.get("content"),
                    "deleted_from": "user_favorite_texts"
                }
                supabase.table("deleted_favorite_reels").insert(archive_payload).execute()

            supabase.table("user_favorite_texts").delete().eq("id", fav_id).execute()

        except Exception as e:
            QMessageBox.warning(
                self,
                "Error",
                f"Failed to remove favourite:\n{e}"
            )
            return

        self._all_rows = [r for r in self._all_rows if r.get("id") != fav_id]
        self._apply_filters()

    # -------------------------
    # Helpers
    # -------------------------
    def _parse_header(self, header_text: str):
        if "–" in header_text:
            parts = header_text.split("–", 1)
        elif "-" in header_text:
            parts = header_text.split("-", 1)
        else:
            return header_text.strip(), ""

        player = parts[0].strip()
        event = parts[1].strip()
        return player, event

    def _event_icon_style(self, event: str, full_text: str = ""):
        combined = f"{event or ''} {full_text or ''}".lower()

        has_six = "six" in combined
        has_four = "four" in combined
        has_wicket = "wicket" in combined
        has_catch = "catch" in combined or "catches" in combined

        if has_six and has_four:
            return "6/4", "#9333ea"
        if has_wicket and has_catch:
            return "W/C", "#e11d48"

        if has_six:
            return "6", "#f97316"
        if has_four:
            return "4", "#16a34a"
        if has_wicket:
            return "W", "#f43f5e"
        if has_catch:
            return "C", "#3b82f6"

        return "★", "#0ea5e9"

    def _pretty_event(self, event: str, full_text: str = "") -> str:
        combined = f"{event or ''} {full_text or ''}".lower()

        has_six = "six" in combined
        has_four = "four" in combined
        has_wicket = "wicket" in combined
        has_catch = "catch" in combined or "catches" in combined

        if has_six and has_four:
            return "sixes and fours"
        if has_wicket and has_catch:
            return "wickets and catches"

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
            "catch": "catches",
            "catches": "catches",
        }
        if e in mapping:
            return mapping[e]

        if has_six:
            return "sixes"
        if has_four:
            return "fours"
        if has_wicket:
            return "wickets"
        if has_catch:
            return "catches"

        return "highlights"

    def _split_content(self, content: str):
        marker = "| Prompt:"
        if marker in content:
            header, prompt_part = content.split(marker, 1)
            header = header.strip()
            prompt_text = "Prompt:" + prompt_part.strip()
            return header, prompt_text
        else:
            return content, ""


if __name__ == "__main__":
    from PyQt6.QtWidgets import QApplication
    import sys
    from session_manager import session_manager

    app = QApplication(sys.argv)

    saved_user = session_manager.load_session()
    win = FavouritesWindow(saved_user)
    win.show()

    sys.exit(app.exec())
