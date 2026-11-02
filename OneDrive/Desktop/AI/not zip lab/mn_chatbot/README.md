# Монгол хэлний асуулт-хариултын чатбот (LLM + Agentic AI)

## Суулгах
```
pip install -r requirements.txt
export OPENAI_API_KEY="sk-..."     # Windows: set OPENAI_API_KEY=sk-...
```
`OPENAI_API_KEY` тохируулаагүй бол **offline горим** (TF-IDF хайлт + хайлтын үр дүнг шууд буцаах) ажиллана — бүтцийг шалгахад хэрэгтэй.

## Ажиллуулах
- `python experiments.py`  — Prompt-ын 6 төрлийг туршиж `results.md` үүсгэнэ
- `uvicorn api:app --reload` — FastAPI (`POST /chat {"question": "...", "mode": "rag"|"agent"}`)
- `python ui_gradio.py` — Gradio чат интерфэйс

## Бүтэц
| Файл | Үүрэг |
|---|---|
| `data/knowledge_base.txt` | Өгөгдөл (мөр бүр нэг хэсэг). **Багийн сонгосон байгууллагын өгөгдлөөр солино.** |
| `rag.py` | Хэсэглэх, embedding, хайлт (RAG) |
| `prompts.py` | Zero-shot, Few-shot, CoT, System, Role-based, RAG prompt |
| `agent.py` | ReAct агент, хэрэгсэл (мэдлэгийн сан, Википедиа, тооцоолуур), санах ой |
| `chatbot.py`, `api.py`, `ui_gradio.py` | RAG бот, FastAPI, Gradio |

## Тэмдэглэл
- Заавар дахь `openai.ChatCompletion.create` нь `openai>=1.0` хувилбарт устсан тул шинэ `client.chat.completions.create` ашигласан.
- Vector DB: энд numpy хайлт ашигласан. MongoDB/Pinecone/FAISS руу `rag.py` доторх `Retriever`-ийг сольж шилжүүлж болно.
