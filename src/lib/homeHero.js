const homeHero = {
  id: '1',
  title: 'eSthira RAPTRIC: The Future of Commuting',
  subtitle: 'Packed with Cutting-Edge Features for an Unmatched Riding Experience',
  primaryButtonText: 'Buy Now',
  primaryButtonLink: '/ebikes',
  secondaryButtonText: 'Book Test Ride',
  secondaryButtonLink: '/contact?subject=test-ride#test-ride',
  image: {
    src: '/images/home-hero-1280.webp',
    srcSet: '/images/home-hero-640.webp 640w, /images/home-hero-960.webp 960w, /images/home-hero-1280.webp 1280w',
    sizes: '100vw',
    width: 1280,
    height: 800,
  },
}

module.exports = { homeHero }
