from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

from .ai import get_ai_response

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    type: str
    content: Optional[str] = None
    action: Optional[str] = None
    value: Optional[int | str] = None
    direction: Optional[str] = None


@app.post("/api/chat")
async def chat(request: ChatRequest):
    result = get_ai_response(request.message)
    print("AI返回:", result)

    # 统一兜底，避免前端因后端异常结构而失败
    if not isinstance(result, dict):
        return {"type": "text", "content": "后端返回格式错误"}

    t = result.get("type")
    if t == "action":
        return {
            "type": "action",
            "action": result.get("action"),
            "value": result.get("value"),
            "direction": result.get("direction"),
            "target": result.get("target"),
        }

    if t == "multi":
        actions = result.get("actions", [])
        if not isinstance(actions, list):
            actions = []
        return {"type": "multi", "actions": actions}

    return {"type": "text", "content": result.get("content", "我暂时无法理解你的意思")}


@app.get("/")
async def root():
    return {"message": "hello from FastAPI backend"}
