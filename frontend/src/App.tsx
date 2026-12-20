import { useMemo, useState, type SyntheticEvent } from 'react'
import { Link, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { Heart, Search, ShoppingBag, Menu, X, Star, Minus, Plus, Trash2, ArrowRight, Package, User, ShieldCheck } from 'lucide-react'
import ChatAssistant from './assistant/ChatAssistant'

export type Product = { id:number; name:string; category:string; price:number; originalPrice:number; image:string; rating:number; reviews:number; stock:number; description:string; sizes?:string[] }

const fallbackImage='/images/ethnic-wear.png'
const handleImageError=(event:SyntheticEvent<HTMLImageElement>)=>{event.currentTarget.onerror=null;event.currentTarget.src=fallbackImage}
const unsplash=(id:string)=>`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1000&q=88`

const categoryImages:Record<string,string[]>={
  'Ethnic Wear':['/images/ethnic-wear.png',unsplash('1583391733956-6c782b27ea47'),unsplash('1597983073493-88cd35cfb6e4')],
  'Sarees':['/images/sarees.png',unsplash('1617627143750-dce65dce0cd6'),unsplash('1585488436790-3a1d58ec2ed1')],
  'Jewellery':['/images/jewellery.png',unsplash('1599643478518-a784e5dc4c8f'),unsplash('1573405487-9a5b8b0f4ef1')],
  'Handbags':['/images/handbags.png','/images/kashmiri-bag.png',unsplash('1594223274512-cdd2b5d4e2bb')],
  'Home Decor':['/images/home-decor.png',unsplash('1618220179428-22790b461013'),unsplash('1618221195710-dd6c62a0e2e9')],
  'Accessories':['/images/accessories.png',unsplash('1596462502278-27bfdc403348'),unsplash('1624221388111-a365bfcc25d2')],
  'Festive Collection':['/images/ethnic-wear.png',unsplash('1596458541835-43a8b1ab7e0d'),unsplash('1603484477859-9e1ab5f1')],
  'Gifts':['/images/home-decor.png',unsplash('1549465220-1d8f5c0aee5a'),unsplash('1547887537-7c01de94d0a4')]
}
const fetaImages=['/images/dulha-feta.png','/images/marathi-feta.png','/images/rajasthani-pagdi.png','/images/kashmiri-bag.png']
const image=(category:string,index=0)=>categoryImages[category]?.[index%categoryImages[category].length]||fetaImages[index%fetaImages.length]

const categories = ['Ethnic Wear','Sarees','Jewellery','Handbags','Home Decor','Accessories','Festive Collection','Gifts']
const products: Product[] = [
  {id:1,name:'Dulha Feta',category:'Ethnic Wear',price:599,originalPrice:899,image:'/images/dulha-feta.png',rating:4.7,reviews:284,stock:18,description:'Traditional groom turban crafted for weddings and festive celebrations.',sizes:['S','M','L','XL']},
  {id:2,name:'Marathi Feta',category:'Ethnic Wear',price:1299,originalPrice:1899,image:'/images/marathi-feta.png',rating:4.8,reviews:196,stock:12,description:'Classic Marathi feta with a proud, traditional silhouette.'},
  {id:3,name:'Rajasthani Pagdi',category:'Accessories',price:199,originalPrice:349,image:'/images/rajasthani-pagdi.png',rating:4.6,reviews:412,stock:36,description:'Royal Rajasthani pagdi inspired by colourful regional craftsmanship.'},
  {id:4,name:'Kashmiri Embroidered Bag',category:'Handbags',price:499,originalPrice:799,image:'/images/kashmiri-bag.png',rating:4.5,reviews:138,stock:15,description:'Traditional embroidered Indian handbag with a roomy interior.'},
  {id:5,name:'Brass Lotus Diya Set',category:'Home Decor',price:349,originalPrice:499,image:image('Home Decor',0),rating:4.9,reviews:225,stock:24,description:'A radiant brass-finish diya set for festive corners and warm celebrations.'},
  {id:6,name:'Gota Hair Accessories',category:'Accessories',price:249,originalPrice:399,image:image('Accessories',2),rating:4.4,reviews:97,stock:30,description:'Handcrafted festive hair accessories in vibrant traditional colours.'},
  {id:7,name:'Diwali Gift Hamper',category:'Gifts',price:899,originalPrice:1299,image:image('Gifts',0),rating:4.8,reviews:174,stock:20,description:'A curated festive hamper with décor and keepsake gift pieces.'},
  {id:8,name:'Festive Toran Garland',category:'Festive Collection',price:299,originalPrice:449,image:image('Festive Collection',0),rating:4.7,reviews:109,stock:22,description:'Colourful door garland to add warmth and celebration to every entrance.'},
  {id:9,name:'Ivory Anarkali Dress',category:'Ethnic Wear',price:1099,originalPrice:1599,image:image('Ethnic Wear',0),rating:4.6,reviews:321,stock:14,description:'Flowing festive dress with refined floral detailing.',sizes:['S','M','L','XL']},
  {id:10,name:'Banarasi Silk Saree',category:'Sarees',price:1499,originalPrice:2199,image:image('Sarees',0),rating:4.9,reviews:88,stock:8,description:'Rich traditional Banarasi weave with an elegant celebratory finish.'},
  {id:11,name:'Kundan Necklace Set',category:'Jewellery',price:799,originalPrice:1199,image:image('Jewellery',0),rating:4.7,reviews:267,stock:11,description:'Traditional kundan-inspired necklace and earrings set.'},
  {id:12,name:'Sequin Potli Bag',category:'Handbags',price:449,originalPrice:699,image:image('Handbags',1),rating:4.5,reviews:153,stock:19,description:'Glittering potli bag with a traditional drawstring closure.'},
  {id:13,name:'Handpainted Vases',category:'Home Decor',price:699,originalPrice:999,image:image('Home Decor',1),rating:4.6,reviews:81,stock:16,description:'Hand-finished decorative vases for modern Indian homes.'},
  {id:14,name:'Kaleera Hair Set',category:'Accessories',price:349,originalPrice:499,image:image('Accessories',0),rating:4.8,reviews:64,stock:27,description:'Elegant festive hair adornments inspired by traditional kaleeras.'},
  {id:15,name:'Rangoli Art Kit',category:'Festive Collection',price:399,originalPrice:599,image:image('Festive Collection',1),rating:4.5,reviews:119,stock:25,description:'Complete colourful rangoli kit for joyful home celebrations.'},
  {id:16,name:'Celebration Gift Box',category:'Gifts',price:649,originalPrice:899,image:image('Gifts',1),rating:4.7,reviews:205,stock:21,description:'A thoughtfully packed box for weddings and festive gifting.'},
  {id:17,name:'Cotton Block Print Suit',category:'Ethnic Wear',price:799,originalPrice:1199,image:image('Ethnic Wear',1),rating:4.6,reviews:142,stock:17,description:'Comfortable cotton suit with artisan-inspired block prints.',sizes:['S','M','L','XL']},
  {id:18,name:'Chanderi Pink Saree',category:'Sarees',price:999,originalPrice:1499,image:image('Sarees',1),rating:4.7,reviews:179,stock:13,description:'Soft pink chanderi saree with a graceful shimmer.'},
  {id:19,name:'Temple Jewellery Bangles',category:'Jewellery',price:549,originalPrice:799,image:image('Jewellery',2),rating:4.5,reviews:99,stock:23,description:'Traditional-style bangles for festive and wedding looks.'},
  {id:20,name:'Beaded Sling Purse',category:'Handbags',price:699,originalPrice:949,image:image('Handbags',2),rating:4.6,reviews:76,stock:10,description:'Detailed beaded ethnic sling purse with a secure zip closure.'},
  {id:21,name:'Marble Tea Light Holder',category:'Home Decor',price:249,originalPrice:399,image:image('Home Decor',2),rating:4.8,reviews:188,stock:34,description:'Marble-finish tealight holder for traditional festive ambience.'},
  {id:22,name:'Golden Waist Belt',category:'Accessories',price:299,originalPrice:449,image:image('Accessories',1),rating:4.4,reviews:71,stock:29,description:'A versatile gold-toned belt for ethnic ensembles.'},
  {id:23,name:'Handmade Puja Thali',category:'Festive Collection',price:549,originalPrice:749,image:image('Festive Collection',2),rating:4.9,reviews:232,stock:18,description:'Decorative brass puja thali for traditional ceremonies.'},
  {id:24,name:'Luxury Dry Fruit Box',category:'Gifts',price:749,originalPrice:999,image:image('Gifts',2),rating:4.7,reviews:156,stock:26,description:'Premium festive dry fruit gift box in an ornate reusable case.'}
]

type CartItem = Product & { quantity:number }

function format(n:number){ return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n) }

export default function App(){
  const [cart,setCart] = useState<CartItem[]>(()=>JSON.parse(localStorage.getItem('sf-cart')||'[]'))
  const [wishlist,setWishlist] = useState<number[]>(()=>JSON.parse(localStorage.getItem('sf-wishlist')||'[]'))
  const [menu,setMenu] = useState(false)
  const [search,setSearch] = useState('')
  const navigate=useNavigate()
  const syncCart=(next:CartItem[])=>{setCart(next);localStorage.setItem('sf-cart',JSON.stringify(next))}
  const syncWishlist=(next:number[])=>{setWishlist(next);localStorage.setItem('sf-wishlist',JSON.stringify(next))}
  const addCart=(p:Product)=>{const existing=cart.find(i=>i.id===p.id);syncCart(existing?cart.map(i=>i.id===p.id?{...i,quantity:i.quantity+1}:i):[...cart,{...p,quantity:1}])}
  const toggleWishlist=(id:number)=>syncWishlist(wishlist.includes(id)?wishlist.filter(i=>i!==id):[...wishlist,id])
  const cartCount=cart.reduce((sum,i)=>sum+i.quantity,0)
  const submitSearch=(e:any)=>{e.preventDefault();navigate(`/products?q=${encodeURIComponent(search)}`)}

  return <div className="app">
    <div className="announcement">Free delivery above ₹999 <span>·</span> Festive collection now live <span>·</span> Easy returns</div>
    <header>
      <button className="icon-button mobile-menu" onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
      <Link className="brand" to="/"><div className="brand-mark">SF</div><div><strong>SANSKRITI</strong><small>FETE</small></div></Link>
      <nav className={menu?'open':''}>
        <NavLink to="/" onClick={()=>setMenu(false)}>Home</NavLink>
        <NavLink to="/products" onClick={()=>setMenu(false)}>Shop</NavLink>
        <NavLink to="/categories" onClick={()=>setMenu(false)}>Categories</NavLink>
        <NavLink to="/about" onClick={()=>setMenu(false)}>Our Story</NavLink>
      </nav>
      <form className="search" onSubmit={submitSearch}><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search for sarees, jewellery..."/><button>Search</button></form>
      <div className="header-actions">
        <Link to="/wishlist" title="Wishlist"><Heart/><b>{wishlist.length}</b></Link>
        <Link to="/cart" title="Cart"><ShoppingBag/><b>{cartCount}</b></Link>
        <Link to="/admin" title="Admin"><User/></Link>
      </div>
    </header>
    <Routes>
      <Route path="/" element={<Home addCart={addCart} wishlist={wishlist} toggleWishlist={toggleWishlist}/>}/>
      <Route path="/products" element={<Products addCart={addCart} wishlist={wishlist} toggleWishlist={toggleWishlist}/>}/>
      <Route path="/categories" element={<Categories/>}/>
      <Route path="/product/:id" element={<ProductDetails addCart={addCart} wishlist={wishlist} toggleWishlist={toggleWishlist}/>}/>
      <Route path="/wishlist" element={<Wishlist wishlist={wishlist} toggleWishlist={toggleWishlist} addCart={addCart}/>}/>
      <Route path="/cart" element={<Cart cart={cart} syncCart={syncCart}/>}/>
      <Route path="/checkout" element={<Checkout cart={cart}/>}/>
      <Route path="/confirmation/:orderId" element={<Confirmation/>}/>
      <Route path="/my-orders" element={<MyOrders/>}/>
      <Route path="/about" element={<InfoPage type="about"/>}/>
      <Route path="/contact" element={<InfoPage type="contact"/>}/>
      <Route path="/admin" element={<Admin/>}/>
    </Routes>
    <Footer/>
    <ChatAssistant products={products} addCart={addCart}/>
  </div>
}

function SectionTitle({eyebrow,title,action}:{eyebrow:string,title:string,action?:string}){return <div className="section-title"><div><span>{eyebrow}</span><h2>{title}</h2></div>{action&&<Link to="/products">{action}<ArrowRight size={18}/></Link>}</div>}

function ProductCard({p,addCart,wishlist,toggleWishlist}:{p:Product,addCart:(p:Product)=>void,wishlist:number[],toggleWishlist:(id:number)=>void}){
  const off=Math.round((1-p.price/p.originalPrice)*100)
  return <article className="product-card">
    <Link className="product-image feta-card" to={`/product/${p.id}`}><img src={p.image} alt={p.name} onError={handleImageError}/><span className="feta-overlay">{p.name}</span><span className="discount">{off}% OFF</span></Link>
    <button className={`heart ${wishlist.includes(p.id)?'active':''}`} onClick={()=>toggleWishlist(p.id)}><Heart size={18} fill={wishlist.includes(p.id)?'currentColor':'none'}/></button>
    <div className="product-info"><div className="rating"><Star size={14} fill="currentColor"/> {p.rating} <span>({p.reviews})</span></div><Link to={`/product/${p.id}`}><h3>{p.name}</h3></Link><div className="price"><strong>{format(p.price)}</strong><del>{format(p.originalPrice)}</del></div><button className="add-btn" onClick={()=>addCart(p)}>Add to Bag</button></div>
  </article>
}

function Home({addCart,wishlist,toggleWishlist}:any){
  const featured=products.slice(0,8)
  return <main>
    <section className="hero">
      <div className="hero-copy"><span className="eyebrow">THE FESTIVE EDIT • 2026</span><h1>Celebrate in <em>Colour</em></h1><p>Timeless Indian craft, joyful details, and pieces made for your most beautiful moments.</p><Link className="primary" to="/products">Explore the Collection <ArrowRight size={19}/></Link></div>
      <div className="hero-art"><div className="hero-frame"><img src="/images/ethnic-wear.png" alt="Vibrant Indian ethnic wear and festive collection" onError={handleImageError}/></div><div className="hero-badge"><strong>UP TO</strong><b>40%</b><span>OFF</span></div></div>
    </section>
    <section className="category-strip"><SectionTitle eyebrow="Curated for you" title="Shop by Category" action="View all"/><div className="category-grid">{categories.slice(0,6).map((c,i)=><Link to={`/products?category=${encodeURIComponent(c)}`} className="category" key={c}><img src={products.find(p=>p.category===c)?.image||products[i].image} alt={c} onError={handleImageError}/><span>{c}</span></Link>)}</div></section>
    <section className="products-section"><SectionTitle eyebrow="Handpicked favourites" title="Trending Now" action="View all products"/><div className="product-grid">{featured.map((p:any)=><ProductCard key={p.id} p={p} addCart={addCart} wishlist={wishlist} toggleWishlist={toggleWishlist}/>)}</div></section>
    <section className="promo"><div><span>THE WEDDING COLLECTION</span><h2>A celebration of you</h2><p>Statement ensembles and heirloom-inspired accessories.</p><Link to="/products?category=Sarees">Discover now <ArrowRight size={18}/></Link></div></section>
  </main>
}

function Products({addCart,wishlist,toggleWishlist}:any){
  const params=new URLSearchParams(location.search)
  const initial=params.get('category')||'All'
  const [category,setCategory] = useState(initial)
  const [sort,setSort] = useState('featured')
  const [max,setMax] = useState(2200)
  const query=params.get('q')?.toLowerCase()||''
  let list=useMemo(()=>products.filter(p=>(category==='All'||p.category===category)&&p.price<=max&&( !query||p.name.toLowerCase().includes(query)||p.category.toLowerCase().includes(query))),[category,max,query])
  if(sort==='low') list=[...list].sort((a,b)=>a.price-b.price)
  if(sort==='high') list=[...list].sort((a,b)=>b.price-a.price)
  if(sort==='rating') list=[...list].sort((a,b)=>b.rating-a.rating)
  const heading=query ? `Results for “${params.get('q')}”` : (category==='All'?'All Collections':category)
  return <main className="catalog"><div className="catalog-heading"><span>DISCOVER</span><h1>{heading}</h1><p>{list.length} beautiful finds</p></div><div className="catalog-layout"><aside><h3>Category</h3><button className={category==='All'?'selected':''} onClick={()=>setCategory('All')}>All Products <b>{products.length}</b></button>{categories.map(c=><button key={c} className={category===c?'selected':''} onClick={()=>setCategory(c)}>{c}<b>{products.filter(p=>p.category===c).length}</b></button>)}<h3>Price range</h3><input type="range" min="200" max="2200" value={max} onChange={e=>setMax(Number(e.target.value))}/><div className="range"><span>₹200</span><strong>₹{max}</strong></div></aside><section><div className="toolbar"><span>Showing {list.length} products</span><select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option><option value="rating">Top Rated</option></select></div><div className="product-grid">{list.map(p=><ProductCard key={p.id} p={p} addCart={addCart} wishlist={wishlist} toggleWishlist={toggleWishlist}/>)}</div></section></div></main>
}

function Categories(){return <main className="category-page"><SectionTitle eyebrow="Explore collections" title="Shop by Category"/><div className="category-page-grid">{categories.map(c=>{const p=products.find(x=>x.category===c)!;return <Link key={c} to={`/products?category=${encodeURIComponent(c)}`}><img src={p.image} alt={c} onError={handleImageError}/><div><h2>{c}</h2><span>{products.filter(x=>x.category===c).length} products <ArrowRight size={16}/></span></div></Link>})}</div></main>}

function ProductDetails({addCart,wishlist,toggleWishlist}:any){
  const {id}=useParams();const p=products.find(x=>x.id===Number(id))||products[0];const [qty,setQty]=useState(1);const navigate=useNavigate()
  const buy=()=>{for(let i=0;i<qty;i++)addCart(p);navigate('/cart')}
  return <main className="detail"><div className="detail-gallery"><img src={p.image} alt={p.name} onError={handleImageError}/></div><div className="detail-info"><span className="eyebrow">{p.category}</span><h1>{p.name}</h1><div className="detail-rating"><Star size={17} fill="currentColor"/> {p.rating} <span>{p.reviews} reviews</span></div><div className="detail-price"><strong>{format(p.price)}</strong><del>{format(p.originalPrice)}</del><b>{Math.round((1-p.price/p.originalPrice)*100)}% off</b></div><p className="description">{p.description}</p>{p.sizes&&<div className="sizes"><h3>Select Size</h3><div>{p.sizes.map(s=><button key={s}>{s}</button>)}</div></div>}<div className="stock"><span/> In stock — {p.stock} available</div><div className="buy-row"><div className="qty"><button onClick={()=>setQty(Math.max(1,qty-1))}><Minus/></button><span>{qty}</span><button onClick={()=>setQty(Math.min(p.stock,qty+1))}><Plus/></button></div><button className="primary" onClick={buy}>Buy Now</button><button className={`wishlist-detail ${wishlist.includes(p.id)?'active':''}`} onClick={()=>toggleWishlist(p.id)}><Heart fill={wishlist.includes(p.id)?'currentColor':'none'}/></button></div><button className="outline-cart" onClick={()=>{for(let i=0;i<qty;i++)addCart(p)}}>Add to Bag</button><div className="detail-trust"><span><ShieldCheck/> Secure shopping</span><span><Package/> Easy 7-day returns</span></div></div></main>
}

function Wishlist({wishlist,toggleWishlist,addCart}:any){const list=products.filter(p=>wishlist.includes(p.id));return <main className="wishlist-page"><div className="page-heading"><span>YOUR FAVOURITES</span><h1>Wishlist</h1></div>{list.length?<div className="product-grid">{list.map((p:Product)=><ProductCard key={p.id} p={p} addCart={addCart} wishlist={wishlist} toggleWishlist={toggleWishlist}/>)}</div>:<div className="empty"><Heart/><h2>Your wishlist is waiting</h2><p>Save the pieces you love.</p><Link className="primary" to="/products">Explore Products</Link></div>}</main>}

function Cart({cart,syncCart}:any){
  const navigate=useNavigate();const subtotal=cart.reduce((s:any,i:any)=>s+i.price*i.quantity,0)
  const change=(id:number,delta:number)=>syncCart(cart.map((i:CartItem)=>i.id===id?{...i,quantity:Math.max(1,i.quantity+delta)}:i).filter((i:CartItem)=>i.quantity>0))
  if(!cart.length)return <main className="empty"><ShoppingBag/><h2>Your bag is empty</h2><p>Discover something beautiful for your wardrobe.</p><Link className="primary" to="/products">Continue Shopping</Link></main>
  return <main className="cart-page"><div className="page-heading"><span>YOUR SELECTION</span><h1>Shopping Bag</h1></div><div className="cart-layout"><section className="cart-list">{cart.map((i:CartItem)=><div className="cart-item" key={i.id}><img src={i.image} alt={i.name} onError={handleImageError}/><div className="cart-item-info"><span>{i.category}</span><h3>{i.name}</h3><strong>{format(i.price)}</strong><div className="cart-qty"><button onClick={()=>change(i.id,-1)}><Minus/></button><span>{i.quantity}</span><button onClick={()=>change(i.id,1)}><Plus/></button></div></div><div className="cart-item-end"><button onClick={()=>syncCart(cart.filter((x:CartItem)=>x.id!==i.id))}><Trash2/></button><strong>{format(i.price*i.quantity)}</strong></div></div>)}</section><aside className="summary"><h2>Order Summary</h2><div><span>Subtotal</span><strong>{format(subtotal)}</strong></div><div><span>Delivery</span><strong>{subtotal>=999?'FREE':'₹99'}</strong></div><hr/><div className="total"><span>Total</span><strong>{format(subtotal+(subtotal>=999?0:99))}</strong></div><button className="primary" onClick={()=>navigate('/checkout')}>Proceed to Checkout <ArrowRight/></button><p>Taxes included · Demo checkout</p></aside></div></main>
}

function Checkout({cart}:any){
  const navigate=useNavigate();const [method,setMethod]=useState('Cash on Delivery');const [form,setForm]=useState({name:'',phone:'',email:'',address:'',city:'',state:'',pin:'',instructions:''});
  const submit=(e:any)=>{e.preventDefault();if(!cart.length)return;if(!form.name||!form.phone||!form.address||!form.city||!form.state||!form.pin)return alert('Please fill all required fields');const id=`SF-DEMO-${Date.now().toString().slice(-6)}`;const order={id,items:cart,total:cart.reduce((s:number,i:CartItem)=>s+i.price*i.quantity,0),method,form,status:'PLACED',date:new Date().toISOString()};const orders=JSON.parse(localStorage.getItem('sf-orders')||'[]');localStorage.setItem('sf-orders',JSON.stringify([order,...orders]));localStorage.removeItem('sf-cart');navigate(`/confirmation/${id}`)}
  const subtotal=cart.reduce((s:number,i:CartItem)=>s+i.price*i.quantity,0)
  if(!cart.length)return <main className="empty"><ShoppingBag/><h2>Add something to your bag first</h2><Link className="primary" to="/products">Continue Shopping</Link></main>
  return <main className="checkout"><div className="page-heading"><span>SECURE CHECKOUT</span><h1>Delivery & Payment</h1></div><form className="checkout-layout" onSubmit={submit}><section><h2>Delivery Information</h2><div className="form-grid"><label>Full name *<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Mobile number *<input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label><label>Email address<input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>House / Street *<input required value={form.address} onChange={e=>setForm({...form,address:e.target.value})}/></label><label>City *<input required value={form.city} onChange={e=>setForm({...form,city:e.target.value})}/></label><label>State *<input required value={form.state} onChange={e=>setForm({...form,state:e.target.value})}/></label><label>PIN code *<input required value={form.pin} onChange={e=>setForm({...form,pin:e.target.value})}/></label><label>Delivery instructions<textarea value={form.instructions} onChange={e=>setForm({...form,instructions:e.target.value})}/></label></div><h2>Payment Method</h2><div className="demo-warning">DEMO PAYMENT — NO MONEY WILL BE DEDUCTED.</div><div className="payment-options">{['Cash on Delivery','UPI','Credit Card','Debit Card'].map(m=><label key={m}><input type="radio" name="payment" checked={method===m} onChange={()=>setMethod(m)}/><span>{m}</span><b>DEMO</b></label>)}</div></section><aside className="summary"><h2>Order Summary</h2>{cart.map((i:CartItem)=><div className="summary-item" key={i.id}><img src={i.image} onError={handleImageError}/><span><b>{i.name}</b><small>Qty: {i.quantity}</small></span><strong>{format(i.price*i.quantity)}</strong></div>)}<hr/><div><span>Subtotal</span><strong>{format(subtotal)}</strong></div><div><span>Delivery</span><strong>{subtotal>=999?'FREE':'₹99'}</strong></div><div className="total"><span>Total</span><strong>{format(subtotal+(subtotal>=999?0:99))}</strong></div><button className="primary" type="submit">Place Demo Order</button></aside></form></main>
}

function Confirmation(){const {orderId}=useParams();const order=JSON.parse(localStorage.getItem('sf-orders')||'[]').find((o:any)=>o.id===orderId);return <main className="confirmation"><div className="success-icon">✓</div><span>DEMO ORDER SUCCESSFUL</span><h1>Your order has been placed!</h1><p>Thank you for shopping with Sanskriti Fete.</p><div className="confirmation-card"><div><span>Order ID</span><strong>{orderId}</strong></div><div><span>Order Amount</span><strong>{format(order?.total||0)}</strong></div><div><span>Payment Method</span><strong>{order?.method||'Demo'} (Demo)</strong></div><div><span>Payment Status</span><strong>{order?.method==='Cash on Delivery'?'COD_DEMO':'DEMO_SUCCESS'}</strong></div><div><span>Order Status</span><strong>PLACED</strong></div></div><Link className="primary" to="/products">Continue Shopping</Link></main>
}

function MyOrders(){const orders=JSON.parse(localStorage.getItem('sf-orders')||'[]');return <main className="orders"><div className="page-heading"><span>HISTORY</span><h1>My Demo Orders</h1></div>{orders.length?orders.map((o:any)=><div className="order-card" key={o.id}><div><span>Order ID</span><b>{o.id}</b></div><div><span>Amount</span><b>{format(o.total)}</b></div><div><span>Payment</span><b>{o.method}</b></div><div><span>Status</span><b className="status">{o.status}</b></div></div>):<div className="empty"><Package/><h2>No orders yet</h2><Link className="primary" to="/products">Start Shopping</Link></div>}</main>}

function InfoPage({type}:{type:'about'|'contact'}){return <main className="info-page">{type==='about'?<><span>OUR STORY</span><h1>Where tradition meets today</h1><p>Sanskriti Fete celebrates India’s rich visual culture through thoughtful fashion, jewellery, décor, and gifts. Our demo storefront brings festive shopping to a modern digital experience.</p><div className="info-image"/></>:<><span>CONTACT US</span><h1>We would love to hear from you</h1><div className="contact-grid"><div><h3>Customer Care</h3><p>demo@sanskritifete.in<br/>+91 98765 43210</p></div><div><h3>Visit</h3><p>Festive Avenue<br/>Mumbai, India</p></div></div></>}</main>}

function Admin(){
  const [logged,setLogged]=useState(()=>localStorage.getItem('sf-admin')==='true');const [password,setPassword]=useState('');
  if(!logged)return <main className="admin-login"><form onSubmit={e=>{e.preventDefault();if(password==='admin123'){localStorage.setItem('sf-admin','true');setLogged(true)}else alert('Demo password: admin123')}}><ShieldCheck/><h1>Admin Login</h1><p>Demo credentials: admin / admin123</p><input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)}/><button className="primary">Login to Dashboard</button></form></main>
  const orders=JSON.parse(localStorage.getItem('sf-orders')||'[]')
  return <main className="admin"><aside><div className="admin-brand">SF</div><h2>Sanskriti Fete</h2><NavLink to="/admin" end>Overview</NavLink><button onClick={()=>{localStorage.removeItem('sf-admin');setLogged(false)}}>Logout</button></aside><section><div className="admin-heading"><div><span>ADMIN DASHBOARD</span><h1>Store Overview</h1></div></div><div className="stat-grid"><div><span>Total Products</span><b>{products.length}</b></div><div><span>Demo Orders</span><b>{orders.length}</b></div><div><span>Categories</span><b>{categories.length}</b></div><div><span>Low Stock</span><b>{products.filter(p=>p.stock<10).length}</b></div><div><span>Demo Order Value</span><b>{format(orders.reduce((s:number,o:any)=>s+o.total,0))}</b></div></div><h2>Recent Demo Orders</h2><div className="admin-table"><div className="table-head"><b>Order</b><b>Payment</b><b>Amount</b><b>Status</b></div>{orders.length?orders.map((o:any)=><div className="table-row" key={o.id}><span>{o.id}</span><span>{o.method}</span><span>{format(o.total)}</span><span className="status">{o.status}</span></div>):<p>No demo orders yet.</p>}</div></section></main>
}

function Footer(){return <footer><div className="footer-brand"><div className="brand-mark">SF</div><p>Celebrating Indian craft, culture, and colour.</p></div><div><h3>Shop</h3><Link to="/products">All Products</Link><Link to="/categories">Categories</Link><Link to="/wishlist">Wishlist</Link></div><div><h3>Help</h3><Link to="/contact">Contact Us</Link><Link to="/my-orders">My Orders</Link><Link to="/about">About Us</Link></div><div className="footer-news"><h3>Join the celebration</h3><p>Stories, launches, and festive edits.</p><div><input placeholder="Email address"/><button><ArrowRight/></button></div></div><div className="copyright">© 2026 Sanskriti Fete · Demo Store</div></footer>}
