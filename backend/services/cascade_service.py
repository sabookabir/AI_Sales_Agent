import json
from services.groq_service import get_groq_completion
from typing import Literal

def classify_task(query: str) -> Literal["SIMPLE", "MEDIUM", "COMPLEX"]:
    system_prompt = """
You are a router. Classify the user query into exactly one of these categories: SIMPLE, MEDIUM, COMPLEX.
- SIMPLE: greetings, lookups, yes/no questions, factual recall
- MEDIUM: summaries, email drafts, short analyses, comparisons
- COMPLEX: multi-step strategy, objection handling, deal analysis, predictions
Output ONLY the category name. No other text.
"""
    result = get_groq_completion(
        prompt=query,
        system_message=system_prompt,
        model="llama-3.1-8b-instant",
        temperature=0.1
    )
    
    content = result["content"].strip().upper()
    if "COMPLEX" in content:
        return "COMPLEX"
    elif "MEDIUM" in content:
        return "MEDIUM"
    else:
        return "SIMPLE"

def get_model_for_complexity(complexity: str) -> str:
    if complexity == "SIMPLE":
        return "llama-3.1-8b-instant"
    elif complexity == "MEDIUM":
        return "llama-3.1-8b-instant"
    else:
        return "llama-3.3-70b-versatile"
