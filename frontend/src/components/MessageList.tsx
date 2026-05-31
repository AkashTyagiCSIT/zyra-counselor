import { Message } from "../types";

interface Props {
  messages: Message[];
  onToggleRead: (messageId: string, currentRead: boolean) => void;
}

export function MessageList({ messages, onToggleRead }: Props) {
  if (messages.length === 0) {
    return <p className="empty-state">No messages.</p>;
  }

  return (
    <div className="card">
      <h3 className="section-title">Messages</h3>
      <ul className="message-list" role="list">
        {messages.map((msg) => (
          <li
            key={msg.id}
            className={`message-item-container ${!msg.read ? "message-unread" : ""}`}
          >
            <button
              className="message-item"
              onClick={() => onToggleRead(msg.id, msg.read)}
              aria-label={`Mark message from ${msg.from} as ${msg.read ? "unread" : "read"}`}
            >
              <div className="message-top">
                <span className="message-from">{msg.from}</span>
                <span className="message-time">
                  {new Date(msg.receivedAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                  })}
                </span>
              </div>
              <p className="message-subject">{msg.subject}</p>
              <p className="message-preview">{msg.preview}</p>
              {!msg.read && <span className="unread-dot" aria-label="Unread" />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
