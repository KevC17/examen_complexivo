import { http } from "./http";
import type { OrderEvents } from "../types/order_events";
import type { Paginated } from "../types/drf";

export type OrderEventsCreatePayload = {
  order_id: number;
  event_type: string;
  source: string;
  note: string;
};

export async function listOrderEventssApi(): Promise<Paginated<OrderEvents> | OrderEvents[]> {
  const { data } = await http.get<Paginated<OrderEvents> | OrderEvents[]>("/api/order-events/");
  return data;
}

export async function createOrderEventsApi(payload: OrderEventsCreatePayload): Promise<OrderEvents> {
  const { data } = await http.post<OrderEvents>("/api/order-events/", payload);
  return data;
}

export async function deleteOrderEventsApi(id: string): Promise<void> {
  await http.delete(`/api/order-events/${id}/`);
}