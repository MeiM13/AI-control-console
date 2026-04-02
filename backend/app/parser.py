import re
from . import actions  # Ensure side-effect registration runs before lookups.
from .registry import get_action

move = get_action("move_box")
color = get_action("change_color")
rotate = get_action("rotation")


def parse_intent(q: str):
    q = q.lower().strip()
    commands = []
    parts = [p.strip() for p in re.split(r"[,，、;；]+", q) if p.strip()]

    for part in parts:

        # 颜色控制
        if "红" in part:
            target = "red"
        elif "蓝" in part:
            target = "blue"
        else:
            target = "blue"

        if "移动" in part or "方块" in part and ("左" in part or "右" in part):
            direction = "left" if "左" in part else "right"
            distance = 50
            match = re.search(r"\d+", part)
            if match:
                try:
                    distance = int(match.group())
                except ValueError:
                    distance = 50

            commands.append(move(direction, distance, target))

        elif "旋转" in part and "度" in part:
            angle = 90
            match = re.search(r"\d+", part)
            if match:
                try:
                    angle = int(match.group())
                except ValueError:
                    angle = 90
            commands.append(rotate(angle, target))

    if len(commands) == 1:
        return commands[0]
    if len(commands) > 1:
        return {"type": "multi", "actions": commands}

    return {"type": "text", "content": f"我理解你说的是：{q}"}
