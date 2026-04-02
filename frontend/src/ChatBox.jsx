import { useState } from "react";
import { sendMessage } from "./api";

export default function ChatBox({ enqueueActions }) {
    const [input, setInput] = useState("");
    const [output] = useState("");
    const [messages, setMessages] = useState([]);

    const handleSend = async () => {
        const userMsg = { role: "user", content: input };
        setMessages(prev => [...prev, userMsg]);

        const res = await sendMessage(input);

        if (res.type === "multi") {
            enqueueActions(res.actions);
        } else {
            enqueueActions([res]);
        }

        setInput("");
    }

    return (
        <div>
            <h2>AI Console</h2>
            {messages.map((msg, index) => (
                <p key={index}>
                    <b>{msg.role}:</b> {msg.content}
                </p>
            ))}
            <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="请输入你的问题"
            ></input>

            <button onClick={handleSend}>发送</button>


            <p>{output}</p>
        </div>
    )
}