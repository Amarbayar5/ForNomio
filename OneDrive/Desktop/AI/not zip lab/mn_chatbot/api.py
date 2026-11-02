"""FastAPI сервер. Ажиллуулах: uvicorn api:app --reload
POST /chat {"question": "...", "mode": "rag" | "agent"}"""
from fastapi import FastAPI
from pydantic import BaseModel
from chatbot import RagChatbot
from agent import ReActAgent

app = FastAPI(title="Монгол хэлний асуулт-хариултын чатбот")
_bot = RagChatbot()
_agent = ReActAgent()


class ChatRequest(BaseModel):
    question: str
    mode: str = "rag"


@app.get("/health")
def health():
    return {"status": "ok", "retriever": _bot.retriever.mode}


@app.post("/chat")
def chat(req: ChatRequest):
    if req.mode == "agent":
        answer, trace = _agent.run(req.question)
        return {"answer": answer, "trace": trace}
    return _bot.ask(req.question)
