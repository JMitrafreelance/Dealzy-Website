const $=s=>document.querySelector(s);let products=[],slideIndex=0,cart=0,slideTimer;
const money=n=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(Number(n)||0);
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200)}
function renderProducts(){
 const q=$("#searchInput").value.toLowerCase(),cat=$("#categoryFilter").value;
 const shown=products.filter(p=>(cat==="all"||p.category===cat)&&(`${p.name} ${p.category}`.toLowerCase().includes(q)));
 $("#productGrid").innerHTML=shown.length?shown.map(p=>`<article class="product-card"><div class="product-image"><img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='https://placehold.co/600x600/ecebe5/777?text=Dealzy+Product'">${p.badge?`<span class="product-badge">${p.badge}</span>`:""}<button class="quick-add" data-add="${p.id}" aria-label="Add ${p.name} to bag">+</button></div><div class="product-meta"><div><div class="product-name">${p.name}</div><div class="product-category">${p.category||"Collection"}</div></div><div class="product-price">${p.oldPrice?`<span class="old-price">${money(p.oldPrice)}</span>`:""}${money(p.price)}</div></div></article>`).join(""):`<div class="loading">No products found. Try another search.</div>`;
}
function renderCategories(){const cats=[...new Set(products.map(p=>p.category).filter(Boolean))];$("#categoryFilter").innerHTML='<option value="all">All products</option>'+cats.map(c=>`<option value="${c}">${c}</option>`).join("")}
function showSlide(i){const slides=DealzyAPI.getSlides();slideIndex=(i+slides.length)%slides.length;const s=slides[slideIndex];$("#heroTag").textContent=s.tag;$("#heroTitle").innerHTML=s.title;$("#heroDescription").textContent=s.description;const img=$("#heroImage");img.style.opacity=0;setTimeout(()=>{img.src=s.image;img.style.opacity=1},170);$("#slideCurrent").textContent=String(slideIndex+1).padStart(2,"0");$("#sliderDots").innerHTML=slides.map((_,n)=>`<button class="${n===slideIndex?"active":""}" data-slide="${n}" aria-label="Go to slide ${n+1}"></button>`).join("")}
function startSlider(){clearInterval(slideTimer);slideTimer=setInterval(()=>showSlide(slideIndex+1),5000)}
document.addEventListener("DOMContentLoaded",async()=>{
 $("#year").textContent=new Date().getFullYear();products=await DealzyAPI.getProducts();renderCategories();renderProducts();showSlide(0);startSlider();
 $("#prevSlide").onclick=()=>{showSlide(slideIndex-1);startSlider()};$("#nextSlide").onclick=()=>{showSlide(slideIndex+1);startSlider()};
 $("#sliderDots").onclick=e=>{const b=e.target.closest("[data-slide]");if(b){showSlide(+b.dataset.slide);startSlider()}};
 $("#productGrid").onclick=e=>{if(e.target.matches("[data-add]")){cart++;$("#cartCount").textContent=cart;toast("Added to your bag")}};
 $("#searchInput").oninput=renderProducts;$("#categoryFilter").onchange=renderProducts;
 $("#cartButton").onclick=()=>toast(cart?`${cart} item(s) in your bag`:"Your bag is empty");
 $("#menuToggle").onclick=()=>$(".main-nav").classList.toggle("open");
 $("#searchToggle").onclick=()=>{$("#searchInput").focus();$("#products").scrollIntoView({behavior:"smooth"})};
});