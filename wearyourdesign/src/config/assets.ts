/**
 * Centralized visual asset manifest for WearYourDesign (WYD).
 * Every path maps 1:1 to a file under /public/images/.
 *
 * Photorealistic editorial & campaign assets (.jpg) were generated specifically
 * for WearYourDesign; shaded garment/accessory/jewellery mockups, patterns,
 * textures, and editorial line-art illustrations (.svg) live alongside them.
 */
export const ASSETS = {
  hero: {
    main: "/images/hero/main-hero.jpg",
  },
  banners: {
    studioPromo: "/images/banners/studio-promo.jpg",
    featuredCollection: "/images/banners/featured-collection.jpg",
    communityCampaign: "/images/banners/community-banner.jpg",
  },
  categories: {
    clothing: "/images/categories/clothing.svg",
    accessories: "/images/categories/accessories.jpg",
    jewellery: "/images/categories/jewellery.jpg",
  },
  branding: {
    atelierStory: "/images/branding/atelier-story.svg",
  },
  products: {
    clothing: {
      tshirtFront: "/images/products/clothing/tshirt-front.svg",
      tshirtBack: "/images/products/clothing/tshirt-back.svg",
      tshirtDetail: "/images/products/clothing/tshirt-detail.svg",
      oversizedTshirtFront: "/images/products/clothing/oversized-tshirt-front.svg",
      oversizedTshirtBack: "/images/products/clothing/oversized-tshirt-back.svg",
      hoodieFront: "/images/products/clothing/hoodie-front.svg",
      hoodieBack: "/images/products/clothing/hoodie-back.svg",
      sweatshirtFront: "/images/products/clothing/sweatshirt-front.svg",
      sweatshirtBack: "/images/products/clothing/sweatshirt-back.svg",
      jacketFront: "/images/products/clothing/jacket-front.svg",
      jacketBack: "/images/products/clothing/jacket-back.svg",
      overshirt: "/images/products/clothing/overshirt.svg",
      shirt: "/images/products/clothing/shirt.svg",
      wrapDress: "/images/products/clothing/wrap-dress.svg",
      cardigan: "/images/products/clothing/cardigan.svg",
      jeans: "/images/products/clothing/jeans.svg",
      trousers: "/images/products/clothing/trousers.svg",
    },
    accessories: {
      handbag: "/images/products/accessories/handbag.svg",
      handbagBack: "/images/products/accessories/handbag-back.svg",
      belt: "/images/products/accessories/belt.svg",
      scarf: "/images/products/accessories/scarf.svg",
      sunglasses: "/images/products/accessories/sunglasses.svg",
      bracelet: "/images/products/accessories/bracelet.svg",
      watch: "/images/products/accessories/watch.svg",
      cap: "/images/products/accessories/cap.svg",
      capBack: "/images/products/accessories/cap-back.svg",
      wallet: "/images/products/accessories/wallet.svg",
      walletBack: "/images/products/accessories/wallet-back.svg",
    },
    jewellery: {
      ring: "/images/products/jewellery/ring.svg",
      necklace: "/images/products/jewellery/necklace.svg",
      earrings: "/images/products/jewellery/earrings.svg",
      pendant: "/images/products/jewellery/pendant.svg",
      bracelet: "/images/products/jewellery/bracelet.svg",
    },
  },
  community: {
    d001: "/images/community/d-001.svg",
    d002: "/images/community/d-002.svg",
    d003: "/images/community/d-003.svg",
    d004: "/images/community/d-004.svg",
    d005: "/images/community/d-005.svg",
    d006: "/images/community/d-006.svg",
  },
  studio: {
    textures: {
      cottonLinen: "/images/studio/textures/cotton-linen.svg",
    },
    patterns: {
      botanical: "/images/studio/patterns/botanical-pattern.svg",
      geometric: "/images/studio/patterns/geometric-pattern.svg",
    },
    backgrounds: {
      editorialStudio: "/images/studio/backgrounds/editorial-studio-bg.svg",
    },
  },
  illustrations: {
    emptyCart: "/images/illustrations/empty-cart.svg",
    emptyWishlist: "/images/illustrations/empty-wishlist.svg",
    emptyOrders: "/images/illustrations/empty-orders.svg",
    studioOnboarding: "/images/illustrations/studio-onboarding.svg",
    customizationFeature: "/images/illustrations/customization-feature.svg",
  },
} as const;
