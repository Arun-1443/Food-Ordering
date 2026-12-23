
import { useState } from "react";
import api from "../api";
import "./ChatAssistant.css";

function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! Welcome to Foodie. Ask me about our menu, food recommendations or ordering."
    }
  ]);

  async function sendMessage(event) {
    event.preventDefault();

    const question = message.trim();

    if (!question || loading) return;

    setMessages((current) => [
      ...current,
      { role: "user", text: question }
    ]);

    setMessage("");
    setLoading(true);

    try {
      // AI Service is reached through API Gateway.
      const response = await api.post("/api/ai/chat", {
        message: question
      });

      const answer =
        response.data?.reply ??
        response.data?.response ??
        response.data?.message ??
        response.data?.content ??
        (typeof response.data === "string"
          ? response.data
          : null);

      if (!answer) {
        throw new Error("AI service returned an empty response.");
      }

      setMessages((current) => [
        ...current,
        { role: "assistant", text: String(answer) }
      ]);

    } catch (error) {
      console.error("AI chat error:", error);

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          text:
            error.response?.data?.message ||
            "Sorry, I could not connect to the AI assistant. Please try again."
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="food-ai-widget">

      {isOpen && (
        <div className="food-ai-panel">

          <div className="food-ai-header">

            <div className="food-ai-heading">
              <div className="food-ai-avatar">
                <i className="bi bi-robot" />
              </div>

              <div>
                <h6>Foodie AI</h6>
                <small>
                  <span className="ai-online-dot" />
                  Your food assistant
                </small>
              </div>
            </div>

            <button
              type="button"
              className="food-ai-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close AI chat"
            >
              <i className="bi bi-x-lg" />
            </button>

          </div>

          <div className="food-ai-messages">

            {messages.map((item, index) => (
              <div
                key={index}
                className={`food-ai-message ${
                  item.role === "user"
                    ? "food-ai-user"
                    : "food-ai-bot"
                }`}
              >
                {item.text}
              </div>
            ))}

            {loading && (
              <div className="food-ai-message food-ai-bot">
                <span className="ai-typing">
                  AI is thinking...
                </span>
              </div>
            )}

          </div>

          <form
            className="food-ai-input-area"
            onSubmit={sendMessage}
          >

            <input
              type="text"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Ask me anything..."
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading || !message.trim()}
              aria-label="Send message"
            >
              <i className="bi bi-send-fill" />
            </button>

          </form>

        </div>
      )}

      <button
        type="button"
        className="food-ai-toggle"
        onClick={() => setIsOpen((current) => !current)}
        aria-label="Open Foodie AI assistant"
      >
        <i className={isOpen ? "bi bi-x-lg" : "bi bi-robot"} />
      </button>

    </div>
  );
}

export default ChatAssistant;
