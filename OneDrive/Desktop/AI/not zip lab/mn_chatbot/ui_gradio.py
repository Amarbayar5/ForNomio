"""Gradio интерфэйс. Ажиллуулах: python ui_gradio.py"""
import gradio as gr
from chatbot import RagChatbot
from agent import ReActAgent

bot, agent = RagChatbot(), ReActAgent()


def respond(message, history, mode):
    if mode == "Агент (ReAct)":
        answer, _ = agent.run(message)
        return answer
    r = bot.ask(message)
    return r["answer"] + "\n\n Эх сурвалж: " + " | ".join(r["sources"])


demo = gr.ChatInterface(
    respond,
    additional_inputs=[gr.Radio(["RAG", "Агент (ReAct)"], value="RAG", label="Горим")],
    title="Монгол хэлний асуулт-хариултын чатбот",
)

if __name__ == "__main__":
    demo.launch()
