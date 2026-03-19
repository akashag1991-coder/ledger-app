let customers = JSON.parse(localStorage.getItem("customers")) || [];

// SAVE
function save() {
  localStorage.setItem("customers", JSON.stringify(customers));
}

// TAB
function showTab(id) {
  document.querySelectorAll(".tab").forEach(t => t.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
  loadCustomers();
}

// ADD CUSTOMER
function addCustomer() {
  let name = custName.value.trim();
  let phone = custPhone.value.trim();

  if (!name || !phone) return alert("Name & Phone required");

  if (customers.some(c => c.name.toLowerCase() === name.toLowerCase())) {
    return alert("Customer already exists");
  }

  customers.push({ name, phone, ledger: [] });

  save();
  alert("Customer Added");
  loadCustomers();
}

// LOAD
function loadCustomers() {
  ["entryCustomer", "ledgerCustomer"].forEach(id => {
    let sel = document.getElementById(id);
    if (!sel) return;

    sel.innerHTML = "";

    customers.forEach((c, i) => {
      sel.innerHTML += `<option value="${i}">${c.name}</option>`;
    });
  });

  showPending();
}

// ADD ORDER
function addOrder() {
  let i = entryCustomer.value;
  let date = orderDate.value;
  let desc = itemDesc.value.trim();
  let qty = document.getElementById("qty").value;
  let amt = parseFloat(amount.value);

  if (!date || !desc || !amt || amt <= 0) {
    return alert("Fill proper details");
  }

  customers[i].ledger.push({
    date,
    desc: `${desc} | Qty: ${qty}`,
    debit: amt,
    credit: 0
  });

  save();
  loadCustomers();
  showLedger();
}

// ADD PAYMENT
function addPayment() {
  let i = entryCustomer.value;
  let date = payDate.value;
  let amt = parseFloat(payAmount.value);
  let note = document.getElementById("note").value.trim();

  if (!date || !amt || amt <= 0) {
    return alert("Fill proper details");
  }

  customers[i].ledger.push({
    date,
    desc: note || "Payment",
    debit: 0,
    credit: amt
  });

  save();
  loadCustomers();
  showLedger();
}

// LEDGER
function showLedger() {
  let i = ledgerCustomer.value;
  if (i === "" || customers.length === 0) return;

  let data = customers[i].ledger;

  data.sort((a, b) => new Date(a.date) - new Date(b.date));

  let html = "";
  let bal = 0;

  data.forEach((t, idx) => {
    bal += t.debit - t.credit;

    html += `
      <tr>
        <td>${t.date}</td>
        <td>${t.desc}</td>
        <td>${t.debit}</td>
        <td>${t.credit}</td>
        <td>${bal}</td>
        <td>
          <button onclick="editEntry(${i},${idx})">Edit</button>
          <button onclick="deleteEntry(${i},${idx})">Del</button>
        </td>
      </tr>
    `;
  });

  ledgerTable.innerHTML = html;
  finalBalance.innerText = "Balance: ₹" + bal;
}

// DELETE
function deleteEntry(ci, ti) {
  if (!confirm("Delete?")) return;
  customers[ci].ledger.splice(ti, 1);
  save();
  showLedger();
  showPending();
}

// EDIT
function editEntry(ci, ti) {
  let t = customers[ci].ledger[ti];
  let newAmt = prompt("Enter new amount", t.debit || t.credit);

  if (!newAmt || isNaN(newAmt)) return;

  if (t.debit > 0) t.debit = parseFloat(newAmt);
  else t.credit = parseFloat(newAmt);

  save();
  showLedger();
  showPending();
}

// PENDING
function showPending() {
  let html = "";

  customers.forEach(c => {
    let d = 0, cr = 0;

    c.ledger.forEach(t => {
      d += t.debit;
      cr += t.credit;
    });

    let bal = d - cr;

    html += `
      <tr class="${bal > 0 ? 'highlight' : ''}">
        <td>${c.name}</td>
        <td>${d}</td>
        <td>${cr}</td>
        <td>${bal}</td>
      </tr>
    `;
  });

  pendingTable.innerHTML = html;
}

// SEARCH
function filterCustomer() {
  let val = search.value.toLowerCase();
  let opt = ledgerCustomer.options;

  for (let i = 0; i < opt.length; i++) {
    opt[i].style.display =
      opt[i].text.toLowerCase().includes(val) ? "" : "none";
  }
}

// BACKUP
function exportData() {
  let blob = new Blob([JSON.stringify(customers)], { type: "application/json" });
  let a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "backup.json";
  a.click();
}

// RESTORE
function importData(e) {
  let file = e.target.files[0];
  let reader = new FileReader();

  reader.onload = function () {
    customers = JSON.parse(reader.result);
    save();
    loadCustomers();
    alert("Data Restored");
  };

  reader.readAsText(file);
}

// PRINT
function printLedger() {
  let name = ledgerCustomer.selectedOptions[0].text;
  let table = ledgerTable.innerHTML;
  let balance = finalBalance.innerText;
  let business = businessName.innerText;

  let win = window.open("", "", "width=900,height=700");

  win.document.write(`
    <html>
    <head>
      <style>
        body { font-family: Arial; padding: 20px; }
        table { width:100%; border-collapse: collapse; }
        th, td { border:1px solid black; padding:8px; text-align:center; }
      </style>
    </head>
    <body>
      <h2>${business}</h2>
      <h3>${name}</h3>
      <table>${table}</table>
      <h3>${balance}</h3>
    </body>
    </html>
  `);

  win.document.close();
  win.print();
}

// PDF
function downloadPDF() {
  let content = ledgerTable.innerText + "\n" + finalBalance.innerText;
  let blob = new Blob([content], { type: "application/pdf" });

  let a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "ledger.pdf";
  a.click();
}

// WHATSAPP
function sendWhatsApp() {
  let i = ledgerCustomer.value;
  let c = customers[i];

  if (!c.phone) return alert("Phone missing");

  let msg = `Namaste ${c.name}, aapka balance check karein.`;
  window.open(`https://wa.me/91${c.phone}?text=${encodeURIComponent(msg)}`);
}

// PWA REGISTER
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js");
}

// INIT
loadCustomers();