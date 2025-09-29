import React from "react";
import ChatUI from "./ChatUI";
import { useChatActions, useChatState } from "../../store/ChatContext";

/**
 * Behåller din backendkoppling via context.
 * Vi skickar "quick" vidare till ChatUI så de kan renderas ovanför input om du vill.
 */
export default function ChatContainer({ mode = "compact", quick = [] }) {
    const { messages, loading, error } = useChatState();
    const { send } = useChatActions();

    return (
        <ChatUI
            messages={messages}
            loading={loading}
            error={error}
            onSend={send}
            quick={quick}
            mode={mode}
        />
    );
}
