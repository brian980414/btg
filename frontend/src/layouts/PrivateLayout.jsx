import { Outlet } from "react-router-dom";
import { Box } from "@mui/material";
import NavBar from "../components/NavBar";
import Chatbot from "../components/Chatbox";

export default function PrivateLayout() {
  return (
    <Box sx={{ width: "100%", minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <NavBar />
      {/* Contenedor de páginas */}
      <Box component="main" sx={{ flex: 1, width: "100%" }}>
        <Outlet />
      </Box>
      <Chatbot />
    </Box>
  );
}
