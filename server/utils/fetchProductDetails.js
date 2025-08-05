const crypto = require('crypto');
const fetch = require('node-fetch');
require('dotenv').config();

async function fetchProductDetails(url) {
  const timestamp = Date.now().toString();
  const body = JSON.stringify({ productLink: url });
  const signStr = process.env.APP_CODE + body + timestamp + process.env.APP_SECRET;
  const sign = crypto.createHash('md5').update(signStr).digest('hex');

  const res = await fetch(`https://solution-api.buckydrop.com/api/rest/v2/adapt/openapi/product/detail?appCode=${process.env.APP_CODE}&timestamp=${timestamp}&sign=${sign}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body
  });

  const data = await res.json();
  if (data.code !== 0 || !data.data) return null;

  const p = data.data;
  return {
      id: p.spuCode || p.id,
      title: p.productName || p.title,
      image: Array.isArray(p.productImageList) && p.productImageList.length > 0
      ? p.productImageList[0]
      : (typeof p.picUrl === "string" ? p.picUrl : ""),
      price: p.proPrice?.price || p.price,
      url: p.productLink || url,
      stock: Array.isArray(p.skuList) ? p.skuList.reduce((sum, s) => sum + (s.quantity || 0), 0) : 0,
      details: {
        shop: p.shop,
        productImageList: p.productImageList && p.productImageList.length > 0 ? p.productImageList : [p.picUrl]
      }
    };

}

module.exports = fetchProductDetails;
