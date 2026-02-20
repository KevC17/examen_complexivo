import { useEffect, useState } from "react";
import {
  Container, Paper, Typography, TextField, Button, Stack,
  Table, TableHead, TableRow, TableCell, TableBody, IconButton, Alert,
  FormControl, InputLabel, Select, MenuItem
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

import { type Tables, listTablesApi } from "../api/table.api";
import { type Order, listOrdersAdminApi, createOrderApi, updateOrderApi, deleteOrderApi } from "../api/order.api";

export default function AdminOrdersPage() {
  const [items, setItems] = useState<Order[]>([]);
  const [tables, setTables] = useState<Tables[]>([]);
  const [error, setError] = useState("");

  const [editId, setEditId] = useState<number | null>(null);
  const [table, setTable] = useState<number>(0);
  const [items_summary, setItemsSummary] = useState("");
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState("PENDING");

  const load = async () => {
    try {
      setError("");
      const data = await listOrdersAdminApi();
      setItems(data.results); // DRF paginado
    } catch {
      setError("No se pudo cargar orders. ¿Login? ¿Token admin?");
    }
  };

  const loadTables = async () => {
    try {
      const data = await listTablesApi();
      setTables(data.results); // DRF paginado
      if (!table && data.results.length > 0) setTable(data.results[0].id);
    } catch {
      // si falla, no bloquea la pantalla
    }
  };

  useEffect(() => { load(); loadTables(); }, []);

  const save = async () => {
    try {
      setError("");
      if (!table) return setError("Seleccione una table");
      if (!items_summary.trim() || !status.trim()) return setError("Item summary y status son requeridos");

      const payload = {
        table: Number(table),
        items_summary: items_summary.trim(),
        total: Number(total),
        status: status,
      };

      if (editId) await updateOrderApi(editId, payload);
      else await createOrderApi(payload as any);

      setEditId(null);
      setItemsSummary("");
      setStatus("PENDING");
      setTotal(0);
      await load();
    } catch {
      setError("No se pudo guardar vehículo. ¿Token admin?");
    }
  };

  const startEdit = (v: Order) => {
    setEditId(v.id);
    setTable(v.table);
    setItemsSummary(v.items_summary);
    setTotal(v.total);
    setStatus(v.status);
  };

  const remove = async (id: number) => {
    try {
      setError("");
      await deleteOrderApi(id);
      await load();
    } catch {
      setError("No se pudo eliminar vehículo. ¿Token admin?");
    }
  };

  return (
    <Container sx={{ mt: 3 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" sx={{ mb: 2 }}>Admin Orders (Privado)</Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Stack spacing={2} sx={{ mb: 2 }}>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>

            <FormControl sx={{ width: 260 }}>
              <InputLabel id="table-label">Tables</InputLabel>
              <Select
                labelId="table-label"
                label="Tables"
                value={table}
                onChange={(e) => setTable(Number(e.target.value))}
              >
                {tables.map((m) => (
                  <MenuItem key={m.id} value={m.id}>
                    {m.name} (#{m.id})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField label="Item Summary" value={items_summary} onChange={(e) => setItemsSummary(e.target.value)} fullWidth />
            <TextField label="Total" type="number" value={total} onChange={(e) => setTotal(Number(e.target.value))} sx={{ width: 160 }} />
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <FormControl sx={{ width: 260 }}>
            <InputLabel id="status-label">Estado</InputLabel>
            <Select
                labelId="status-label"
                label="Estado"
                value={status}
                onChange={(e) => setStatus(String(e.target.value))}
            >
                <MenuItem value="PENDING">PENDING</MenuItem>
                <MenuItem value="IN_PROGRESS">IN_PROGRESS</MenuItem>
                <MenuItem value="SERVED">SERVED</MenuItem>
                <MenuItem value="PAID">PAID</MenuItem>
            </Select>
            </FormControl>

            <Button variant="contained" onClick={save}>{editId ? "Actualizar" : "Crear"}</Button>
            <Button variant="outlined" onClick={() => { setEditId(null); setItemsSummary(""); setStatus(""); setTotal(0) }}>Limpiar</Button>
            <Button variant="outlined" onClick={() => { load(); loadTables(); }}>Refrescar</Button>
          </Stack>
        </Stack>

        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Tables</TableCell>
              <TableCell>Item Summary</TableCell>
              <TableCell>Total</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((v) => (
              <TableRow key={v.id}>
                <TableCell>{v.id}</TableCell>
                <TableCell>{v.table_name ?? v.table}</TableCell>
                <TableCell>{v.items_summary}</TableCell>
                <TableCell>{v.total}</TableCell>
                <TableCell>{v.status}</TableCell>
                <TableCell align="right">
                  <IconButton onClick={() => startEdit(v)}><EditIcon /></IconButton>
                  <IconButton onClick={() => remove(v.id)}><DeleteIcon /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Container>
  );
}