"use client"

import { useState, useEffect } from "react"
import { FloatingControls } from "@/components/features/floating-controls"
import { Chatbot } from "@/components/features/chatbot"
import NextTopLoader from "nextjs-toploader"

export function ClientLayout() {
    const [isChatbotOpen, setIsChatbotOpen] = useState(false)

    useEffect(() => {
        if ("serviceWorker" in navigator) {
            navigator.serviceWorker
                .register("/sw.js")
                .then((registration) => {
                    console.log("SW registered: ", registration);
                })
                .catch((registrationError) => {
                    console.log("SW registration failed: ", registrationError);
                });
        }
    }, []);

    return (
        <>
            <NextTopLoader
                color="#f97316"
                initialPosition={0.08}
                crawlSpeed={200}
                height={3}
                crawl={true}
                showSpinner={false}
                easing="ease"
                speed={200}
                shadow="0 0 10px #f97316,0 0 5px #f97316"
            />
            <FloatingControls onChatbotToggle={() => setIsChatbotOpen(!isChatbotOpen)} />
            <Chatbot isOpen={isChatbotOpen} onClose={() => setIsChatbotOpen(false)} />
        </>
    )
}
