/* Dealzy API configuration.
   Set your deployed Render backend URL here. Example:
   const API_BASE_URL = "https://dealzy-api.onrender.com/api";
*/
const API_BASE_URL = "https://YOUR-RENDER-SERVICE.onrender.com/api";

const DealzyAPI = (() => {
  const demoProducts = [
    {id:"p1",name:"Air Runner Sneakers",category:"Fashion",price:2499,oldPrice:3999,badge:"BESTSELLER",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=85"},
    {id:"p2",name:"Studio Wireless Headphones",category:"Electronics",price:1899,oldPrice:2999,badge:"-35%",image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=85"},
    {id:"p3",name:"Everyday Carry Backpack",category:"Lifestyle",price:1299,oldPrice:1799,badge:"TRENDING",image:"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=85"},
    {id:"p4",name:"Minimal Watch",category:"Accessories",price:2199,oldPrice:3499,badge:"LIMITED",image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=85"},
    {id:"p5",name:"Classic Sunglasses",category:"Accessories",price:799,oldPrice:1199,badge:"HOT DEAL",image:"https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&q=85"},
    {id:"p6",name:"Desk Lamp",category:"Lifestyle",price:999,oldPrice:1499,badge:"",image:"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=85"},
    {id:"p7",name:"Smart Fitness Band",category:"Electronics",price:1599,oldPrice:2499,badge:"NEW",image:"https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=800&q=85"},
    {id:"p8",name:"Everyday Tote",category:"Fashion",price:699,oldPrice:999,badge:"",image:"https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=85"},
    {id:"p9",name:"Compact Camera",category:"Electronics",price:8999,oldPrice:10999,badge:"",image:"https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=85"},
    {id:"p10",name:"Ceramic Coffee Set",category:"Lifestyle",price:599,oldPrice:899,badge:"",image:"https://images.unsplash.com/photo-1514228742587-6b1558f орун?auto=format"},
    {id:"p11",name:"Sport Water Bottle",category:"Lifestyle",price:399,oldPrice:599,badge:"",image:"https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&q=85"},
    {id:"p12",name:"Everyday Hoodie",category:"Fashion",price:1199,oldPrice:1799,badge:"",image:"https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=85"},
    {id:"p13",name:"Leather Card Holder",category:"Accessories",price:499,oldPrice:799,badge:"",image:"https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&q=85"},
    {id:"p14",name:"Portable Speaker",category:"Electronics",price:1399,oldPrice:1999,badge:"NEW",image:"https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=85"},
    {id:"p15",name:"Running Backpack",category:"Fashion",price:1099,oldPrice:1599,badge:"",image:"https://images.unsplash.com/photo-1622560480654-d96214fdc887?w=800&q=85"},
    {id:"p16",name:"Glass Water Tumbler",category:"Lifestyle",price:349,oldPrice:499,badge:"",image:"https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&q=85"}
  ];
  const slides = [
    {tag:"WEEKEND SPECIAL",title:"Good finds.<br><em>Better prices.</em>",description:"Upgrade your everyday with handpicked essentials and deals worth opening your wallet for.",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1000&q=85"},
    {tag:"TECH THAT MOVES",title:"Make room for<br><em>better sound.</em>",description:"Fresh tech picks, everyday essentials and prices that make sense.",image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1000&q=85"},
    {tag:"EVERYDAY ICONS",title:"Little things.<br><em>Big energy.</em>",description:"Find the details that make your everyday routine feel brand new.",image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1000&q=85"},
    {tag:"NEW SEASON DROP",title:"Your next<br><em>favourite find.</em>",description:"Discover fresh arrivals selected for your style and your budget.",image:"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=1000&q=85"}
  ];
  async function request(path, options={}) {
    if (!API_BASE_URL || API_BASE_URL.includes("YOUR-RENDER-SERVICE")) throw new Error("API URL not configured");
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options, headers:{"Content-Type":"application/json",...(options.headers||{})}
    });
    if (!response.ok) throw new Error(`API request failed (${response.status})`);
    return response.status===204 ? null : response.json();
  }
  async function getProducts() {
    try { const data=await request("/products"); return Array.isArray(data)?data:(data.products||[]); }
    catch(e) { console.info("Using demo products:",e.message); return getLocalProducts(); }
  }
  function getLocalProducts(){ try{return JSON.parse(localStorage.getItem("dealzy_products"))||demoProducts;}catch{return demoProducts;} }
  async function saveProduct(product) {
    try {
      if(product.id && !String(product.id).startsWith("local-")) return await request(`/products/${encodeURIComponent(product.id)}`,{method:"PUT",body:JSON.stringify(product)});
      return await request("/products",{method:"POST",body:JSON.stringify(product)});
    } catch(e) {
      const list=getLocalProducts(); const id=product.id||`local-${Date.now()}`;
      const next=product.id?list.map(p=>p.id===id?{...product,id}:p):[...list,{...product,id}];
      localStorage.setItem("dealzy_products",JSON.stringify(next)); return {...product,id};
    }
  }
  async function deleteProduct(id) {
    try { await request(`/products/${encodeURIComponent(id)}`,{method:"DELETE"}); }
    catch(e) { localStorage.setItem("dealzy_products",JSON.stringify(getLocalProducts().filter(p=>String(p.id)!==String(id)))); }
  }
  async function login(username,password) {
    try { return await request("/auth/login",{method:"POST",body:JSON.stringify({username,password})}); }
    catch(e) {
      if(username==="Admin" && password==="Admin12-") return {token:"demo-admin-session",user:{username:"Admin"},demo:true};
      throw new Error("Login failed. Check your API or demo credentials.");
    }
  }
  return {getProducts,saveProduct,deleteProduct,login,getSlides:()=>slides,getLocalProducts};
})();
