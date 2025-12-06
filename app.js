// Buttons + Export to XLSX
(function(){
  const $ = (q, c=document)=>c.querySelector(q);
  document.addEventListener("DOMContentLoaded", () => {
    const year = $("#year"); if(year) year.textContent = new Date().getFullYear();
    const tbody = $("#tbody");
    const addBtn = $("#addRow");
    const delBtn = $("#delRow");
    const toggleBtn = $("#toggleCategory");
    const exportBtn = $("#downloadXlsx");
    const ALLERGENS = window.COMMON_ALLERGENS || ["Dairy","Eggs","Fish","Shellfish","Tree Nuts","Peanuts","Wheat / Gluten","Soy","Sesame"];

    let selectedRow = null;

    function selectRow(tr){
      [...tbody.querySelectorAll("tr")].forEach(r=>r.classList.remove("selected"));
      tr.classList.add("selected");
      selectedRow = tr;
    }
    function applyCellState(td, state){
      td.dataset.state = state;
      td.textContent = state ? "X" : "";
      td.style.color = state==="black" ? "#111" : state==="red" ? "#8b1c1c" : state==="blue" ? "#1b59a8" : "";
      td.style.fontWeight = state ? "800" : "";
    }
    function cycleCell(td){
      const seq = ["", "black", "red", "blue"];
      const cur = td.dataset.state || "";
      const next = seq[(seq.indexOf(cur)+1)%seq.length];
      applyCellState(td, next);
    }
    function createRow(){
      const tr = document.createElement("tr");
      tr.addEventListener("click", ()=>selectRow(tr));
      const td0 = document.createElement("td");
      td0.className = "item";
      td0.contentEditable = true;
      td0.placeholder = "Item or Category (end with ':')";
      tr.appendChild(td0);
      for(let i=0;i<ALLERGENS.length;i++){
        const td = document.createElement("td");
        td.dataset.state = "";
        td.addEventListener("click", (e)=>{ e.stopPropagation(); cycleCell(td); });
        tr.appendChild(td);
      }
      return tr;
    }

    // seed rows
    for(let i=0;i<3;i++){ tbody.appendChild(createRow()); }

    addBtn.addEventListener("click", ()=>{ const r=createRow(); tbody.appendChild(r); selectRow(r); });
    delBtn.addEventListener("click", ()=>{ if(!selectedRow) return; selectedRow.remove(); selectedRow=null; });
    toggleBtn.addEventListener("click", ()=>{
      if(!selectedRow) return;
      const cell = selectedRow.children[0];
      const v = (cell.textContent||"").trim();
      if(!v) return;
      cell.textContent = /:\s*$/.test(v) ? v.replace(/:\s*$/, "") : (v + ":");
    });

    function exportToXlsx(){
      const header = ["Item / Category", ...ALLERGENS];
      const rows = [header];
      const trs = [...tbody.querySelectorAll("tr")];
      for(const tr of trs){
        const name = (tr.children[0].textContent||"").trim();
        if(!name){ rows.push([""]); continue; }
        const row = [name];
        for(let i=1;i<header.length;i++){
          const td = tr.children[i];
          const s = td.dataset.state || "";
          // encode states for Excel
          row.append(!s ? "" : s==="red" ? "XR" : s==="blue" ? "XB" : "XK");
        }
        rows.push(row);
      }
      const ws = XLSX.utils.aoa_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Menu");
      const wbout = XLSX.write(wb, {bookType:"xlsx", type:"array"});
      const blob = new Blob([wbout], {type:"application/octet-stream"});
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "menu-allergens.xlsx";
      document.body.appendChild(a);
      a.click();
      setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 0);
    }

    exportBtn.addEventListener("click", exportToXlsx);
  });
})();