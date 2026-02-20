import { useEffect, useMemo, useState } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from "react-native";
import { Picker } from "@react-native-picker/picker";

import { listOrdersApi } from "../api/order.api";
import { listOrderEventssApi, createOrderEventsApi, deleteOrderEventsApi } from "../api/order_events.api";

import type { Order } from "../types/order";
import type { OrderEvents } from "../types/order_events";
import { toArray } from "../types/drf";

export default function OrderEventssScreen() {
  const [events, setEvents] = useState<OrderEvents[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);

  const [note, setNote] = useState("");
  const [type, setType] = useState("CREATED");
  const [source, setSource] = useState("MOBILE");
  const [errorMessage, setErrorMessage] = useState("");

  const orderById = useMemo(() => {
    const map = new Map<number, Order>();
    orders.forEach((v) => map.set(v.id, v));
    return map;
  }, [orders]);

  const loadAll = async (): Promise<void> => {
    try {
      setErrorMessage("");

      const [eventsData, ordersData] = await Promise.all([
        listOrderEventssApi(),
        listOrdersApi(),
      ]);

      const eventsList = toArray(eventsData);
      const ordersList = toArray(ordersData);

      setEvents(eventsList);
      setOrders(ordersList);

      if (selectedOrderId === null && ordersList.length) setSelectedOrderId(ordersList[0].id);
    } catch {
      setErrorMessage("No se pudo cargar info. ¿Token? ¿baseURL? ¿backend encendido?");
    }
  };

  useEffect(() => { loadAll(); }, []);

  const createService = async (): Promise<void> => {
    try {
      setErrorMessage("");

      if (selectedOrderId === null) return setErrorMessage("Seleccione un a orden");

      const created = await createOrderEventsApi({
        order_id: selectedOrderId,
        event_type: type,
        source: source,
        note: note.trim(),
      });

      setEvents((prev) => [created, ...prev]);
      setSource("MOBILE");
      setType("CREATED")
      setNote("");
    } catch {
      setErrorMessage("No se pudo crear order events");
    }
  };

  const removeService = async (id: string): Promise<void> => {
    try {
      setErrorMessage("");
      await deleteOrderEventsApi(id);
      setEvents((prev) => prev.filter((s) => s.id !== id));
    } catch {
      setErrorMessage("No se pudo eliminar order events");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Order Events</Text>
      {!!errorMessage && <Text style={styles.error}>{errorMessage}</Text>}

      <Text style={styles.label}>Orders</Text>
      <View style={styles.pickerWrap}>
        <Picker
          selectedValue={selectedOrderId ?? ""}
          onValueChange={(value) => setSelectedOrderId(Number(value))}
          dropdownIconColor="#58a6ff"
          style={styles.picker}
        >
          {orders.map((v) => (
            <Picker.Item key={v.id} label={v.table_name} value={v.id} />
          ))}
        </Picker>
      </View>

        <Text style={styles.label}>Event Type</Text>
        <View style={styles.pickerWrap}>
        <Picker
            onValueChange={(value) => setType(String(value))}
            dropdownIconColor="#58a6ff"
            style={styles.picker}
        >
            <Picker.Item label="CREATED" value="CREATED" />
            <Picker.Item label="SENT_TO_KITCHEN" value="SENT_TO_KITCHEN" />
            <Picker.Item label="SERVED" value="SERVED" />
            <Picker.Item label="PAID" value="PAID" />
            <Picker.Item label="CANCELLED" value="CANCELLED" />
        </Picker>
        </View>

        <Text style={styles.label}>Source</Text>
        <View style={styles.pickerWrap}>
        <Picker
            onValueChange={(value) => setSource(String(value))}
            dropdownIconColor="#58a6ff"
            style={styles.picker}
        >
            <Picker.Item label="WEB" value="WEB" />
            <Picker.Item label="MOBILE" value="MOBILE" />
            <Picker.Item label="SYSTEM" value="SYSTEM" />
        </Picker>
        </View>

      <Text style={styles.label}>Notas</Text>
      <TextInput
        placeholder="Notas"
        placeholderTextColor="#8b949e"
        value={note}
        onChangeText={setNote}
        style={styles.input}
      />

      <Pressable onPress={createService} style={[styles.btn, { marginBottom: 12 }]}>
        <Text style={styles.btnText}>Crear</Text>
      </Pressable>

      <Pressable onPress={loadAll} style={[styles.btn, { marginBottom: 12 }]}>
        <Text style={styles.btnText}>Refrescar</Text>
      </Pressable>

      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const v = orderById.get(item.order_id);

          const line1 = v ? v.table_name : `order_id: ${item.order_id}`;

          const extras: string[] = [];
          if (item.event_type) extras.push(`Event Type: ${item.event_type}`);
          if (item.source) extras.push(`Source: ${item.source}`);
          if (item.note) extras.push(`Notas: ${item.note}`);

          return (
            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 10 }}>
                <Text style={styles.rowText} numberOfLines={1}>{line1}</Text>
                {extras.map((t, idx) => (
                  <Text key={idx} style={styles.rowSub} numberOfLines={1}>{t}</Text>
                ))}
              </View>

              <Pressable onPress={() => removeService(item.id)}>
                <Text style={styles.del}>Eliminar</Text>
              </Pressable>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0d1117", padding: 16 },
  title: { color: "#58a6ff", fontSize: 22, fontWeight: "800", marginBottom: 10 },
  error: { color: "#ff7b72", marginBottom: 10 },
  label: { color: "#8b949e", marginBottom: 6, marginTop: 6 },

  pickerWrap: {
    backgroundColor: "#161b22",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#30363d",
    marginBottom: 10,
    overflow: "hidden",
  },
  picker: { color: "#c9d1d9" },

  input: {
    backgroundColor: "#161b22",
    color: "#c9d1d9",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#30363d",
  },

  btn: { backgroundColor: "#21262d", borderColor: "#58a6ff", borderWidth: 1, padding: 12, borderRadius: 8 },
  btnText: { color: "#58a6ff", textAlign: "center", fontWeight: "700" },

  row: {
    backgroundColor: "#161b22",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#30363d",
  },
  rowText: { color: "#c9d1d9", fontWeight: "800" },
  rowSub: { color: "#8b949e", marginTop: 2 },
  del: { color: "#ff7b72", fontWeight: "800" },
});