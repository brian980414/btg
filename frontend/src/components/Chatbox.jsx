// src/components/Chatbot.jsx
import { useState, useRef, useEffect } from "react";
import { TextField, IconButton, Box, Paper, Typography, CircularProgress } from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import ChatIcon from "@mui/icons-material/Chat";
import CloseIcon from "@mui/icons-material/Close";
import { motion, AnimatePresence } from "framer-motion";
import { askAgent } from "../lib/ai";

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const newUserMsg = { sender: "user", text: input };
    setMessages((prev) => [...prev, newUserMsg]);
    setInput("");
    setLoading(true);

    try {
        const res = await askAgent(input);
      const reply = res.output || res;
      setMessages((prev) => [...prev, { sender: "bot", text: reply }]);
    } catch (err) {
        console.log(err)
      setMessages((prev) => [...prev, { sender: "bot", text: "Oops, something went wrong." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <IconButton
        onClick={() => setOpen(!open)}
        sx={{
          position: "fixed",
          bottom: 24,
          right: 24,
          zIndex: 9999,
          bgcolor: "primary.main",
          color: "white",
          boxShadow: 3,
          '&:hover': { bgcolor: "primary.dark" },
        }}
      >
        {open ? <CloseIcon /> : <ChatIcon />}
      </IconButton>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ duration: 0.3 }}
            style={{ position: "fixed", bottom: 100, right: 24, width: 350, zIndex: 9998 }}
          >
            <Paper elevation={4} sx={{ height: 400, display: "flex", flexDirection: "column", p: 2 }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                🤖 Ask our AI Agent
              </Typography>

              <Box sx={{ flex: 1, overflowY: "auto", mb: 1 }}>
                {messages.map((msg, i) => (
                  <Box
                    key={i}
                    sx={{
                      my: 1,
                      alignSelf: msg.sender === "user" ? "flex-end" : "flex-start",
                      maxWidth: "80%",
                      bgcolor: msg.sender === "user" ? "primary.light" : "grey.300",
                      p: 1.5,
                      borderRadius: 2,
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {msg.text}
                  </Box>
                ))}
                <div ref={bottomRef} />
              </Box>

              <Box sx={{ display: "flex", gap: 1 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Type your question..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                />
                <IconButton onClick={handleSend} disabled={loading || !input.trim()}>
                  {loading ? <CircularProgress size={20} /> : <SendIcon />}
                </IconButton>
              </Box>
            </Paper>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
