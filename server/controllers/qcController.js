// server/controllers/qcController.js
const db = require('../db');
const productModel = require('../models/product');
const crypto = require('crypto');
const fetch = require('node-fetch');

// GET /api/qc/qc-ids
exports.qcIds = async (req, res) => {
  try {
    const { rows } = await db.query(`
      SELECT DISTINCT product_id AS id FROM product_qc_batches
    `);
    res.json({ ids: rows.map(r => r.id) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
};

// GET /api/qc/detail?url=...
exports.detail = async (req, res) => {
  const url = req.query.url;
  if (!url) return res.status(400).json({ error: "Missing URL" });

  // 1) try in local DB
  let product = await productModel.findProductByUrl(url);
  // 2) if not found, fetch external, insert
  if (!product) {
    const body = JSON.stringify({ productLink: url });
    const ts = Date.now().toString();
    const sign = crypto
      .createHash('md5')
      .update(process.env.APP_CODE + body + ts + process.env.APP_SECRET)
      .digest('hex');

    let data;
    try {
      const apiRes = await fetch(`https://solution-api.buckydrop.com/api/rest/v2/adapt/openapi/product/detail?appCode=${process.env.APP_CODE}&timestamp=${ts}&sign=${sign}`, {
        method:'POST',
        headers:{ 'Content-Type':'application/json' },
        body
      });
      data = await apiRes.json();
    } catch (e) {
      console.error(e);
      return res.status(500).json({ error: "Fetch failed" });
    }

    if (data.code !== 0 || !data.data) {
      return res.status(404).json({ error: data.info || "Not found" });
    }

    const p = data.data;
    product = {
      id: p.spuCode || p.id,
      title: p.productName || p.title,
      image: p.productImageList?.length ? p.productImageList : [p.picUrl],
      price: p.proPrice?.price || p.price,
      url: p.productLink || url,
      stock: p.skuList?.reduce((sum,s)=>sum+(s.quantity||0),0)||0,
      details:{ productImageList:p.productImageList||[p.picUrl] }
    };
    await productModel.insertProduct(product);
  }
        let lovegobuyWeight = null;
        let lovegobuyVolume = null;

        try {
        const { shopType, goodsId } = getGoodsInfoFromUrl(product.url || url);
        if (shopType && goodsId) {
            const qcUrl = `https://www.lovegobuy.com/index.php?s=/api/open/qc2&shopType=${shopType}&goodsId=${goodsId}`;
            const qcRes = await fetch(qcUrl);
            const qcJson = await qcRes.json();

            if (qcJson.status === 200 && Array.isArray(qcJson.data)) {
            for (const batch of qcJson.data) {
                // Stocke le poids et le volume si pas déjà trouvés
                if (lovegobuyWeight === null && batch.goods_weight) {
                lovegobuyWeight = batch.goods_weight;
                }
                if (
                lovegobuyVolume === null &&
                batch.goods_length && batch.goods_width && batch.goods_height
                ) {
                lovegobuyVolume = `${batch.goods_length}*${batch.goods_width}*${batch.goods_height}`;
                }

                // Batch key : sku_id (toujours présent sur LoveGoBuy, exemple "4_11_13_29")
                const batch_key = batch.sku_id || String(Date.now());

                // QC date : prends create_time, ou extrais une date (optionnel)
                let qc_date = null;
                if (batch.create_time) {
                qc_date = batch.create_time.split(" ")[0]; // "2025-07-13 20:48:41" => "2025-07-13"
                }

                const imgurlsJson = JSON.stringify(batch.imgs || []);
                const skuJson = batch.sku ? JSON.stringify(batch.sku) : null;

                // Check si déjà en BDD (batch_key + product_id)
                const { rows } = await db.query(
                `SELECT id, imgurls FROM product_qc_batches WHERE product_id = $1 AND batch_key = $2`,
                [product.id, batch_key]
                );

                if (!rows.length) {
                await db.query(
                    `INSERT INTO product_qc_batches (product_id, batch_key, qc_date, sku_id, create_time, imgurls, goods_price, sku)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
                    [product.id, batch_key, qc_date, batch.sku_id, batch.create_time, imgurlsJson, batch.goods_price || null, skuJson]
                );
                } else if (rows[0].imgurls !== imgurlsJson) {
                await db.query(
                    `UPDATE product_qc_batches SET imgurls = $1, create_time = $2, goods_price = $3, sku = $4 WHERE id = $5`,
                    [imgurlsJson, batch.create_time, batch.goods_price || null, skuJson, rows[0].id]
                );
                }
            }
            }
        }
        } catch (e) {
        console.error("LoveGoBuy QC fetch error:", e);
        }


        let loongbuyWeight = null;
        let loongbuyVolume = null;
        // 3. --- QC LOONGBUY (ancien, toujours sync) ---
        try {
            const loongbuyRes = await fetch('https://repository.loongbuy.com/Service/QueryQCImg', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${process.env.LOONGBUY_TOKEN}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ productId: product.id })
            });
            const loongbuyData = await loongbuyRes.json();
            if (loongbuyData?.code === 200 && loongbuyData.data) {
                loongbuyWeight = loongbuyData.data.weight || null;
                loongbuyVolume = loongbuyData.data.volume || null;
                const imgurls = Array.isArray(loongbuyData.data.imgurls) ? loongbuyData.data.imgurls : [];
            if (imgurls.length) {
                // QC Loongbuy = batch_key par date extraite
                const firstImg = imgurls[0];
                let batchKey = null, qc_date = null;
                const match = firstImg && firstImg.match(/\/(\d{4})(\d{2})\/(\d{2})\//);
                if (match) {
                batchKey = `${match[1]}${match[2]}${match[3]}`;
                qc_date = `${match[1]}-${match[2]}-${match[3]}`;
                } else {
                batchKey = String(Date.now());
                }
                // Check si déjà là
                const { rows } = await db.query(
                `SELECT id, imgurls FROM product_qc_batches WHERE product_id = $1 AND batch_key = $2`,
                [product.id, batchKey]
                );
                if (!rows.length) {
                await db.query(
                    `INSERT INTO product_qc_batches (product_id, batch_key, qc_date, imgurls)
                    VALUES ($1, $2, $3, $4)`,
                    [product.id, batchKey, qc_date, JSON.stringify(imgurls)]
                );
                } else if (rows[0].imgurls !== JSON.stringify(imgurls)) {
                await db.query(
                    `UPDATE product_qc_batches SET imgurls = $1 WHERE id = $2`,
                    [JSON.stringify(imgurls), rows[0].id]
                );
                }
            }
            }
        } catch (e) {
            console.error("Loongbuy QC fetch error:", e);
        }

        // 4. Retourne tous les batchs QC pour le front
        let qc_batches = [];
        try {
            const { rows } = await db.query(
            `SELECT batch_key, qc_date, sku_id, create_time, imgurls, goods_price, sku 
            FROM product_qc_batches 
            WHERE product_id=$1 
            ORDER BY create_time DESC NULLS LAST, qc_date DESC NULLS LAST, id DESC`,
            [product.id]
            );
            qc_batches = rows.map(r => ({
            batch_key: r.batch_key,
            qc_date: r.qc_date,
            sku_id: r.sku_id,
            create_time: r.create_time,
            goods_price: r.goods_price,
            sku: r.sku ? JSON.parse(r.sku) : [],
            imgurls: Array.isArray(r.imgurls) ? r.imgurls : (r.imgurls ? JSON.parse(r.imgurls) : []),
            }));
        } catch (e) {
            console.error("Fetch QC batches from DB error:", e);
        }

            // Appliquer un proxy aux images 1688
            function is1688Url(url) {
                try {
                const u = new URL(url);
                return u.hostname.includes('alicdn.com') || u.hostname.includes('1688.com');
                } catch {
                return false;
                }
            }

            function proxify1688(url) {
                return `/proxy/1688?url=${encodeURIComponent(url)}`;
            }

            // Patch images si produit 1688
            if (product.url.includes("1688.com")) {
                if (Array.isArray(product.image)) {
                product.image = product.image.map(img => is1688Url(img) ? proxify1688(img) : img);
                } else if (typeof product.image === "string" && is1688Url(product.image)) {
                product.image = proxify1688(product.image);
                }

                if (product.details?.productImageList?.length) {
                product.details.productImageList = product.details.productImageList.map(img =>
                    is1688Url(img) ? proxify1688(img) : img
                );
                }

                // Patch also QC batches images
                qc_batches.forEach(batch => {
                batch.imgurls = batch.imgurls.map(img => is1688Url(img) ? proxify1688(img) : img);
                });
            }

        
        // 5. Retourne tout (poids/volume si possible), images à plat rétrocompat
            res.json({
                ...product,
                weight: lovegobuyWeight || loongbuyWeight || product.weight || null,
                volume: lovegobuyVolume || loongbuyVolume || product.volume || null,
                qc_batches,
                qc_photos: qc_batches.flatMap(b => b.imgurls || [])
            });
};
