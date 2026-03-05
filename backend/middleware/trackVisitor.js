const axios = require("axios");
const Visitor = require("../models/Visitor");

const geoCache = new Map();


function todayLocal() {
  return new Date().toLocaleDateString('en-CA');
}

module.exports = async function trackVisitor(req, res, next) {
  try {
    let ip =
      req.headers["x-forwarded-for"]?.split(",")[0].trim() ||
      req.socket?.remoteAddress ||
      "0.0.0.0";

    if (ip === "::1") ip = "127.0.0.1";
    if (ip.startsWith("::ffff:")) ip = ip.replace("::ffff:", "");

    console.log("FINAL IP =", ip);





    const today = new Date().toLocaleDateString('en-CA');


    const exists = await Visitor.findOne({ ip, date: today });
    if (exists) return next();

    let geo = {
      country: "Unknown",
      region: "Unknown",
      city: "Unknown",
      isp: "Unknown",
    };

    if (ip !== "127.0.0.1") {

      if (geoCache.has(ip)) {
        console.log("Using cached GEO for", ip);
        geo = geoCache.get(ip);
      } else {
        try {
          const res = await axios.get(
            `https://ipinfo.io/${ip}?token=${process.env.IPINFO_TOKEN}`
          );

          geo = {
            country: res.data.country || "Unknown",
            region: res.data.region || "Unknown",
            city: res.data.city || "Unknown",
            isp: res.data.org || "Unknown",
          };

          console.log("ipinfo success");

        } catch (err) {
          console.log("ipinfo failed →", err.response?.status || err.message);

          try {
            const res = await axios.get(`https://ipapi.co/${ip}/json/`);

            if (!res.data.error) {
              geo = {
                country: res.data.country_name || "Unknown",
                region: res.data.region || "Unknown",
                city: res.data.city || "Unknown",
                isp: res.data.org || "Unknown",
              };
              console.log("ipapi fallback success");
            }
          } catch (e) {
            console.log("ipapi failed →", e.response?.status || e.message);
          }
        }

        geoCache.set(ip, geo);
        setTimeout(() => geoCache.delete(ip), 24 * 60 * 60 * 1000);
      }
    }

    await Visitor.create({
      ip,
      date: today,
      ...geo,
    });

    console.log("Saved Visitor:", ip, geo);
  } catch (err) {
    console.log("trackVisitor error:", err.message);
  }

  next();
};
