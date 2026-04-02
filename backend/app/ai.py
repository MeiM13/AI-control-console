from .parser import parse_intent


def get_ai_response(q: str):
    return parse_intent(q)
