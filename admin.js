
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
  getFirestore,
  collection,
  getDocs,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

import {
  firebaseConfigReady,
  firebaseConfig
} from "./firebase-admin-config.js";

const loginPanel = document.getElementById("loginPanel");
const dashboard = document.getElementById("dashboard");
const loginStatus = document.getElementById("loginStatus");
const loginButton = document.getElementById("loginButton");

const ADMIN_EMAIL = "aryank010626@gmail.com";

let auth = null;
let db = null;
let allRows = [];

function status(message, type = "error") {
  loginStatus.textContent = message;
  loginStatus.className = "form-status " + type;
}

if (!firebaseConfigReady) {
  status("Firebase configuration is missing. Check firebase-admin-config.js.");
} else {
  try {
    const app = initializeApp(firebaseConfig, "ARENA_ADMIN");
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (error) {
    console.error(error);
    status("Firebase initialization failed. Check your configuration.");
  }
}

loginButton.addEventListener("click", async () => {
  if (!auth) {
    status("Firebase is not connected. Check your configuration.");
    return;
  }

  const email = document.getElementById("adminEmail").value.trim().toLowerCase();
  const password = document.getElementById("adminPassword").value;

  if (email !== ADMIN_EMAIL) {
    status("This email is not authorised.");
    return;
  }

  if (!password) {
    status("Please enter your password.");
    return;
  }

  loginButton.disabled = true;
  loginButton.textContent = "Signing in...";

  try {
    await signInWithEmailAndPassword(auth, email, password);
    status("Login successful.", "success");
  } catch (error) {
    console.error(error);
    status("Login failed: " + error.code);
  } finally {
    loginButton.disabled = false;
    loginButton.textContent = "Sign In Securely";
  }
});

if (auth) {
  onAuthStateChanged(auth, user => {
    if (user && user.email?.toLowerCase() === ADMIN_EMAIL) {
      loginPanel.style.display = "none";
      dashboard.style.display = "block";
      loadRows();
    } else {
      loginPanel.style.display = "block";
      dashboard.style.display = "none";
    }
  });
}

document.getElementById("logoutButton").addEventListener("click", async () => {
  if (auth) await signOut(auth);
});

async function loadRows() {
  try {
    const snap = await getDocs(
      query(collection(db, "registrations"), orderBy("createdAt", "desc"))
    );

    allRows = snap.docs.map(doc => ({
      ...doc.data(),
      docId: doc.id
    }));

    render();
  } catch (error) {
    console.error(error);
    status("Could not load registrations. Check Firestore rules.");
  }
}

function render() {
  const term = document.getElementById("searchInput").value.toLowerCase();
  const event = document.getElementById("eventFilter").value;

  const rows = allRows.filter(r =>
    (!event || r.event === event) &&
    JSON.stringify(r).toLowerCase().includes(term)
  );

  document.getElementById("count").textContent =
    `${rows.length} shown · ${allRows.length} total registrations`;

  const body = document.getElementById("registrationsBody");
  body.innerHTML = "";

  rows.forEach(r => {
    const tr = document.createElement("tr");

    const members = (r.members || []).map(m => m.name).join(", ") || "—";

    [
      r.referenceId,
      r.event,
      r.leader?.name,
      r.leader?.college,
      r.leader?.phone,
      r.teamSize,
      members
    ].forEach(value => {
      const td = document.createElement("td");
      td.textContent = value ?? "";
      tr.appendChild(td);
    });

    body.appendChild(tr);
  });

  document.getElementById("emptyState").style.display =
    rows.length ? "none" : "block";
}

document.getElementById("searchInput").addEventListener("input", render);
document.getElementById("eventFilter").addEventListener("change", render);

document.getElementById("exportButton").addEventListener("click", () => {
  const header = [
    "Reference ID", "Event", "Leader Name", "Email",
    "Phone", "College", "Level", "Course", "Team Size", "Team Members"
  ];

  const rows = allRows.map(r => [
    r.referenceId,
    r.event,
    r.leader?.name,
    r.leader?.email,
    r.leader?.phone,
    r.leader?.college,
    r.leader?.level,
    r.leader?.course,
    r.teamSize,
    (r.members || []).map(m => `${m.name} (${m.course})`).join("; ")
  ]);

  const csv = [header, ...rows]
    .map(row => row.map(v =>
      '"' + String(v ?? "").replace(/"/g, '""') + '"'
    ).join(","))
    .join("\n");

  const url = URL.createObjectURL(
    new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" })
  );

  const a = document.createElement("a");
  a.href = url;
  a.download = "ARENA_2.0_registrations.csv";
  a.click();

  URL.revokeObjectURL(url);
});
