// src/App.jsx
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

import { Routes, Route } from "react-router-dom";

import Header from "./Index/Body/Header.jsx";
import Body from "./Index/Body/Body.jsx";
import Footer from "./Index/Body/Footer.jsx";

import Home from "./Index/Pages/Home.jsx";
import Chatbot from "./Index/Pages/Chatbot.jsx";
import { ChatProvider } from "./store/ChatContext";
import Admin from "./Index/Pages/admin.jsx";

export default function App() {
    return (
        <ChatProvider>
            <Header />
            <Body>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/chat" element={<Chatbot />} />
                    <Route path="/admin" element={<Admin />} />

                </Routes>
            </Body>
            <Footer />
        </ChatProvider>
    );
}
