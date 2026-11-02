"""Agentic AI: ReAct (Reasoning + Acting) + Tools + Memory.

ReAct давталт: LLM "Thought → Action → Observation" хэлбэрээр сэтгэж, хэрэгсэл (tool) дуудаж,
үр дүнг нь авч эцсийн хариултыг (Final Answer) гаргана.
"""
import re
import ast
import operator
import requests
import llm
from rag import Retriever

# ---------- Хэрэгслүүд (Tools) ----------
_retriever = None


def knowledge_search(query):
    """Дотоод мэдээллийн сангаас хайна (RAG)."""
    global _retriever
    if _retriever is None:
        _retriever = Retriever()
    hits = _retriever.search(query)
    return "\n".join(t for _, t in hits)


_OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul,
        ast.Div: operator.truediv, ast.Pow: operator.pow, ast.USub: operator.neg}


def calculator(expr):
    """Аюулгүй тооны илэрхийлэл бодно (eval ашиглахгүй)."""
    def ev(n):
        if isinstance(n, ast.Constant) and isinstance(n.value, (int, float)):
            return n.value
        if isinstance(n, ast.BinOp) and type(n.op) in _OPS:
            return _OPS[type(n.op)](ev(n.left), ev(n.right))
        if isinstance(n, ast.UnaryOp) and type(n.op) in _OPS:
            return _OPS[type(n.op)](ev(n.operand))
        raise ValueError("дэмжигдээгүй илэрхийлэл")
    return str(ev(ast.parse(expr, mode="eval").body))


def wikipedia(title):
    """Монгол Википедиагаас өгөгдсөн гарчгийн товч тайлбар татна (вэб API)."""
    url = "https://mn.wikipedia.org/api/rest_v1/page/summary/" + requests.utils.quote(title)
    r = requests.get(url, timeout=10, headers={"User-Agent": "mn-chatbot-student-project"})
    if r.status_code != 200:
        return "Википедиагаас олдсонгүй."
    return r.json().get("extract", "Хоосон хариу.")


TOOLS = {"knowledge_search": knowledge_search, "calculator": calculator, "wikipedia": wikipedia}

REACT_SYSTEM = """Чи Монгол хэлээр хариулдаг туслах агент. Шаардлагатай бол хэрэгсэл ашигла.
Хэрэгслүүд:
- knowledge_search: дотоод мэдээллийн сангаас хайх (оролт: асуулт)
- wikipedia: Монгол Википедиагийн нийтлэл татах (оролт: гарчиг)
- calculator: тооцоо хийх (оролт: илэрхийлэл, жишээ нь 3*2+4)

Заавал дараах хэлбэрээр хариул:
Thought: <юу хийхээ бодсон зүйл>
Action: <хэрэгслийн нэр>
Action Input: <оролт>
Хэрэгслийн үр дүн (Observation) ирсний дараа үргэлжлүүлнэ. Хангалттай мэдээлэл болмогц:
Thought: <дүгнэлт>
Final Answer: <хэрэглэгчид өгөх эцсийн хариулт>"""


# ---------- Санах ой (Memory) ----------
class ConversationMemory:
    """Сүүлийн N харилцааг хадгална (LangChain ConversationBufferWindowMemory-тэй адил санаа)."""
    def __init__(self, max_turns=6):
        self.max_turns = max_turns
        self.turns = []  # [(user, assistant), ...]

    def add(self, user, assistant):
        self.turns.append((user, assistant))
        self.turns = self.turns[-self.max_turns:]

    def as_text(self):
        return "\n".join(f"Хэрэглэгч: {u}\nБот: {a}" for u, a in self.turns)


class ReActAgent:
    def __init__(self, max_steps=5):
        self.memory = ConversationMemory()
        self.max_steps = max_steps

    def run(self, question):
        history = self.memory.as_text()
        user_msg = (f"Өмнөх яриа:\n{history}\n\n" if history else "") + f"Асуулт: {question}"
        messages = [{"role": "system", "content": REACT_SYSTEM}, {"role": "user", "content": user_msg}]
        trace = []
        for _ in range(self.max_steps):
            out = llm.chat(messages, temperature=0)
            trace.append(out)
            fa = re.search(r"Final Answer:\s*(.*)", out, re.S)
            if fa:
                answer = fa.group(1).strip()
                self.memory.add(question, answer)
                return answer, trace
            act = re.search(r"Action:\s*(\w+)\s*\nAction Input:\s*(.*)", out)
            if not act:  # формат зөрвөл гаралтыг эцсийн хариулт гэж үзнэ
                self.memory.add(question, out.strip())
                return out.strip(), trace
            name, arg = act.group(1), act.group(2).strip()
            try:
                obs = TOOLS[name](arg) if name in TOOLS else f"'{name}' гэх хэрэгсэл алга."
            except Exception as e:
                obs = f"Алдаа: {e}"
            trace.append(f"Observation: {obs}")
            messages.append({"role": "assistant", "content": out})
            messages.append({"role": "user", "content": f"Observation: {obs}"})
        answer = "Уучлаарай, хариултыг тодорхойлож чадсангүй."
        self.memory.add(question, answer)
        return answer, trace
