import { useEffect, useMemo, useState, useRef } from "react";
import {
  Box, Grid, Paper, Stack, Typography, Button, Chip, Divider,
  Table, TableHead, TableRow, TableCell, TableBody, TableContainer,
  IconButton, CircularProgress, Tooltip, Dialog, DialogTitle,
  DialogContent, DialogContentText, DialogActions, Snackbar, Alert,
  Skeleton, TextField, InputAdornment
} from "@mui/material";
import { Cancel, Autorenew, AddCircleOutline, Search } from "@mui/icons-material";
import { getOverview, cancelSubscription } from "../lib/dashboard";

function fmtCurrency(n) {
  try { return n?.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }); }
  catch { return `COP ${n ?? 0}`; }
}
function fmtDate(d) {
  const dt = d ? new Date(d) : null;
  return dt ? dt.toLocaleString("es-CO") : "-";
}

// --- micro-animación de conteo para KPIs ---
function useCountUp(target, duration = 600) {
  const [val, setVal] = useState(0);
  const startRef = useRef(null);
  const fromRef = useRef(0);

  useEffect(() => {
    const from = fromRef.current;
    const to = Number(target) || 0;
    if (to === from) { setVal(to); return; }
    const start = performance.now();
    startRef.current = start;

    const tick = (now) => {
      const elapsed = now - start;
      const p = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - p, 3); 
      const next = from + (to - from) * eased;
      setVal(next);
      if (p < 1) requestAnimationFrame(tick);
      else fromRef.current = to;
    };

    const r = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(r);
  }, [target, duration]);

  return val;
}

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [data, setData] = useState({
    balance: 0,
    totalInvested: 0,
    activeSubscriptions: [],
    allSubscriptions: [],
    recentTransactions: [],
    lastTransaction: null,
  });

  // UI state
  const [txFilter, setTxFilter] = useState("");
  // cancel dialog
  const [openDlg, setOpenDlg] = useState(false);
  const [cancelRow, setCancelRow] = useState(null);
  const [toast, setToast] = useState({ open: false, msg: "", sev: "success" });

  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const ov = await getOverview();
      console.log(ov)
      setData(ov);
    } catch (e) {
      console.error(e);
      setErr("No pudimos cargar el panel. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const kpis = useMemo(() => ([
    { key: "balance", label: "Saldo disponible", raw: data.balance },
    { key: "totalInvested", label: "Total invertido", raw: data.totalInvested },
    { key: "subs", label: "Suscripciones activas", raw: data.activeSubscriptions?.length ?? 0 },
    { key: "last", label: "Última transacción", raw: data.lastTransaction },
  ]), [data]);

  const onAskCancel = (row) => { setCancelRow(row); setOpenDlg(true); };
  const onConfirmCancel = async () => {
    try {
      await cancelSubscription(cancelRow.id);
      setToast({ open: true, msg: "Suscripción cancelada correctamente", sev: "success" });
      setOpenDlg(false);
      setCancelRow(null);
      await load();
    } catch (e) {
      console.error(e);
      setToast({ open: true, msg: "No se pudo cancelar la suscripción", sev: "error" });
    }
  };

  const filteredTx = useMemo(() => {
    const q = txFilter.trim().toLowerCase();
    if (!q) return (data.recentTransactions ?? []).slice(0, 8);
    return (data.recentTransactions ?? [])
      .filter(t => `${t.product_name ?? t.product_id}`.toLowerCase().includes(q) ||
                   `${t.type}`.toLowerCase().includes(q))
      .slice(0, 8);
  }, [txFilter, data.recentTransactions]);

  const kpiBalance = useCountUp(data.balance, 650);
  const kpiInvested = useCountUp(data.totalInvested, 650);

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
      <Stack spacing={3}>
        {/* Encabezado */}
        <Stack direction={{ xs: "column", sm: "row" }} alignItems={{ xs: "flex-start", sm: "center" }} justifyContent="space-between" gap={1}>
          <Box>
            <Typography variant="h5" fontWeight={800}>Resumen general</Typography>
            <Typography color="text.secondary">Estado de tu cuenta y actividad reciente</Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              startIcon={<Autorenew sx={{ animation: loading ? "spin 1.2s linear infinite" : "none" }} />}
              onClick={load}
              disabled={loading}
              sx={{
                '@keyframes spin': { '0%': { transform: 'rotate(0deg)' }, '100%': { transform: 'rotate(360deg)' } }
              }}
            >
              Actualizar
            </Button>
            <Button
              variant="contained"
              startIcon={<AddCircleOutline />}
              sx={{
                background: "linear-gradient(90deg, #E4007C 0%, #D63A9D 45%, #3E2A7E 100%)",
                boxShadow: "0 8px 20px rgba(62,42,126,.25)",
                '&:hover': { filter: 'brightness(0.95)' }
              }}
              href="/products"
            >
              Nueva suscripción
            </Button>
          </Stack>
        </Stack>

        {/* KPIs */}
        <Grid container spacing={2}>
          {kpis.map((k, i) => (
            <Grid item xs={12} sm={6} md={3} key={k.key}>
              <Paper sx={{ p: 2.25, borderRadius: 3, position: 'relative', overflow: 'hidden' }}>
                <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(400px 200px at 110% -10%, rgba(228,0,124,.12), transparent 40%)' }} />
                <Typography variant="body2" color="text.secondary">{k.label}</Typography>
                <Typography variant="h6" fontWeight={800}>
                  {k.key === 'balance' ? fmtCurrency(kpiBalance) :
                   k.key === 'totalInvested' ? fmtCurrency(kpiInvested) :
                   k.key === 'subs' ? (k.raw ?? 0) :
                   (data.lastTransaction ? `${data.lastTransaction.type} · ${fmtDate(data.lastTransaction.created_at)}` : "—")}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>

        {loading ? (
          <Box sx={{ py: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={5}>
                <Paper sx={{ p: 2.5, borderRadius: 3 }}>
                  <Skeleton variant="text" width={180} height={28} />
                  <Stack spacing={1.5} mt={1.5}>
                    {Array.from({ length: 3 }).map((_, idx) => (
                      <Skeleton key={idx} variant="rounded" height={64} />
                    ))}
                  </Stack>
                </Paper>
              </Grid>
              <Grid item xs={12} md={7}>
                <Paper sx={{ p: 2.5, borderRadius: 3 }}>
                  <Skeleton variant="text" width={220} height={28} />
                  <Skeleton variant="rounded" height={240} sx={{ mt: 1.5 }} />
                </Paper>
              </Grid>
            </Grid>
          </Box>
        ) : err ? (
          <Alert severity="error">{err}</Alert>
        ) : (
          <>
            <Grid container spacing={2}>
              {/* Suscripciones activas (tarjetas) */}
              <Grid item xs={12} md={5}>
                <Paper sx={{ p: 2.5, borderRadius: 3, height: "100%" }}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                    <Typography variant="h6" fontWeight={800}>Suscripciones activas</Typography>
                    <Chip
                      label={`${data.activeSubscriptions?.length ?? 0}`}
                      size="small"
                      sx={{ bgcolor: "rgba(62,42,126,.08)", color: "secondary.main", fontWeight: 700 }}
                    />
                  </Stack>

                  {data.activeSubscriptions?.length ? (
                    <Stack spacing={1.5}>
                      {data.activeSubscriptions.map((s) => (
                        <Paper key={s.id} variant="outlined" sx={{ p: 1.5, borderRadius: 2, transition: 'transform .15s ease, box-shadow .15s ease', '&:hover': { transform: 'translateY(-2px)', boxShadow: 4 } }}>
                          <Stack direction="row" alignItems="center" justifyContent="space-between">
                            <Box>
                              <Typography fontWeight={700}>{s.product_name ?? `Fondo #${s.product_id}`}</Typography>
                              <Typography variant="body2" color="text.secondary">
                                Monto: {fmtCurrency(s.amount)} · Desde: {fmtDate(s.opened_at)}
                              </Typography>
                            </Box>
                            <Tooltip title="Cancelar suscripción">
                              <span>
                                <IconButton color="error" onClick={() => onAskCancel(s)}>
                                  <Cancel />
                                </IconButton>
                              </span>
                            </Tooltip>
                          </Stack>
                        </Paper>
                      ))}
                    </Stack>
                  ) : (
                    <Typography color="text.secondary">No tienes suscripciones activas.</Typography>
                  )}
                </Paper>
              </Grid>

              {/* Transacciones recientes */}
              <Grid item xs={12} md={7} >
                <Paper sx={{ p: 2.5, borderRadius: 3 }}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} gap={1.5} alignItems={{ xs: 'stretch', sm: 'center' }} justifyContent="space-between" sx={{ mb: 1.5 }}>
                    <Typography variant="h6" fontWeight={800}>Últimas transacciones</Typography>
                    <TextField
                      size="small"
                      placeholder="Filtrar por tipo o fondo"
                      value={txFilter}
                      onChange={(e) => setTxFilter(e.target.value)}
                      InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }}
                    />
                  </Stack>

                  <TableContainer sx={{ maxHeight: 360 }}>
                    <Table stickyHeader size="small" aria-label="Tabla de transacciones recientes">
                      <TableHead>
                        <TableRow>
                          <TableCell>Fecha</TableCell>
                          <TableCell>Tipo</TableCell>
                          <TableCell>Fondo</TableCell>
                          <TableCell align="right">Monto</TableCell>
                          <TableCell align="right">Saldo después</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {filteredTx.map((t) => (
                          <TableRow key={t.event_id} hover>
                            <TableCell>{fmtDate(t.created_at)}</TableCell>
                            <TableCell>
                              <Chip
                                label={t.type === "APERTURA" || t.type === "SUBSCRIBE" ? "Apertura" : "Cancelación"}
                                size="small"
                                color={t.type === "APERTURA" || t.type === "SUBSCRIBE" ? "success" : "default"}
                                variant="outlined"
                              />
                            </TableCell>
                            <TableCell>{t.product_name ?? `Fondo #${t.product_id}`}</TableCell>
                            <TableCell align="right">{fmtCurrency(t.amount)}</TableCell>
                            <TableCell align="right">{fmtCurrency(t.balance_after)}</TableCell>
                          </TableRow>
                        ))}
                        {!filteredTx.length && (
                          <TableRow>
                            <TableCell colSpan={5} align="center">
                              <Typography variant="body2" color="text.secondary">Sin resultados para “{txFilter}”.</Typography>
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>

                  <Divider sx={{ my: 1.5 }} />
                  <Stack direction="row" justifyContent="flex-end">
                    <Button href="/transactions" size="small">Ver todo el historial</Button>
                  </Stack>
                </Paper>
              </Grid>
            </Grid>

            {/* ============================================= */}
            {/* Duplicado pedido: tabla de Suscripciones activas al final */}
            {/* ============================================= */}
            <Box sx={{ mt: 2 }}>
              <Paper sx={{ p: 2.5, borderRadius: 3 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
                  <Typography variant="h6" fontWeight={800}>Suscripciones activas (tabla)</Typography>
                  <Chip label={`${data.allSubscriptions?.length ?? 0}`} size="small" />
                </Stack>

                <TableContainer>
                  <Table size="small" aria-label="Tabla de suscripciones activas">
                    <TableHead>
                      <TableRow>
                        <TableCell>Fondo</TableCell>
                        <TableCell>Desde</TableCell>
                        <TableCell align="right">Monto</TableCell>
                        <TableCell align="center">Acciones</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {(data.allSubscriptions ?? []).map((s) => (
                        <TableRow key={s.id} hover>
                          <TableCell>{s.product_name ?? `Fondo #${s.product_id}`}</TableCell>
                          <TableCell>{fmtDate(s.opened_at)}</TableCell>
                          <TableCell align="right">{fmtCurrency(s.amount)}</TableCell>
                          <TableCell align="center">
                            {
                              s.status !== 'CANCELED'?
                              <Tooltip title="Cancelar suscripción">
                                <span>
                                  <IconButton color="error" onClick={() => onAskCancel(s)}>
                                    <Cancel />
                                  </IconButton>
                                </span>
                              </Tooltip>
                              :`Cancelado el ${fmtDate(s.canceled_at)}`
                            }
                          </TableCell>
                        </TableRow>
                      ))}
                      {!(data.activeSubscriptions ?? []).length && (
                        <TableRow>
                          <TableCell colSpan={4} align="center">
                            <Typography variant="body2" color="text.secondary">No tienes suscripciones activas.</Typography>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
            </Box>
          </>
        )}
      </Stack>

      {/* Diálogo de cancelación */}
      <Dialog open={openDlg} onClose={() => setOpenDlg(false)}>
        <DialogTitle>Cancelar suscripción</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Seguro que deseas cancelar la suscripción al fondo{" "}
            <b>{cancelRow?.product_name ?? `#${cancelRow?.product_id}`}</b>?
            Se devolverán {fmtCurrency(cancelRow?.amount)} a tu saldo.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDlg(false)}>Cerrar</Button>
          <Button color="error" variant="contained" onClick={onConfirmCancel} startIcon={<Cancel />}>
            Cancelar suscripción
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