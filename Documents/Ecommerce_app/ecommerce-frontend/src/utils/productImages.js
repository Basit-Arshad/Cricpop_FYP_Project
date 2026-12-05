import baggyCharcoal from "../assets/baggy-tee-charcoal.png";
import baggyCream from "../assets/baggy-tee-cream.png";
import poloCableIvory from "../assets/polo-cable-ivory.png";
import poloTexturedOlive from "../assets/polo-textured-olive.png";
import sportsCampaign from "../assets/genz-sports-campaign.png";
import teeBundle from "../assets/mens-tee-bundle.png";
import casualShirt from "../assets/mens-card-shirt.jpg";
import refinedShirt from "../assets/mens-hero-shirts.jpg";
import activeShirt from "../assets/mens-hero-fit.jpg";
import oliveShirt from "../assets/mens-login-editorial.png";
import creamOvershirt from "../assets/mens-register-editorial.png";

const localImages = {
  "MEN-CAS-001": casualShirt,
  "MEN-SMC-001": oliveShirt,
  "MEN-BSC-001": refinedShirt,
  "MEN-FRM-001": casualShirt,
  "MEN-STR-001": creamOvershirt,
  "MEN-ATH-001": activeShirt,
  "MEN-VIN-001": poloCableIvory,
  "BOY-BAG-001": baggyCharcoal,
  "BOY-BAG-002": baggyCream,
  "BOY-BAG-003": baggyCharcoal,
  "MEN-POL-001": poloCableIvory,
  "MEN-POL-002": poloTexturedOlive,
  "MEN-POL-003": poloCableIvory,
  "GEN-SPT-001": sportsCampaign,
  "GEN-SPT-002": sportsCampaign,
  "GEN-SPT-003": sportsCampaign,
  "MEN-PCK-001": teeBundle,
  "MEN-PCK-002": teeBundle,
  "MEN-PCK-003": teeBundle,
};

export function getProductImage(product, variantImage = "") {
  const remoteImage = variantImage || product?.image;
  return remoteImage?.startsWith("http") ? remoteImage : localImages[product?.sku] || "";
}

export function getProductImages(product) {
  const remoteImages = [product?.image, ...(product?.images || [])].filter(
    (image, index, images) => image?.startsWith("http") && images.indexOf(image) === index,
  );
  return remoteImages.length ? remoteImages : localImages[product?.sku] ? [localImages[product.sku]] : [];
}
