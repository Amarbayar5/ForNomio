"""Тохиргоо: орчны хувьсагчаас унших. API түлхүүрийг кодонд бичихгүй!"""
import os

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
CHAT_MODEL = os.getenv("CHAT_MODEL", "gpt-4o-mini")
EMBED_MODEL = os.getenv("EMBED_MODEL", "text-embedding-3-small")
KB_PATH = os.getenv("KB_PATH", os.path.join(os.path.dirname(__file__), "data", "knowledge_base.txt"))
TOP_K = int(os.getenv("TOP_K", "2"))
# API түлхүүргүй үед LLM-ийн оронд түр загвар ашиглана (offline demo)
OFFLINE = not OPENAI_API_KEY
