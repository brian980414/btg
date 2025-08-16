import { useEffect, useMemo, useState } from "react";
import {
  Box, Paper, Stack, Typography, TextField, Button, MenuItem, Select,
  FormControl, InputLabel, Alert, Snackbar, Divider, CircularProgress
} from "@mui/material";
import { AddCircleOutline } from "@mui/icons-material";
import { listProducts } from "../lib/products";
import { subscribeToFund } from "../lib/subscription";
import { getBalance } from "../lib/dashboard";

function fmtCurrency(n) {
  try { return n?.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }); }
  catch { return `COP ${n ?? 0}`; }
}

export default function Subscribe() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState("");
  const [toast, setToast] = useState({ open: false, msg: "", sev: "success" });
  const [products, setProducts] = useState([]);
  const [balance, setBalance] = useState(0);
  const [form, setForm] = useState({
    product_id: "",
    amount: "",
  });

  const selected = useMemo(
    () => products.find(p => String(p.id) === String(form.product_id)),
    [products, form.product_id]
  );

  const minAmount = selected?.minimum_amount ?? 0;

  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const [prods, bal] = await Promise.all([
        listProducts(),
        getBalance(),
      ]);
      setProducts(prods || []);
      setBalance(bal || 0);
      // precargar primer producto si hay
      if (prods?.length && !form.product_id) {
        setForm(f => ({ ...f, product_id: prods[0].id }));
      }
    } catch (e) {
      console.error(e);
      setErr("No pudimos cargar fondos o saldo. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    if (!form.product_id) {
      setErr("Selecciona un fondo para continuar.");
      return;
    }
    const amountNum = Number(form.amount);
    if (!Number.isFinite(amountNum) || amountNum <= 0) {
      setErr("Ingresa un monto válido mayor a 0.");
      return;
    }
    if (amountNum < minAmount) {
      setErr(`El monto mínimo para ${selected?.name ?? "este fondo"} es ${fmtCurrency(minAmount)}.`);
      return;
    }
    if (amountNum > balance) {
      setErr(`No tienes saldo suficiente. Saldo disponible: ${fmtCurrency(balance)}.`);
      return;
    }

    setSubmitting(true);
    try {
      await subscribeToFund(form.product_id, { amount: amountNum });
      setToast({ open: true, msg: "Suscripción creada correctamente", sev: "success" });
      // refrescar saldo y limpiar monto
      const bal = await getBalance();
      setBalance(bal || 0);
      setForm(f => ({ ...f, amount: "" }));
    } catch (e) {
      console.error(e);
      // Si viene del backend el mensaje 422 con el texto de negocio, muéstralo
      const msg = e?.response?.data?.detail || "No se pudo crear la suscripción.";
      setErr(msg);
    } finally {
      setSubmitting(false);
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
        display: "grid",
        placeItems: "center",
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: "100%",
          maxWidth: 720,
          p: { xs: 2.5, md: 4 },
          borderRadius: 3,
        }}
      >
        <Stack spacing={2} component="form" onSubmit={onSubmit}>
          <Typography variant="h5" fontWeight={800}>
            Nueva suscripción a fondo
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Selecciona el fondo y define el monto de tu suscripción. Recuerda que el monto debe ser mayor o igual al mínimo requerido y no superar tu saldo disponible.
          </Typography>

          <Divider light />

          {loading ? (
            <Box sx={{ display: "grid", placeItems: "center", py: 8 }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              {err && <Alert severity="error">{err}</Alert>}

              <Stack spacing={2}>
                <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
                  <FormControl fullWidth>
                    <InputLabel id="fund-select-label">Fondo</InputLabel>
                    <Select
                      labelId="fund-select-label"
                      label="Fondo"
                      value={form.product_id}
                      onChange={(e) => setForm(f => ({ ...f, product_id: e.target.value }))}
                    >
                      {(products ?? []).map(p => (
                        <MenuItem key={p.id} value={p.id}>
                          {p.name} {p.minimum_amount ? `· mín. ${fmtCurrency(p.minimum_amount)}` : ""}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <TextField
                    fullWidth
                    label="Monto a suscribir"
                    value={form.amount}
                    onChange={(e) => setForm(f => ({ ...f, amount: e.target.value }))}
                    inputMode="numeric"
                  />
                </Stack>

                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={2} justifyContent="space-between">
                    <Stack>
                      <Typography variant="body2" color="text.secondary">Saldo disponible</Typography>
                      <Typography variant="h6" fontWeight={800}>{fmtCurrency(balance)}</Typography>
                    </Stack>
                    <Stack>
                      <Typography variant="body2" color="text.secondary">Fondo seleccionado</Typography>
                      <Typography fontWeight={700}>{selected?.name ?? "—"}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Mínimo requerido: {fmtCurrency(minAmount)}
                      </Typography>
                    </Stack>
                  </Stack>
                </Paper>
              </Stack>

              <Button
                type="submit"
                variant="contained"
                size="large"
                startIcon={<AddCircleOutline />}
                disabled={submitting || !form.product_id}
                sx={{ alignSelf: "flex-end", mt: 1, background: "linear-gradient(90deg, #E4007C 0%, #D63A9D 45%, #3E2A7E 100%)" }}
              >
                {submitting ? "Procesando…" : "Confirmar suscripción"}
              </Button>
            </>
          )}
        </Stack>
      </Paper>

      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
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
