// server/controllers/imageSearchController.js
const fetch = require('node-fetch');

exports.searchTaobaoByImage = async (req, res) => {
  const img = req.query.image_url;
  if (!img) return res.status(400).json({ error: "Missing image_url" });

  const key    = process.env.ONEBOUND_KEY;
  const secret = process.env.ONEBOUND_SECRET;
  const url    = `https://api-gw.onebound.cn/taobao/item_search_img/?key=${key}&secret=${secret}&imgid=${encodeURIComponent(img)}&lang=fr`;

  try {
    const apiRes = await fetch(url);
    const data   = await apiRes.json();
    const products = Array.isArray(data.items?.item)
      ? data.items.item.map(i=>({
          id: i.num_iid,
          image: i.pic_url,
          title: i.title,
          price: i.promotion_price||i.price,
          url: i.detail_url.startsWith('http')?i.detail_url:`https:${i.detail_url}`,
          area: i.area,
          is_tmall: i.is_tmall==='true'
        }))
      : [];
    res.json({ products, raw: data });
  } catch(e) {
    console.error(e);
    res.status(500).json({ error: "Search failed" });
  }
};
