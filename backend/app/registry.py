actions_registry = {}


def register_action(name, func):
    actions_registry[name] = func


def get_action(name):
    return actions_registry.get(name)
