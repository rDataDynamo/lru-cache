// fancy.js
class FLRU {
  constructor(cap) {
    this.capacity = cap;
    this.map = new Map();
  }

  put(k, v) {
    if (this.map.has(k)) {
      this.map.delete(k);
    } else if (this.map.size === this.capacity) {
      const fk = this.map.keys().next().value;
      this.map.delete(fk);
      return fk;
    }
    this.map.set(k, v);
    return null;
  }

  get(k) {
    if (!this.map.has(k)) return null;
    const v = this.map.get(k);
    this.map.delete(k);
    this.map.set(k, v);
    return v;
  }

  entries() {
    return Array.from(this.map.entries());
  }
}

let fCache = null;

// safe render that handles empty cache
function fRender(evicted = null) {
  const box = document.getElementById("f-display");
  box.innerHTML = "";

  if (!fCache) return;

  fCache.entries().forEach(([k, v]) => {
    const div = document.createElement("div");
    div.className = "cache-item";
    if (k === evicted) div.classList.add("evicted");
    div.innerText = `${k} → ${v}`;
    box.appendChild(div);
    // small animation class for newly added items
    if (k === evicted) {
      setTimeout(() => div.classList.remove("evicted"), 1200);
    }
  });
}

// Insert handler
function fInsert() {
  const capEl = document.getElementById("f-cap");
  const cap = parseInt(capEl.value) || 1;

  if (!fCache || fCache.capacity !== cap) {
    fCache = new FLRU(cap);
  }

  const k = document.getElementById("f-key").value.trim();
  const v = document.getElementById("f-value").value;

  if (k === "") {
    alert("Please enter a key.");
    return;
  }

  const ev = fCache.put(k, v);
  fRender(ev);

  // highlight newest item quickly
  highlightNew(k);
}

function highlightNew(key) {
  const nodes = Array.from(document.querySelectorAll(".cache-item"));
  const node = nodes.find(n => n.textContent.startsWith(key + " "));
  if (node) {
    node.classList.add("new");
    setTimeout(() => node.classList.remove("new"), 1000);
  }
}

// Get handler
function fGet() {
  if (!fCache) {
    alert("Cache is empty. Insert something first.");
    return;
  }

  const k = document.getElementById("f-key").value.trim();
  if (k === "") {
    alert("Please enter a key.");
    return;
  }

  const v = fCache.get(k);
  if (v === null) {
    alert("Key not found!");
  } else {
    // temporarily highlight the accessed item
    highlightNew(k);
  }
  fRender();
}

// attach buttons after DOM loaded
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("insertBtn").addEventListener("click", fInsert);
  document.getElementById("getBtn").addEventListener("click", fGet);

  // initial cache so render doesn't error
  const cap = parseInt(document.getElementById("f-cap").value) || 3;
  fCache = new FLRU(cap);
  fRender();
});
