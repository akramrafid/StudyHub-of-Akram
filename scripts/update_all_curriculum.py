import re
import os

# Clean emojis and markdown clutter helper
def sanitize(text):
    if not text:
        return text
    # Remove markdown headers
    text = re.sub(r'^#+\s*', '', text, flags=re.MULTILINE)
    # Remove markdown bold/italic asterisks
    text = re.sub(r'\*{1,3}([^*]+)\*{1,3}', r'\1', text)
    # Remove emojis
    text = re.sub(r'[\U00010000-\U0010ffff]', '', text)
    text = re.sub(r'[\u2600-\u26ff\u2700-\u27bf\u2B50\u2728\u2713\u2714\u26A0\u26A1\u2318]', '', text)
    return text

print("Sanitization ready.")
