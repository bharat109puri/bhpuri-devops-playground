const result = document.querySelector("#result");
document.querySelector("#load").addEventListener("click", async () => {
  result.textContent = "Loading…";
  try {
    const response = await fetch("/api/products");
    if (!response.ok) throw new Error(`Catalog returned ${response.status}`);
    result.textContent = JSON.stringify(await response.json(), null, 2);
  }
  catch { result.textContent = "Catalog API is unavailable."; }
});
