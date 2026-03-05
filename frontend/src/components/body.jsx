
import { useEffect, useState, useContext } from "react";
import axios from "axios";
import { CartContext } from "../context/CartContext.jsx";
import { AuthContext } from "../context/AuthContext.jsx";
import { Link } from "react-router-dom";
import { useToast } from "../context/ToastContext.jsx";
export default function Body() {

  const getImageUrl = (url) =>
    url?.startsWith("http")
      ? url
      : `${import.meta.env.VITE_API_URL}${url}`;




  const { addToast } = useToast();

  const [products, setProducts] = useState([]);
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const [banners, setBanners] = useState([]);


  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    axios
      .get(`${API_URL}/api/products`)
      .then((res) => setProducts(res.data.products))
      .catch((err) => console.error(err));
  }, [API_URL]);
  useEffect(() => {
    axios
      .get(`${API_URL}/api/slides`)

      .then((res) => {
        const bannerSlides = res.data.filter(item => item.type === "banner");
        setBanners(bannerSlides);
      })
      .catch((err) => console.error("Banner fetch error:", err));
  }, [API_URL]);


  const [promoTexts, setPromoTexts] = useState([]);

  useEffect(() => {
    axios
      .get(`${API_URL}/api/promo-slider`)
      .then((res) => setPromoTexts(res.data))
      .catch((err) => console.error("Promo slider error:", err));
  }, [API_URL]);



  const handleAddToCart = (productId) => {
    if (!user) return addToast("Please login to add to cart", "error");

    addToCart(productId);
  };
  return (
    <>
      {/* <section className="bg-[#17374c] h-80% relative overflow-hidden">
        <div className="h-screen flex flex-row justify-between py-10">
          <div className="bg-white/10 backdrop-blur-[2px] border border-white/10 
            h-3/4 w-[650px] rounded-e-[25%] z-10 ">
            <div className="blur"></div>
          </div >
          <div className="bg-blue-500 h-1/3 w-[800px] -z-[1]" >
          </div>
        </div>
      </section> */}

      <section className="relative  h-screen overflow-hidden">

        {/* <div className=" absolute z-15 h-[150px] w-[150px] bg-red-500 border-white"><button className="text-white text-6xl">Shop now</button></div> */}
        {/* background layer */}
        {/* <div className="blur"></div> */}

        <div
          className="absolute top-15 right-0 
                h-2/3 w-[750px] bg-center bg-cover
               z-0 rounded-tl-[10%] rounded-bl-[10%]"

          //  className="absolute top-10 right-0 
          //  h-1/3 w-[800px] 
          //  bg-center bg-cover
          //  z-0"
          style={{
            backgroundImage: "url('/assets/gallery1.jpg')",
          }}
        >
          {/* <div className="blur"></div> */}

          <h1 className="text-white">hello</h1>
          <div className="right-containerr scroll-box ">
            <p>
              Luxury fragrances crafted to define your presence. Bold. Elegant. Unforgettable.
            </p>
          </div>
        </div>


        {/* Glassmorphism layer */}
        <div
          className="absolute top-5 left-0
               bg-white/10 backdrop-blur-[4px]
               border 
               h-2/3 w-[700px]
               rounded-e-[15%]
               z-5"
        >

          <h1 className="text-white p-25">Discover Your Signature Scent</h1>
          <button
            className="
        absolute -bottom-12 -right-12
        w-36 h-36
        flex items-center justify-center
        text-white font-semibold tracking-widest
        bg-red-500
        border border-white/40
        shadow-[0_0_25px_rgba(255,255,255,0.25)]
      "
            style={{
              clipPath: "circle(60% at 50% 50%)",
            }}
          >
            SHOP<br />NOW
          </button>

        </div>

      </section>





 {/* SELLING PRODUCTS */}
      <section className="section   main-padding">
        {/* <div className="containerr columnn">
          <h1>Our Signature Collection</h1>


          <p className="text-white text-xl">Each fragrance is crafted with rare ingredients and designed to leave a lasting impression.</p>
          <div className="grid-cardd">

            {products.slice(0, 6).map((product) => (
              <div className="cardd" key={product._id}>
                <div className="cardd-product">
                  <Link to={`/product/${product._id}`}>
                    <img src={getImageUrl(product.images[0])} alt={product.name} />
                  </Link>
                </div>
                <div className="cardd-info">
                  <h4>{product.name}</h4>
                  <a className="btn" onClick={() => handleAddToCart(product._id)}>Add to Cart</a>
                </div>
              </div>
            ))}
          </div>



        </div> */}



          {/* ROW 1 */}
      <div className="scroll  ">
        <div className="content">
          <div className="inner">
            {promoTexts[0] && (
              <>
                <h1>{promoTexts[0].text}</h1>
                <div className="break"></div>
                <h1>{promoTexts[0].text}</h1>
                <div className="break"></div>
              </>
            )}
          </div>
        </div>
      </div>




        <div className="min-h-screen flex items-center justify-center containerr columnn">
          <h1>Our Signature Collection</h1>


          <p className="text-white text-xl">Each fragrance is crafted with rare ingredients and designed to leave a lasting impression.</p>



          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-16">

            {products.slice(0, 6).map((product) => (

              <div
                key={product._id}
                className="w-[340px] h-[460px] bg-[#162338] rounded-[40px]
                   shadow-[0_0_100px_rgba(59,130,246,0.15)]
                   flex flex-col items-center p-10
                   transition-all duration-500 hover:scale-105 hover:shadow-[0_0_120px_rgba(59,130,246,0.3)]"
              >

                {/* Image */}
                <Link to={`/product/${product._id}`}
                  className="flex items-center justify-center w-[260px] h-[260px]">
                  <img
                    src={getImageUrl(product.images[0])}
                    alt={product.name}
                    className="object-cover h-[240px] w-[240px] co drop-shadow-[0_20px_30px_rgba(0,0,0,0.6)] rounded-4xl"
                  />
                </Link>

                {/* Product Name */}
                <h2 className="mt-4 text-xl font-serif text-white tracking-wide text-center">
                  {product.name}
                </h2>

                {/* Price */}
                <p className="-mt-1 text-2xl font-semibold text-emerald-300">
                  ${product.price}
                </p>

                {/* Button */}
                <button
                  onClick={() => handleAddToCart(product._id)}
                  className="mt-6 px-6 py-2 rounded-full
                     bg-emerald-400 text-black font-medium
                     hover:bg-emerald-300 transition"
                >
                  Add to Cart
                </button>

              </div>

            ))}

          </div>


        </div>


      </section>



      {/* <div className="main-containerr ">
        <div className="containerr">
          <div className="hero-sectionn">
            <div className="left-containerr">
              <h1>Discover Your Signature Scent</h1>
              <h2 className="text-white">Luxury fragrances crafted to define your presence. Bold. Elegant. Unforgettable.</h2>
            </div>

            <div className="middle-containerr">
              <img src="/assets/perfume.png" alt="perfume" />
            </div>

            <div className="right-containerr scroll-box ">
              <p>
                Luxury fragrances crafted to define your presence. Bold. Elegant. Unforgettable.
              </p>
            </div>
          </div>
        </div>
      </div> */}


      {/* ROW 2 */}
      <div className="scroll">
        <div className="content">
          <div className="inner">
            {promoTexts[1] && (
              <>
                <h1>{promoTexts[1].text}</h1>
                <div className="break"></div>
                <h1>{promoTexts[1].text}</h1>
                <div className="break"></div>
              </>
            )}
          </div>
        </div>
      </div>
    

      {/* BANNER IMAGE SECTION */}
      <section className="section banner-section">
        <div className="containerr">
          <div className="banner-grid">
            {banners.map((banner) => (
              <div className="banner-card" key={banner._id}>
                <img
                  src={`${API_URL}${banner.imageUrl}`}
                  alt={banner.title}
                />
              </div>
            ))}
          </div>
        </div>
      </section>


      {/*#6 OUR story */}
      <section className="section  ">
        <div className="containerr">
          <div className="section1">
            <img src="/assets/perfume1.png" alt="" height="570" />

            <div className="our-story">
              <h1>The Story of Auralia</h1>
              {/* <div className="absolute w-[600px] h-[600px] bg-blue-900 opacity-40 blur-[150px] right-0 top-0"></div> */}

              <p className="para">
                Born from the idea that scent is memory, Auralia was created to help individuals leave a lasting impression. Each bottle represents identity, emotion, and quiet power. We believe fragrance is not worn — it is experienced.
              </p>
              <Link to="/about">
                <span className="read-more">Read More</span>
              </Link>

            </div>
          </div>
        </div>
      </section>


     

      {/* SERVICES */}
      <section className="section bg-light-black main-padding">
        <div className="containerr columnn c1">
          <h1>Our Services</h1>

          <div className="grid-services">
            <div className="services">
              <h4>Free Shipping</h4>
              <p>Lorem ipsum dolor sit amet consectetur adipisicing elit.</p>
            </div>

            <div className="services">
              <h4>Free Customer Support</h4>
              <p>Lorem ipsum dolor sit amet consectetur adipisicing elit.</p>
            </div>

            <div className="services">
              <h4>Payment Security</h4>
              <p>Lorem ipsum dolor sit amet consectetur adipisicing elit.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CELEBRATE SALE */}
      <section className="section bg-dark-black celebrate">
        <div className="glow1"></div>
        <div className="glow2"></div>

        <div className="containerr roww cmm">
          <div className="sale-product">
            <img src="/assets/sale perfume.png" alt="sale" />
          </div>

          <div className="sale">
            <h3>BLACK FRIDAY SALE!</h3>
            <h1>Save 25% Off On All Items Collection</h1>

            <Link to="/allproducts" className="btn">Shop Now</Link>
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section className="section bg-light-black">
        <div className="containerr columnn c01">
          <h1>Our Perfume Gallery</h1>

          <div className="image-containerr">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
              <div className="image-gallery" key={n}>
                <img src={`/assets/gallery${n}.jpg`} alt="" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      {/* <footer className="bg-dark-black">
        <div className="containerr con">
          <p>Copyright © 2025 All Rights Reserved by GS</p>
        </div>
      </footer> */}
    </>
  );
}