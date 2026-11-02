"""RAG чатбот + санах ой. FastAPI болон UI-д хоёуланд нь ашиглагдана."""
import prompts
from rag import Retriever
from agent import ConversationMemory


class RagChatbot:
    def __init__(self):
        self.retriever = Retriever()
        self.memory = ConversationMemory()

    def ask(self, question):
        hits = self.retriever.search(question)
        context = "\n".join(t for _, t in hits)
        answer = prompts.rag_prompt(question, context)
        self.memory.add(question, answer)
        return {"answer": answer, "sources": [t for _, t in hits], "scores": [round(s, 3) for s, _ in hits]}
