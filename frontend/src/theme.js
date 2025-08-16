import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#E4007C" },     // magenta / pink
    secondary: { main: "#3E2A7E" },   // deep purple
    background: {
      default: "#f8f6fb",
      paper: "rgba(255,255,255,0.85)",
    },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: '"Inter Variable", system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, "Helvetica Neue", Arial',
    h3: { fontWeight: 800, letterSpacing: -0.5 },
    h6: { fontWeight: 700 },
    button: { textTransform: "none", fontWeight: 700 },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 12, paddingInline: 20, paddingBlock: 10 },
      },
    },
    MuiTextField: {
      defaultProps: { variant: "outlined", fullWidth: true },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backdropFilter: "saturate(180%) blur(10px)",
          boxShadow:
            "0 10px 30px rgba(62,42,126,.12), 0 2px 10px rgba(0,0,0,.06)",
        },
      },
    },
  },
});

export default theme;
