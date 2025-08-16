import { useEffect, useMemo, useState } from "react";
import {
  Box, Paper, Stack, Typography, TextField, MenuItem, Button,
  Table, TableHead, TableBody, TableRow, TableCell,
  TablePagination, Chip, CircularProgress, Alert, Divider
} from "@mui/material";
import { Search, Replay } from "@mui/icons-material";
import { listTransactions } from "../lib/transactions";

function fmtCurrency(n) {
  try { return n?.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }); }
  catch { return `COP ${n ?? 0}`; }
}
function fmtDate(d) {
  const dt = d ? new Date(d) : null;
  return dt ? dt.toLocaleString("es-CO") : "-";
}

export default function Transactions() {
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [rows, setRows] = useState([]);

  // filtros
  const [type, setType] = useState("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // paginación (cliente; si tu backend soporta paginación, pásale page/limit)
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRpp] = useState(10);

  const fetchData = async () => {
    setLoading(true);
    setErr("");
    try {
      const params = {};
      if (type !== "ALL") params.type = type;
      if (dateFrom) params.date_from = dateFrom;
      if (dateTo) params.date_to = dateTo;
      // si tu backend soporta server-side pagination:
      // params.limit = rowsPerPage; params.page = page + 1;
      const data = await listTransactions(params);
      // normalizo algunos campos
      const normalized = (data ?? []).map(t => ({
        id: t.event_id || t._id,
        created_at: t.created_at,
        type: t.type,
        product_id: t.product_id,
        product_name: t.product_name, // si lo guardas en Mongo
        amount: t.amount,
        balance_after: t.balance_after,
      }));
      setRows(normalized);
      // si fuera server-side, aquí también actualizarías total desde headers o payload
    } catch (e) {
      console.error(e);
      setErr("No pudimos cargar el historial. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); /* eslint-disable-next-line */ }, []);

  // cliente: recorta por page
  const sliced = useMemo(() => {
    const start = page * rowsPerPage;
    return rows.slice(start, start + rowsPerPage);
  }, [rows, page, rowsPerPage]);

  const onSearch = async () => {
    setPage(0);
    await fetchData();
  };
  const onClear = async () => {
    setType("ALL"); setDateFrom(""); setDateTo(""); setPage(0);
    await fetchData();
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
        <Typography variant="h5" fontWeight={800}>Historial de transacciones</Typography>
        <Typography variant="body2" color="text.secondary">
          Consulta aperturas y cancelaciones de tus fondos. Filtra por tipo y rango de fechas.
        </Typography>

        <Paper sx={{ p: 2, borderRadius: 3 }}>
          {/* Filtros */}
          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <TextField
              select
              label="Tipo"
              value={type}
              onChange={(e) => setType(e.target.value)}
              sx={{ minWidth: 200 }}
            >
              <MenuItem value="ALL">Todos</MenuItem>
              <MenuItem value="APERTURA">Apertura</MenuItem>
              <MenuItem value="CANCELACION">Cancelación</MenuItem>
            </TextField>

            <TextField
              label="Desde"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
            <TextField
              label="Hasta"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />

            <Stack direction="row" spacing={1} sx={{ ml: "auto" }}>
              <Button variant="outlined" startIcon={<Replay />} onClick={onClear}>Limpiar</Button>
              <Button
                variant="contained"
                startIcon={<Search />}
                onClick={onSearch}
                sx={{ background: "linear-gradient(90deg, #E4007C 0%, #D63A9D 45%, #3E2A7E 100%)" }}
              >
                Buscar
              </Button>
            </Stack>
          </Stack>

          <Divider sx={{ my: 2 }} />

          {loading ? (
            <Box sx={{ display: "grid", placeItems: "center", py: 8 }}>
              <CircularProgress />
            </Box>
          ) : err ? (
            <Alert severity="error">{err}</Alert>
          ) : (
            <>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Fecha</TableCell>
                    <TableCell>Tipo</TableCell>
                    <TableCell>Fondo</TableCell>
                    <TableCell align="right">Monto</TableCell>
                    <TableCell align="right">Saldo después</TableCell>
                    <TableCell>Id evento</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sliced.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell>{fmtDate(t.created_at)}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={t.type === "APERTURA" ? "Apertura" : "Cancelación"}
                          color={t.type === "APERTURA" ? "success" : "default"}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{t.product_name ?? `Fondo #${t.product_id}`}</TableCell>
                      <TableCell align="right">{fmtCurrency(t.amount)}</TableCell>
                      <TableCell align="right">{fmtCurrency(t.balance_after)}</TableCell>
                      <TableCell sx={{ fontFamily: "monospace" }}>{t.id}</TableCell>
                    </TableRow>
                  ))}
                  {!sliced.length && (
                    <TableRow>
                      <TableCell colSpan={6} align="center" style={{ padding: 24 }}>
                        <Typography color="text.secondary">No hay transacciones para los filtros seleccionados.</Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>

              {/* Paginación cliente (si tienes server-side, adapta a tu total y handlers) */}
              <TablePagination
                component="div"
                count={rows.length}
                page={page}
                onPageChange={(_, p) => setPage(p)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(e) => { setRpp(parseInt(e.target.value, 10)); setPage(0); }}
                rowsPerPageOptions={[5, 10, 25, 50]}
                labelRowsPerPage="Filas por página"
              />
            </>
          )}
        </Paper>
      </Stack>
    </Box>
  );
}
