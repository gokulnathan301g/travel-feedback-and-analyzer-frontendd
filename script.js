const API_URL="https://travel-feedback-and-analyzer-backend.onrender.com";

document.addEventListener("DOMContentLoaded",()=>{
  const t=document.getElementById("themeToggle");
  if(t){
    t.onclick=()=>{
      document.body.classList.toggle("dark");
    };
  }
});

// Feedback submit
const feedbackForm=document.getElementById("feedbackForm");
if(feedbackForm){
  feedbackForm.addEventListener("submit",async e=>{
    e.preventDefault();
    const data=Object.fromEntries(new FormData(feedbackForm).entries());
    data.rating=parseInt(data.rating);
    const r=await fetch(API_URL+"/feedback",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
    document.getElementById("msg").textContent=r.ok?"Submitted ✔":"Error ✖";
    if(r.ok) feedbackForm.reset();
  });
}

// LOGIN
const loginForm=document.getElementById("loginForm");
if(loginForm){
  loginForm.onsubmit=async e=>{
    e.preventDefault();
    const d=Object.fromEntries(new FormData(loginForm).entries());
    const r=await fetch(API_URL+"/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(d)});
    const res=await r.json();
    document.getElementById("loginMsg").textContent=res.success?"Success ✔":"Invalid ✖";
    if(res.success) setTimeout(()=>location.href="feedback.html",700);
  };
}

// Dashboard
let chart=null;
async function loadDash(){
  const s=await (await fetch(API_URL+"/analytics")).json();
  const list=await (await fetch(API_URL+"/feedback")).json();

  document.getElementById("total").textContent=s.totalFeedbacks;
  document.getElementById("avg").textContent=s.averageRating.toFixed(1);
  document.getElementById("popular").textContent=s.mostPopularDestination;

  const tb=document.querySelector("#feedbackTable tbody");
  tb.innerHTML="";
  list.forEach(f=>{
    tb.innerHTML+=`<tr><td>${f.name}</td><td>${f.from}</td><td>${f.to}</td><td>${f.dateOfTravel}</td><td>${f.feedback}</td><td>${f.rating}</td></tr>`;
  });

  const ctx=document.getElementById("ratingChart");
  if(chart){
    chart.data.datasets[0].data=s.ratingDistribution;
    chart.update();
  } else {
    chart=new Chart(ctx,{type:"bar",data:{
      labels:["1","2","3","4","5"],
      datasets:[{data:s.ratingDistribution,backgroundColor:["#ff6b6b","#ffa726","#ffeb3b","#66bb6a","#42a5f5"]}]
    },options:{responsive:true}});
  }
}

// ----- EXPORT FUNCTIONS -----

// PDF Export
document.getElementById("downloadPDF")?.addEventListener("click",()=>{
  const { jsPDF } = window.jspdf;
  const pdf=new jsPDF();
  pdf.text("Travel Feedback Report",10,10);
  let y=20;
  const rows=document.querySelectorAll("#feedbackTable tbody tr");
  rows.forEach(r=>{
    pdf.text(r.innerText,10,y);
    y+=10;
  });
  pdf.save("report.pdf");
});

// Excel Export
document.getElementById("downloadExcel")?.addEventListener("click",()=>{
  const table=document.getElementById("feedbackTable");
  const wb=XLSX.utils.table_to_book(table);
  XLSX.writeFile(wb,"feedback.xlsx");
});

// JPG Export (chart)
document.getElementById("downloadGraph")?.addEventListener("click",()=>{
  const canvas=document.getElementById("ratingChart");
  const image=canvas.toDataURL("image/jpeg");
  const a=document.createElement("a");
  a.href=image;
  a.download="chart.jpg";
  a.click();
});

if(location.pathname.endsWith("feedback.html")){
  loadDash();
  setInterval(loadDash,5000);
}
