export async function api(path, method = "GET", data) {
  const form = data instanceof FormData;
  const res = await fetch(process.env.NEXT_PUBLIC_API_URL + path, {
    credentials: "include",
    method,
    headers: data && !form ? { "Content-Type": "application/json" } : {},
    body: form ? data : JSON.stringify(data),
  });
  const result = await res.json().catch(() => null);
  if (!res.ok) throw new Error(result?.error || "Request failed. Please try again.");
  return result;
}
