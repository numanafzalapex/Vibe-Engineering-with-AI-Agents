'use client';

import { useCallback, useState } from 'react';
import { Navbar } from './Navbar';
import { Hero } from './Hero';
import { About } from './About';
import { Skills } from './Skills';
import { Projects } from './Projects';
import { Experience } from './Experience';
import { Certifications } from './Certifications';
import { Contact } from './Contact';
import { Footer } from './Footer';
import { ChatbotWidget } from './Chatbot/ChatbotWidget';

export function PortfolioApp() {
  const [chatOpen, setChatOpen] = useState(false);
  const openChat = useCallback(() => setChatOpen(true), []);
  const closeChat = useCallback(() => setChatOpen(false), []);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar onOpenChat={openChat} />

      <main id="main-content">
        <Hero onOpenChat={openChat} />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Certifications />
        <Contact onOpenChat={openChat} />
      </main>

      <Footer />

      <ChatbotWidget isOpen={chatOpen} onOpen={openChat} onClose={closeChat} />
    </>
  );
}
