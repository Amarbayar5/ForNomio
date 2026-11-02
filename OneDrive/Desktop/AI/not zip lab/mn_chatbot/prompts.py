"""Prompt инженерчлэлийн 6 төрөл. Тус бүрийг ижил асуулт дээр туршиж болно (experiments.py)."""
import llm

SYSTEM_PROMPT = (
    "Чи Монгол хэлээр бичдэг найрсаг, эелдэг туслах чатбот. "
    "Хариултаа товч, энгийн, ойлгомжтой өг. Мэдэхгүй зүйлээ мэдэхгүй гэж шударгаар хэл."
)


def zero_shot(question):
    """Жишээгүй, шууд асуулт."""
    return llm.chat([{"role": "user", "content": question}])


def few_shot(sentence):
    """Жишээ үзүүлж, хариултын хэлбэрийг заана (эерэг/сөрөг ангилал)."""
    prompt = (
        "Дараах өгүүлбэрүүдийн эерэг, сөрөг байдлыг тодорхойл.\n"
        '1. "Энэ ресторан үнэхээр сайхан үйлчилгээтэй!" → Эерэг\n'
        '2. "Хоол нь хүйтэн, үйлчлэгч нь удаан байлаа." → Сөрөг\n'
        f'3. "{sentence}" → ?\n'
        "Зөвхөн нэг үгээр (Эерэг/Сөрөг) хариул."
    )
    return llm.chat([{"role": "user", "content": prompt}])


def chain_of_thought(question):
    """Алхам алхмаар бодуулна."""
    return llm.chat([{"role": "user", "content": question + "\nАлхам алхмаар бодоод хариуг гарга."}])


def system_prompted(question):
    """System prompt-оор чатботын зан төлөвийг тогтооно."""
    return llm.chat([
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": question},
    ])


def role_based(question, role="туршлагатай бизнес зөвлөх"):
    """Тодорхой дүр (role) өгнө."""
    prompt = f"Чи бол {role}. Асуултад нарийвчилсан, практикт суурилсан зөвлөгөө өг.\nАсуулт: {question}"
    return llm.chat([{"role": "user", "content": prompt}])


def rag_prompt(question, context):
    """Олдсон өгөгдөл дээр үндэслэн хариулуулна (RAG)."""
    prompt = (
        "Зөвхөн доорх өгөгдөл дээр үндэслэн асуултад хариул. "
        "Өгөгдөлд хариулт байхгүй бол 'Миний мэдээллийн санд энэ талаар мэдээлэл алга' гэж хэл.\n"
        f"Өгөгдөл:\n{context}\n\nАсуулт: {question}\nХариулт:"
    )
    return llm.chat([{"role": "system", "content": SYSTEM_PROMPT}, {"role": "user", "content": prompt}])
