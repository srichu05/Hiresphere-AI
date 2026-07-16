import json
import os
from typing import List, Tuple
from sklearn.feature_extraction.text import TfidfVectorizer

# Load skills taxonomy once at import
_taxonomy_path = os.path.join(os.path.dirname(__file__), "../../data/skills_taxonomy.json")
with open(_taxonomy_path) as f:
    SKILLS_TAXONOMY = json.load(f)

ALL_TECHNICAL = SKILLS_TAXONOMY["technical"]
ALL_SOFT = SKILLS_TAXONOMY["soft"]


def extract_skills(cleaned_text: str) -> Tuple[List[str], List[str]]:
    """
    Returns (technical_skills, soft_skills) found in resume text.
    Uses direct keyword matching (multi-word aware).
    """
    text_lower = cleaned_text.lower()

    technical = [skill for skill in ALL_TECHNICAL if skill.lower() in text_lower]
    soft = [skill for skill in ALL_SOFT if skill.lower() in text_lower]

    return list(set(technical)), list(set(soft))
