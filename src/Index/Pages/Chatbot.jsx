import React from "react";
import ChatContainer from "../../components/Chat/ChatContainer";
import "./Chatbot.css";

export default function Chatbot() {
    return (
        <div className="chat-page">
            <h1>Chatbot</h1>
            <ChatContainer mode="full" />
        </div>
    );
}
