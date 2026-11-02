"""Prompt-ын 6 төрлийг туршиж, үр дүнг results.md-д хадгална. Ажиллуулах: python experiments.py"""
import prompts
from rag import Retriever

tests = [
    ("Zero-shot", lambda: prompts.zero_shot("Монголын нийслэл хотыг нэрлэ.")),
    ("Few-shot", lambda: prompts.few_shot("Эндээс дахиж хоол захиалахгүй!")),
    ("Chain-of-thought", lambda: prompts.chain_of_thought(
        "Нэг ишиг 2 хөлтэй, нэг хурга 4 хөлтэй. Хэрэв 3 ишиг, 2 хурга байвал нийт хэдэн хөлтэй вэ?")),
    ("System prompt", lambda: prompts.system_prompted("Та өөрийгөө танилцуулна уу?")),
    ("Role-based", lambda: prompts.role_based("Гарааны бизнесээ эхлүүлэхэд юун дээр анхаарах вэ?")),
    ("RAG", lambda: (lambda q, r: prompts.rag_prompt(q, "\n".join(t for _, t in r.search(q))))(
        "Наадам хэдний өдөр болдог вэ?", Retriever())),
]

with open("results.md", "w", encoding="utf-8") as f:
    f.write("# Prompt туршилтын үр дүн\n\n")
    for name, fn in tests:
        ans = fn()
        print(f"== {name}\n{ans}\n")
        f.write(f"## {name}\n{ans}\n\n")
