import { db, firebaseReady } from "./firebase-config.js";
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const form = document.getElementById("registrationForm");
const membersList = document.getElementById("membersList");
const addMemberButton = document.getElementById("addMember");
const statusBox = document.getElementById("formStatus");
const submitButton = document.getElementById("submitButton");
let memberCount = 0;
const eventSelect = document.getElementById("eventSelect");
const memberHelp = document.querySelector(".members-heading small");

function teamLimits(eventName) {
  if (eventName === "Free Fire") return { min: 3, max: 3, label: "Exactly 4 players total (leader + 3 members)." };
  if (eventName === "Xtempo") return { min: 3, max: 4, label: "4–5 students total (leader + 3–4 members)." };
  return { min: 0, max: 20, label: "Add the other team members. Do not add the team leader again." };
}
function updateMemberControls() {
  const limit = teamLimits(eventSelect.value);
  const current = membersList.querySelectorAll(".member-row").length;
  memberHelp.textContent = eventSelect.value ? limit.label : "Choose an event first. Add the other members of your team; do not add the leader again.";
  addMemberButton.disabled = !eventSelect.value || current >= limit.max;
  addMemberButton.textContent = current >= limit.max ? "Team limit reached" : "+ Add member";
}

document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("mainNav").classList.toggle("open");
});
document.querySelectorAll("#mainNav a").forEach(a => a.addEventListener("click", () => {
  document.getElementById("mainNav").classList.remove("open");
}));
document.querySelectorAll("[data-event]").forEach(button => button.addEventListener("click", () => {
  document.getElementById("eventSelect").value = button.dataset.event;
  document.getElementById("register").scrollIntoView({behavior:"smooth"});
}));

function addMember() {
  memberCount++;
  const row = document.createElement("div");
  row.className = "member-row";
  row.innerHTML = `
    <label>Member ${memberCount} name <i>*</i><input name="memberName" required maxlength="80" placeholder="Full name"></label>
    <label>Class / Year &amp; course <i>*</i><input name="memberCourse" required maxlength="80" placeholder="e.g. FYBBA"></label>
    <button class="remove-member" type="button" aria-label="Remove member">×</button>`;
  row.querySelector(".remove-member").addEventListener("click", () => {
    row.remove();
    updateMemberControls();
  });
  membersList.appendChild(row);
}
addMemberButton.addEventListener("click", () => {
  const limit = teamLimits(eventSelect.value);
  if (!eventSelect.value) {
    showStatus("Please choose an event before adding team members.", "error");
    return;
  }
  if (membersList.querySelectorAll(".member-row").length >= limit.max) return;
  addMember();
  updateMemberControls();
});
eventSelect.addEventListener("change", () => {
  membersList.innerHTML = "";
  updateMemberControls();
});
updateMemberControls();

function showStatus(message, type) {
  statusBox.textContent = message;
  statusBox.className = "form-status " + type;
}
function makeReference() {
  return "AR20-" + Date.now().toString(36).toUpperCase() + "-" +
    Math.random().toString(36).slice(2,6).toUpperCase();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  statusBox.className = "form-status";
  if (!firebaseReady || !db) {
    showStatus("The registration database is not connected yet. Please complete the Firebase setup before accepting real registrations.", "error");
    return;
  }

  const data = new FormData(form);
  const members = [...membersList.querySelectorAll(".member-row")].map(row => ({
    name: row.querySelector('[name="memberName"]').value.trim(),
    course: row.querySelector('[name="memberCourse"]').value.trim()
  }));
  const payload = {
    referenceId: makeReference(),
    event: String(data.get("event") || ""),
    leader: {
      name: String(data.get("leaderName") || "").trim(),
      email: String(data.get("email") || "").trim().toLowerCase(),
      phone: String(data.get("phone") || "").trim(),
      college: String(data.get("college") || "").trim(),
      level: String(data.get("level") || ""),
      course: String(data.get("course") || "").trim()
    },
    members,
    teamSize: members.length + 1,
    status: "received",
    createdAt: serverTimestamp()
  };

  if (!payload.event || !payload.leader.name || !payload.leader.email ||
      !/^[0-9]{10}$/.test(payload.leader.phone) || !payload.leader.college ||
      !payload.leader.level || !payload.leader.course) {
    showStatus("Please check all required fields and enter a valid 10-digit mobile number.", "error");
    return;
  }
  if (members.some(m => !m.name || !m.course)) {
    showStatus("Please complete or remove every added team member row.", "error");
    return;
  }
  const limits = teamLimits(payload.event);
  if (members.length < limits.min || members.length > limits.max) {
    showStatus(limits.label + " Please add the correct number of team members before submitting.", "error");
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = "Submitting securely…";
  try {
    await addDoc(collection(db, "registrations"), payload);
    form.reset();
    membersList.innerHTML = "";
    updateMemberControls();
    showStatus("Registration received successfully. Your reference ID is " + payload.referenceId + ". Please save this ID for your records.", "success");
  } catch (error) {
    console.error(error);
    showStatus("We could not submit your registration. Please check your internet connection or contact the event team. No participant list is publicly displayed.", "error");
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'Submit registration <b>↗</b>';
  }
});
