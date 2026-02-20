import { http } from "./http";
    
export type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type Tables = {  id: number;
                        name: string,
                        capacity: number,
                        is_available: boolean };

export async function listTablesApi() {
  const { data } = await http.get<Paginated<Tables>>("/api/tables/");
  return data; // { count, next, previous, results }
}

export async function createTableApi(name: string, capacity: number, is_available: boolean) {
  const { data } = await http.post<Tables>("/api/tables/", { name, capacity, is_available });
  return data;
}

export async function updateTableApi(id: number, name: string, capacity: number, is_available: boolean) {
  const { data } = await http.put<Tables>(`/api/tables/${id}/`, { name, capacity, is_available });
  return data;
}

export async function deleteTableApi(id: number) {
  await http.delete(`/api/tables/${id}/`);
}