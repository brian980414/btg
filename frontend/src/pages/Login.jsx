import * as React from "react";
import {
  Box, Grid, Paper, Stack, Typography, TextField, Button, Divider,
  IconButton, InputAdornment, Link, Checkbox, FormControlLabel, Alert,
  Chip
} from "@mui/material";
import { Visibility, VisibilityOff, Google, Microsoft } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { login } from "../lib/auth";

const HERO_SRC = "../../../branding/login-hero.jpg";

export default function Login() {
  const [showPw, setShowPw] = React.useState(false);
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/dashboard", { replace: true });
    } catch (e) {
      setError("Credenciales inválidas");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Grid
      container
      sx={{
        width: "100%",
        minHeight: "100dvh",
        background:
          "radial-gradient(1200px 700px at 10% -10%, rgba(228,0,124,.20), transparent 60%)," +
          "radial-gradient(900px 600px at 110% 10%, rgba(62,42,126,.18), transparent 60%)," +
          "linear-gradient(180deg, #fff, #f4f1fa 60%, #f8f6fb)",
      }}
    >
      {/* Lado izquierdo: imagen de marca con overlay */}
      <Grid
        item
        xs={12}
        md={6}
        lg={7}
        sx={{
          position: "relative",
          display: { xs: "none", md: "block" },
          overflow: "hidden",
          backgroundImage: `linear-gradient(180deg, rgba(0,0,0,.25), rgba(0,0,0,.35)), url(${HERO_SRC})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <Box sx={{ position: "absolute", inset: 0, p: 6, display: "grid", placeItems: "center" }}>
          <Stack spacing={3} sx={{ maxWidth: 640, color: "#fff" }}>
            <Typography variant="overline" sx={{ opacity: .9, letterSpacing: 2 }}>For Business</Typography>
            <Typography variant="h3" fontWeight={900}>
              Gestiona tus <span style={{ color: "#FFD1EC" }}>Fondos</span> con Impacto
            </Typography>
            <Typography variant="h6" sx={{ opacity: .9 }}>
              Administra tus suscripciones, realiza aportes y consulta tu historial con seguridad.
            </Typography>
            <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
              {['Inversiones', 'Finanzas', 'Seguridad', 'Rendimiento'].map((t) => (
                <Chip key={t} label={t} sx={{
                  bgcolor: "rgba(255,255,255,.18)",
                  color: "#fff",
                  borderColor: "rgba(255,255,255,.35)",
                }} variant="outlined"/>
              ))}
            </Stack>
          </Stack>
        </Box>
      </Grid>

      {/* Lado derecho: tarjeta de login con glassmorphism */}
      <Grid item xs={12} md={6} lg={5} sx={{ display: "grid", placeItems: "center", p: { xs: 2, md: 6 } }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 5 },
            maxWidth: 440,
            width: "100%",
            borderRadius: 4,
            background: "rgba(255,255,255,.7)",
            backdropFilter: "saturate(160%) blur(8px)",
            boxShadow: "0 8px 40px rgba(62,42,126,.18)",
          }}
        >
          <Stack spacing={3} component="form" onSubmit={onSubmit}>
            <Box>
              <Typography variant="h5" fontWeight={800}>Bienvenido de nuevo</Typography>
              <Typography color="text.secondary">Ingresa tus credenciales para continuar</Typography>
            </Box>

            {error && <Alert severity="error">{error}</Alert>}

            <TextField
              label="Correo electrónico"
              type="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <TextField
              label="Contraseña"
              type={showPw ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPw((s) => !s)} edge="end" aria-label="mostrar contraseña">
                      {showPw ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <FormControlLabel control={<Checkbox defaultChecked />} label="Recordarme" />
              <Link href="/forgot-password" underline="hover">¿Olvidaste tu contraseña?</Link>
            </Stack>

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              sx={{
                py: 1.4,
                borderRadius: 999,
                textTransform: "none",
                fontWeight: 800,
                background: "linear-gradient(90deg, #E4007C 0%, #D63A9D 45%, #3E2A7E 100%)",
                boxShadow: "0 8px 24px rgba(228,0,124,.28)",
              }}
            >
              {loading ? "Iniciando…" : "Iniciar sesión"}
            </Button>

            <Link href="/register" underline="hover" textAlign={"end"}>Crear una cuenta</Link>
            <Divider>o</Divider>

            <Stack direction="row" spacing={1}>
              <Button fullWidth variant="outlined" startIcon={<Google />}>Google</Button>
              <Button fullWidth variant="outlined" startIcon={<Microsoft />}>Microsoft</Button>
            </Stack>

            <Typography variant="body2" color="text.secondary" textAlign="center">
              Al continuar, aceptas nuestros <Link href="#">Términos</Link> y <Link href="#">Política de Privacidad</Link>.
            </Typography>
          </Stack>
        </Paper>

        <Typography variant="caption" sx={{ mt: 3 }} color="text.secondary">
          © {new Date().getFullYear()} Tu Empresa
        </Typography>
      </Grid>
    </Grid>
  );
}
