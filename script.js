/* === CONFIGURE AQUI: cole o ID do seu formulário do Formspree === */
const FORMSPREE_ID = "SEU_FORM_ID";
/* =============================================================== */

document.getElementById("year").textContent = new Date().getFullYear();

// Modais (privacidade / termos)
function openModal(id){ const m = document.getElementById("modal-"+id); if(!m) return; m.classList.add("open"); document.body.style.overflow="hidden"; }
function closeModal(id){ const m = document.getElementById("modal-"+id); if(!m) return; m.classList.remove("open"); document.body.style.overflow=""; }
document.querySelectorAll(".modal-backdrop").forEach(m => m.addEventListener("click", e => { if(e.target===m) closeModal(m.id.replace("modal-","")); }));
document.addEventListener("keydown", e => { if(e.key==="Escape") document.querySelectorAll(".modal-backdrop.open").forEach(m => closeModal(m.id.replace("modal-",""))); });

const form = document.getElementById("leadForm");
const submitBtn = document.getElementById("submitBtn");
const btnLabel = submitBtn.querySelector(".btn-label");

// Máscara de celular (00) 00000-0000
const cel = document.getElementById("celular");
cel.addEventListener("input", function () {
  let v = cel.value.replace(/\D/g, "").slice(0, 11);
  if (v.length > 6) cel.value = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
  else if (v.length > 2) cel.value = `(${v.slice(0,2)}) ${v.slice(2)}`;
  else if (v.length > 0) cel.value = `(${v}`;
  else cel.value = "";
});

// Limpa @ e espaços do Instagram
const ig = document.getElementById("instagram");
ig.addEventListener("input", function () { ig.value = ig.value.replace(/[@\s]/g, ""); });

function clearError(field){ field.classList.remove("invalid"); }
form.addEventListener("input", e => { const f = e.target.closest(".field"); if (f) clearError(f); });
form.addEventListener("change", e => { const f = e.target.closest(".field"); if (f) clearError(f); });

function validate(){
  let ok = true, firstInvalid = null;
  document.querySelectorAll(".field[data-required]").forEach(function (field){
    let valid = true;
    const select = field.querySelector("select");
    if (select){
      valid = select.value.trim().length > 0;
    } else {
      const input = field.querySelector("input");
      const val = input.value.trim();
      valid = val.length > 0;
      if (valid && input.id === "celular") valid = val.replace(/\D/g, "").length >= 10;
    }
    if (!valid){ field.classList.add("invalid"); ok = false; if (!firstInvalid) firstInvalid = field; }
  });
  if (firstInvalid) firstInvalid.scrollIntoView({ behavior:"smooth", block:"center" });
  return ok;
}

form.addEventListener("submit", async function (e){
  e.preventDefault();
  if (!validate()) return;

  submitBtn.disabled = true;
  btnLabel.textContent = "Enviando...";

  const data = {
    Nome: document.getElementById("nome").value.trim(),
    Celular: document.getElementById("celular").value.trim(),
    Instagram: "@" + ig.value.trim(),
    Dificuldade: document.getElementById("dificuldade").value,
    Faturamento: document.getElementById("faturamento").value
  };

  try{
    if (FORMSPREE_ID === "SEU_FORM_ID"){
      console.warn("Formspree não configurado. Dados capturados:", data);
      await new Promise(r => setTimeout(r, 600));
    } else {
      const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method:"POST",
        headers:{ "Accept":"application/json", "Content-Type":"application/json" },
        body:JSON.stringify(data)
      });
      if (!res.ok) throw new Error("Falha no envio");
    }
    window.location.href = "obrigado.html";
  }catch(err){
    submitBtn.disabled = false;
    btnLabel.textContent = "Quero meu diagnóstico gratuito";
    alert("Não foi possível enviar agora. Tente novamente em instantes.");
  }
});

// Liga as camadas de fundo após o carregamento (grão e blobs com fade-in)
window.addEventListener("load", function (){
  setTimeout(function (){
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const g = document.getElementById('grain');
    const b = document.getElementById('blobWrap');
    if (g) g.style.display = '';
    if (b){
      b.style.cssText += 'opacity:0;transition:opacity 1.4s ease';
      b.style.display = '';
      requestAnimationFrame(() => requestAnimationFrame(() => { b.style.opacity = '1'; }));
    }
  }, 300);
});
