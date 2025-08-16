import { useEffect, useState } from "react";
import {
  Box, Paper, Stack, TextField, Typography, Button, MenuItem,
  Snackbar, Alert
} from "@mui/material";
import { Save } from "@mui/icons-material";
import { getProfile, updateProfile } from "../lib/profile";

export default function Profile() {
  const [form, setForm] = useState({
    full_name: "",
    document: "",
    phone_number: "",
    email: "",
    notification_type: "email",
  });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ open: false, msg: "", sev: "success" });

  useEffect(() => {
    const load = async () => {
      try {
        const me = await getProfile();
        setForm(me);
      } catch (e) {
        console.error(e);
        setToast({ open: true, msg: "Error cargando perfil", sev: "error" });
      }
    };
    load();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const { email, ...toSend } = form; // NO actualizar email
      await updateProfile(toSend);
      setToast({ open: true, msg: "Perfil actualizado correctamente", sev: "success" });
    } catch (e) {
      console.error(e);
      setToast({ open: true, msg: "No se pudo actualizar el perfil", sev: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100dvh",
        p: { xs: 2, md: 4 },
        background:
          "radial-gradient(900px 600px at 10% -10%, rgba(228,0,124,.08), transparent 60%)," +
          "linear-gradient(180deg, #fff, #f6f3fb 60%, #faf9fd)",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
      }}
    >
      <Paper sx={{ maxWidth: 500, width: "100%", p: 4, borderRadius: 4 }}>
        <Stack spacing={3}>
          <Typography variant="h5" fontWeight={800}>
            Mi perfil
          </Typography>
          <TextField
            label="Nombre completo"
            name="full_name"
            value={form.full_name}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            label="Número de celular"
            name="phone_number"
            value={form.phone_number}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            label="Correo electrónico"
            value={form.email}
            disabled
            fullWidth
          />
          <TextField
            select
            label="Notificaciones por"
            name="notification_type"
            value={form.notification_type}
            onChange={handleChange}
            fullWidth
          >
            <MenuItem value="email">Correo electrónico</MenuItem>
            <MenuItem value="sms">Mensaje de texto (SMS)</MenuItem>
          </TextField>

          <Button
            variant="contained"
            onClick={handleSave}
            startIcon={<Save />}
            disabled={loading}
            sx={{
              background: "linear-gradient(90deg, #E4007C 0%, #3E2A7E 100%)",
              '&:hover': { filter: 'brightness(0.95)' }
            }}
          >
            Guardar cambios
          </Button>
        </Stack>
      </Paper>

      <Snackbar
        open={toast.open}
        autoHideDuration={3500}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert onClose={() => setToast({ ...toast, open: false })} severity={toast.sev} variant="filled">
          {toast.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}
