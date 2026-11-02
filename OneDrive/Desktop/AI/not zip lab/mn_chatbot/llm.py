"""LLM дуудлагын нэг цэг. API түлхүүр байхгүй бол offline горимд ажиллана."""
import config

_client = None


def _get_client():
    global _client
    if _client is None:
        from openai import OpenAI
        _client = OpenAI(api_key=config.OPENAI_API_KEY)
    return _client


def chat(messages, temperature=0.2):
    """messages: [{'role': 'system'|'user'|'assistant', 'content': str}]"""
    if config.OFFLINE:
        return _offline_reply(messages)
    resp = _get_client().chat.completions.create(
        model=config.CHAT_MODEL, messages=messages, temperature=temperature
    )
    return resp.choices[0].message.content


def _offline_reply(messages):
    """Түлхүүргүй үед: өгөгдсөн 'Өгөгдөл:' хэсгээс эхний өгүүлбэрийг буцаана."""
    last = messages[-1]["content"]
    if "Өгөгдөл:" in last:
        ctx = last.split("Өгөгдөл:", 1)[1].split("Асуулт:", 1)[0].strip()
        return ctx.split("\n")[0]
    return "[offline горим] OPENAI_API_KEY тохируулаагүй тул бодит LLM хариулт байхгүй."
