import React from "react";
import ChatUI from "./ChatUI";
import { useChatActions, useChatState } from "../../store/ChatContext";

export default function ChatContainer({ mode = "compact" }) {
    const { messages, loading, error } = useChatState();
    const { send } = useChatActions();

    return (
        <ChatUI
            messages={messages}
            loading={loading}
            error={error}
            onSend={send}
            mode={mode}
        />
    );
}
