import { AppBar, Toolbar, Typography, Button, Box } from "@mui/material";
import { NavLink, useNavigate } from "react-router-dom";

const linkSx = {
  color: "white",
  textDecoration: "none",
  px: 1.25,
  py: 0.5,
  borderRadius: 1.5,
  "&.active": { bgcolor: "rgba(255,255,255,.18)" },
};

export default function NavBar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    navigate("/login", { replace: true });
  };

  return (
    <AppBar
      position="sticky"
      sx={{
        background: "linear-gradient(90deg, #E4007C 0%, #D63A9D 45%, #3E2A7E 100%)",
        boxShadow: "0 4px 20px rgba(0,0,0,.1)",
      }}
    >
      <Toolbar sx={{ gap: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: ".5px", mr: 2 }}>
          BTG Fondo de Transacciones
        </Typography>

        {/* Links */}
        <Box sx={{ display: "flex", gap: 0.5, flexGrow: 1 }}>
          <NavLink to="/dashboard" style={{}} end sx={linkSx}>
            {({ isActive }) => (
              <Typography sx={{ ...linkSx, ...(isActive && linkSx["&.active"]) }}>Dashboard</Typography>
            )}
          </NavLink>
          <NavLink to="/products">
            {({ isActive }) => (
              <Typography sx={{ ...linkSx, ...(isActive && linkSx["&.active"]) }}>Fondos</Typography>
            )}
          </NavLink>
          <NavLink to="/subscriptions">
            {({ isActive }) => (
              <Typography sx={{ ...linkSx, ...(isActive && linkSx["&.active"]) }}>Mis suscripciones</Typography>
            )}
          </NavLink>
          <NavLink to="/transactions">
            {({ isActive }) => (
              <Typography sx={{ ...linkSx, ...(isActive && linkSx["&.active"]) }}>Transacciones</Typography>
            )}
          </NavLink>
          <NavLink to="/admin/products">
            {({ isActive }) => (
              <Typography sx={{ ...linkSx, ...(isActive && linkSx["&.active"]) }}>Admin</Typography>
            )}
          </NavLink>
        </Box>

        <NavLink to="/me/profile">
            {({ isActive }) => (
              <Typography sx={{ ...linkSx, ...(isActive && linkSx["&.active"]) }}>My Account</Typography>
            )}
          </NavLink>
        <Button
          color="inherit"
          variant="outlined"
          onClick={logout}
          sx={{ borderColor: "white", "&:hover": { borderColor: "white", bgcolor: "rgba(255,255,255,.12)" } }}
        >
          Salir
        </Button>
      </Toolbar>
    </AppBar>
  );
}
