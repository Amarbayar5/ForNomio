"""RAG: өгөгдлийг хэсэглэж, вектор хайлт хийнэ.
- API түлхүүртэй бол OpenAI embedding ашиглана.
- Түлхүүргүй бол TF-IDF (тэмдэгтийн n-gram) ашиглана — монгол хэлний нөхцөл, залгаварт тэсвэртэй."""
import numpy as np
import config


def load_chunks(path=None):
    """Мөр бүрийг тусдаа хэсэг (chunk) болгоно."""
    with open(path or config.KB_PATH, encoding="utf-8") as f:
        return [ln.strip() for ln in f if ln.strip()]


class Retriever:
    def __init__(self, chunks=None):
        self.chunks = chunks or load_chunks()
        if config.OFFLINE:
            from sklearn.feature_extraction.text import TfidfVectorizer
            self.vec = TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 4), lowercase=True)
            self.matrix = self.vec.fit_transform(self.chunks)
            self.mode = "tfidf"
        else:
            self.matrix = self._embed(self.chunks)
            self.mode = "openai-embedding"

    @staticmethod
    def _embed(texts):
        from llm import _get_client
        resp = _get_client().embeddings.create(model=config.EMBED_MODEL, input=texts)
        m = np.array([d.embedding for d in resp.data], dtype="float32")
        return m / np.linalg.norm(m, axis=1, keepdims=True)

    def search(self, query, k=None):
        """Хамгийн ойр k хэсгийг [(оноо, текст), ...] хэлбэрээр буцаана."""
        k = k or config.TOP_K
        if self.mode == "tfidf":
            from sklearn.metrics.pairwise import cosine_similarity
            scores = cosine_similarity(self.vec.transform([query]), self.matrix)[0]
        else:
            q = self._embed([query])[0]
            scores = self.matrix @ q
        idx = np.argsort(scores)[::-1][:k]
        return [(float(scores[i]), self.chunks[i]) for i in idx]
