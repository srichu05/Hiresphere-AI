import json
import os
from typing import List
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.feature_extraction.text import TfidfVectorizer

_roles_path = os.path.join(os.path.dirname(__file__), "../../data/job_roles.json")
with open(_roles_path) as f:
    JOB_ROLES: dict = json.load(f)


def match_roles(extracted_skills: List[str], top_n: int = 5) -> List[dict]:
    """
    Returns top N roles with cosine similarity match percentage.
    """
    if not extracted_skills:
        return []

    resume_text = " ".join(extracted_skills)
    role_names = list(JOB_ROLES.keys())
    role_texts = [" ".join(JOB_ROLES[r]) for r in role_names]

    corpus = [resume_text] + role_texts
    vectorizer = TfidfVectorizer()
    tfidf_matrix = vectorizer.fit_transform(corpus)

    scores = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:]).flatten()
    results = sorted(
        [{"role": role_names[i], "score": round(float(scores[i]) * 100, 1)}
         for i in range(len(role_names))],
        key=lambda x: -x["score"]
    )
    return results[:top_n]


def gap_analysis(extracted_skills: List[str], top_roles: List[dict]) -> dict:
    """
    For each top role, return missing skills.
    """
    gaps = {}
    skill_set = set(s.lower() for s in extracted_skills)
    for match in top_roles[:3]:
        role = match["role"]
        required = set(s.lower() for s in JOB_ROLES.get(role, []))
        missing = list(required - skill_set)
        gaps[role] = missing
    return gaps
