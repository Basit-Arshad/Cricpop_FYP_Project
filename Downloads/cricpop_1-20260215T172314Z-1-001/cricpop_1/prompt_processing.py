from rapidfuzz import process, fuzz
import re
from docx import Document
import os


# Define events and numeric events
'''
EVENTS = [
    "six", "sixes", "four", "fours", "wicket", "wickets",
    "run", "runs", "catch", "catches", "stumping", "stumpings"
]
'''
EVENTS = [
    # Batting events
    "six", "sixes",
    "four", "fours",
    "single", "singles",
    "double", "doubles",
    "three", "threes",
    "boundary",
    "dot ball", "dot",
    
    # Wicket events
    "wicket", "wickets",
    "bowled",
    "caught", "catch", "catches",
    "lbw",
    "stumping", "stumpings",
    "run out", "runout",
    "hit wicket",
    
    # Bowling events
    "no ball", "noball",
    "wide", "wides",
    "maiden over",
    "free hit",
    "overthrow",
    "appeal",
    
    # Milestones
    "fifty", "half century",
    "century", "hundred",
    "double century",
    "hat trick", "hattrick",
    
    # Extras
    "leg bye", "leg byes",
    "bye", "byes",
    "overthrow", "overthrows",
    
    # Fielding actions
    "direct hit",
    "misfield",
    "dropped catch", "drop",
    
    # Match phrases
    "powerplay",
    "super over",
    "innings break",
    "review", "DRS",
    "umpire call",
    "third umpire",
]

NUMERIC_EVENTS = {
    "6": "sixes",
    "4": "fours",
    "1": "runs",
    "2": "runs",
    "3": "runs"
}

def load_players_from_docx():
    """
    Load players from players.docx file and return as a set for O(1) lookup
    """
    try:
        # Get the path to the players.docx file in the same directory
        current_dir = os.path.dirname(os.path.abspath(__file__))
        docx_path = os.path.join(current_dir, 'players.docx')
        
        if not os.path.exists(docx_path):
            print(f"Warning: players.docx not found at {docx_path}")
            # Return default players list
            return set([
                "babar azam", "virat kohli", "rohit sharma", "shaheen afridi",
                "kane williamson", "ben stokes", "joe root", "steve smith",
                "david warner", "mohammad rizwan", "shubman gill", "rishabh pant",
                "travis head", "pat cummins", "abdul razzaq"
            ])
        
        # Read the DOCX file
        doc = Document(docx_path)
        
        # Extract all text from paragraphs
        content = '\n'.join([para.text for para in doc.paragraphs if para.text.strip()])
        
        # Parse the content to extract player names
        # The content seems to be in quoted strings separated by commas
        import ast
        players = set()
        
        # Try to parse as Python literals first
        try:
            # Split by quotes and commas to extract names
            lines = content.split('\n')
            for line in lines:
                line = line.strip()
                if line:
                    # Remove leading/trailing quotes and split by comma
                    if '"' in line:
                        # Extract quoted strings
                        parts = line.split('"')
                        for i, part in enumerate(parts):
                            if i % 2 == 1 and part.strip():  # Odd indices are quoted strings
                                players.add(part.strip().lower())
                    else:
                        # Handle unquoted names separated by commas
                        names = line.split(',')
                        for name in names:
                            clean_name = name.strip().strip('"').strip()
                            if clean_name:
                                players.add(clean_name.lower())
        except Exception as e:
            print(f"Error parsing players: {e}")
            # Fallback: simple extraction
            import re
            # Find all quoted strings
            quoted_strings = re.findall(r'"([^"]+)"', content)
            for name in quoted_strings:
                if name.strip():
                    players.add(name.strip().lower())
        
        # If we didn't find any players, use default list
        if not players:
            print("Warning: No players found in DOCX file, using default list")
            return set([
                "babar azam", "virat kohli", "rohit sharma", "shaheen afridi",
                "kane williamson", "ben stokes", "joe root", "steve smith",
                "david warner", "mohammad rizwan", "shubman gill", "rishabh pant",
                "travis head", "pat cummins", "abdul razzaq"
            ])
        
        print(f"Loaded {len(players)} players from DOCX file")
        return players
        
    except Exception as e:
        print(f"Error loading players from DOCX: {e}")
        # Return default players list as fallback
        return set([
            "babar azam", "virat kohli", "rohit sharma", "shaheen afridi",
            "kane williamson", "ben stokes", "joe root", "steve smith",
            "david warner", "mohammad rizwan", "shubman gill", "rishabh pant",
            "travis head", "pat cummins", "abdul razzaq"
        ])

# Load players once at startup for O(1) lookup
PLAYERS = load_players_from_docx()

# 1) Remove long repeated letters: "baaabbbaaarrr" -> "babar"
def compress_chars(text):
    return re.sub(r"(.)\1+", r"\1", text)

# 2) Remove vowels for fallback matching
def disemvowel(text):
    return re.sub(r"[aeiou]", "", text)

def strong_match(text, choices, threshold):
    match = process.extractOne(text, choices, scorer=fuzz.WRatio)
    if match and match[1] >= threshold:
        return match[0]
    return None

def titanium_normalize(user_input):
    original = user_input.lower()
    compressed = compress_chars(original)
    no_vowel = disemvowel(compressed)
    tokens = compressed.split()

    # --- 1) Direct full-input matching ---
    player = strong_match(compressed, PLAYERS, 70)
    event = strong_match(compressed, EVENTS, 65)

    # --- 2) Token-based matching ---
    if not player:
        for t in tokens:
            p = strong_match(t, PLAYERS, 70)
            if p:
                player = p
                break

    if not event:
        for t in tokens:
            e = strong_match(t, EVENTS, 65)
            if e:
                event = e
                break

    # --- 3) n-gram sliding window matching ---
    # Increase threshold to reduce false positives
    if not player:
        words = original.split()
        for size in range(1, min(4, len(words)+1)):
            for i in range(len(words)-size+1):
                chunk = " ".join(words[i:i+size])
                p = strong_match(chunk, PLAYERS, 70)  # Increased from 60
                if p:
                    player = p
                    break

    # --- 4) vowel-less hardcore fallback ---
    # Increase threshold to avoid false positives like "show me" matching "shaheen"
    if not player:
        player = strong_match(no_vowel, [disemvowel(x) for x in PLAYERS], 65)
        if player:
            # Find the original player name
            de_voweled_players = [disemvowel(x) for x in PLAYERS]
            try:
                idx = de_voweled_players.index(player)
                player = list(PLAYERS)[idx]
            except (ValueError, IndexError):
                # If we can't find the index, keep the player as is
                pass

    # --- 5) numeric shorthand detection ---
    for t in tokens:
        if t in NUMERIC_EVENTS:
            event = NUMERIC_EVENTS[t]
            break

    # --- 6) Final validation - reject weak matches ---
    # Only accept results if they meet minimum quality threshold
    # Remove the basement fallback to avoid false positives

    return event, player

def validate_prompt(prompt_text):
    """
    Validate that the prompt is not empty and contains meaningful content.
    
    Args:
        prompt_text (str): The user's input prompt
    
    Returns:
        tuple: (bool, str) - (is_valid, error_message)
    """
    if not prompt_text or not prompt_text.strip():
        return False, "Please enter a prompt describing what highlights you want to extract."
    
    if len(prompt_text.strip()) < 3:
        return False, "Please provide a more detailed prompt."
    
    return True, ""


def process_prompt(prompt_text, video_path=None):
    """
    Process the user's prompt and video for reel generation.
    Uses fuzzy matching to extract event and player information.
    
    Args:
        prompt_text (str): The user's input prompt describing what highlights to extract
        video_path (str): Path to the uploaded video file
    
    Returns:
        dict: Processing results including status, event, player, and video info
    """
    print(f"Processing prompt: {prompt_text}")
    if video_path:
        print(f"Video file: {video_path}")
    
    # Use titanium_normalize to extract event and player from the prompt
    event, player = titanium_normalize(prompt_text)
    
    print(f"Detected Event: {event}")
    print(f"Detected Player: {player}")
    
    # Handle cases where event or player is not detected
    if not event and not player:
        # Both not detected
        message = (
            " Could not identify cricket event or player in your prompt.\n\n"
            "Please enter a prompt with both event and player name.\n\n"
            " Example prompts:\n"
            "  • All sixes by Babar Azam\n"
            "  • Virat Kohli fours\n"
            "  • Shaheen Afridi wickets\n"
            "  • Catches by Rishabh Pant\n"
            "  • Rohit Sharma runs\n"
            "  • Ben Stokes stumping"
        )
        status = 'error'
    elif not event:
        # Only player detected, event missing
        message = (
            f"⚠️ Detected Player: {player.title()}\n\n"
            "But could not identify the cricket event.\n\n"
            " Example prompts with events:\n"
            f"  • All sixes by {player.title()}\n"
            f"  • {player.title()} fours\n"
            f"  • {player.title()} wickets\n"
            f"  • Catches by {player.title()}\n"
            f"  • {player.title()} runs"
        )
        status = 'error'
    elif not player:
        # Only event detected, player missing
        message = (
            f"⚠️ Detected Event: {event.upper()}\n\n"
            "But could not identify the player name.\n\n"
            "📝 Example prompts with player names:\n"
            f"  • All {event} by Babar Azam\n"
            f"  • Virat Kohli {event}\n"
            f"  • Shaheen Afridi {event}\n"
            f"  • {event.capitalize()} by Rohit Sharma\n"
            f"  • Travis Head {event}"
        )
        status = 'error'
    else:
        # Both event and player detected successfully
        message = f"Prompt successfully processed!\n\nEvent: {event}\nPlayer: {player}"
        status = 'success'
    
    result = {
        'status': status,
        'message': message,
        'prompt': prompt_text,
        'video': video_path,
        'event': event,
        'player': player
    }
    
    return result


# -------------------
# Example usage / Testing
# -------------------
if __name__ == "__main__":
    test_inputs = [
        # sixes/fours
        "sics buy babaarrrrb azaaammma",
        "babar makes 6",
        "bbrr azmm 4r",
        "vlrat kohlli six",

        # wickets
        "shaheen afridi takes wckt",
        "stokes wckts",
        "jos buttler wickets",
        "pat cummns gets a wicket",

        # mixed messy
        "smthng crazy hits 6 by vlrat kohlli",
        "abdul razzaq cacth",
        "rishabh pant stmping",
        "travis head run"
    ]

    for inp in test_inputs:
        e, p = titanium_normalize(inp)
        print(f"\nInput: {inp}")
        print("Event:", e)
        print("Player:", p)
