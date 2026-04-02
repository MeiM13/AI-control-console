import random
from .registry import register_action


def move_box(direction, value, target):
    return {
        "type": "action",
        "action": "move_box",
        "direction": direction,
        "value": value,
        "target": target,
    }


def change_color():
    color = random.choice(["red", "blue"])
    return {"type": "action", "action": "change_color", "value": color}


def rotation(angle, target):
    return {
        "type": "action",
        "action": "rotation",
        "value": angle,
        "target": target,
    }


register_action("move_box", move_box)
register_action("change_color", change_color)
register_action("rotation", rotation)
