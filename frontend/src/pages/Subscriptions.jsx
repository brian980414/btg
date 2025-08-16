import { useEffect, useState } from "react";
import {
  Box, Grid, Paper, Stack, Typography, Button, Chip, CircularProgress,
  IconButton, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions,
  Snackbar, Alert, Tooltip
} from "@mui/material";
import { Cancel, Autorenew } from "@mui/icons-material";
import { listActiveSubscriptions } from "../lib/subscription";
import { cancelSubscription } from "../lib/subscription";

function fmtCurrency(n) {
  try { return n?.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }); }
  catch { return `COP ${n ?? 0}`; }
}
function fmtDate(d) {
  const dt = d ? new Date(d) : null;
  return dt ? dt.toLocaleString("es-CO") : "—";
}

export default function Subscriptions() {
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [rows, setRows] = useState([]);

  // cancel dialog
  const [openDlg, setOpenDlg] = useState(false);
  const [target, setTarget] = useState(null);
  const [busyCancel, setBusyCancel] = useState(false);

  const [toast, setToast] = useState({ open: false, msg: "", sev: "success" });

  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const data = await listActiveSubscriptions();
      setRows(data || []);
    } catch (e) {
      console.error(e);
      setErr("No pudimos cargar tus suscripciones. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const askCancel = (row) => { setTarget(row); setOpenDlg(true); };
  const doCancel = async () => {
    setBusyCancel(true);
    try {
      await cancelSubscription(target.id);
      setToast({ open: true, msg: "Suscripción cancelada correctamente", sev: "success" });
      setOpenDlg(false);
      setTarget(null);
      await load();
    } catch (e) {
      console.error(e);
      const msg = e?.response?.data?.detail || "No se pudo cancelar la suscripción.";
      setToast({ open: true, msg, sev: "error" });
    } finally {
      setBusyCancel(false);
    }
  };

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100dvh",
        p: { xs: 2, md: 4 },
        background:
          "radial-gradient(1200px 700px at 10% -10%, rgba(228,0,124,.10), transparent 60%)," +
          "radial-gradient(900px 600px at 110% 10%, rgba(62,42,126,.12), transparent 60%)," +
          "linear-gradient(180deg, #fff, #f6f3fb 60%, #faf9fd)",
        overflowX: "hidden",
      }}
    >
      <Stack spacing={2}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography variant="h5" fontWeight={800}>Suscripciones activas</Typography>
            <Typography variant="body2" color="text.secondary">
              Administra tus fondos vinculados. Puedes cancelar cuando lo necesites.
            </Typography>
          </Box>
          <Button
            variant="outlined"
            startIcon={<Autorenew />}
            onClick={load}
            disabled={loading}
          >
            Actualizar
          </Button>
        </Stack>

        {loading ? (
          <Box sx={{ display: "grid", placeItems: "center", py: 8 }}>
            <CircularProgress />
          </Box>
        ) : err ? (
          <Alert severity="error">{err}</Alert>
        ) : rows.length === 0 ? (
          <Paper sx={{ p: 4, borderRadius: 3, textAlign: "center" }}>
            <Typography fontWeight={700} sx={{ mb: 1 }}>No tienes suscripciones activas</Typography>
            <Typography color="text.secondary">Explora el catálogo y suscríbete a un fondo para empezar.</Typography>
            <Button
              href="/products"
              sx={{ mt: 2, background: "linear-gradient(90deg, #E4007C 0%, #D63A9D 45%, #3E2A7E 100%)" }}
              variant="contained"
            >
              Ver catálogo de fondos
            </Button>
          </Paper>
        ) : (
          <Grid container spacing={2}>
            {rows.map((s) => (
              <Grid item xs={12} md={6} lg={4} key={s.id}>
                <Paper sx={{ p: 2, borderRadius: 3, height: "100%" }}>
                  <Stack spacing={1.2}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                      <Typography variant="h6" fontWeight={800}>
                        {s.product?.name ?? `Fondo #${s.product_id}`}
                      </Typography>
                      <Chip size="small" label={s.status} color="success" variant="outlined" />
                    </Stack>
                    <Typography color="text.secondary" variant="body2">
                      Apertura: {fmtDate(s.opened_at)}
                    </Typography>
                    <Typography fontWeight={700}>
                      Monto invertido: {fmtCurrency(s.amount)}
                    </Typography>

                    <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ mt: 1 }}>
                      <Tooltip title="Cancelar suscripción">
                        <span>
                          <IconButton color="error" onClick={() => askCancel(s)}>
                            <Cancel />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </Stack>
                  </Stack>
                </Paper>
              </Grid>
            ))}
          </Grid>
        )}
      </Stack>

      {/* Diálogo de confirmación */}
      <Dialog open={openDlg} onClose={() => setOpenDlg(false)}>
        <DialogTitle>Cancelar suscripción</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Seguro que deseas cancelar la suscripción al fondo{" "}
            <b>{target?.product?.name ?? `#${target?.product_id}`}</b>?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDlg(false)}>Cerrar</Button>
          <Button
            color="error"
            variant="contained"
            startIcon={<Cancel />}
            onClick={doCancel}
            disabled={busyCancel}
          >
            {busyCancel ? "Cancelando…" : "Confirmar cancelación"}
          </Button>
        </DialogActions>
      </Dialog>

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
