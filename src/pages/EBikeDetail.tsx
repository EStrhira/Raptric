import React, { useState, useEffect } from 'react'
import styled from 'styled-components'
import { useParams, useNavigate } from 'react-router-dom'
import { Container } from '../styles/GlobalStyles'
import { client, EBike, urlFor, buildImageUrl } from '../lib/sanity'
import { Link } from 'react-router-dom'
import { trackProducts } from '../utils/analytics'
import SEO from '../components/SEO'
import { productSeo } from '../lib/catalogSeo'
import { addToCart } from '../utils/cart'
import { useScrollToTop } from '../hooks/useScrollToTop'

const EBikeDetailSection = styled.section`
  padding: 80px 0;
  background: #000000;
  min-height: 100vh;
`

const BackButton = styled.button`
  background: #00a652;
  color: #ffffff;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1rem;
  margin-bottom: 2rem;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;

  &:hover {
    background: #008040;
    transform: translateY(-2px);
  }
`

const EBikeContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  background: #1a1a1a;
  border-radius: 12px;
  padding: 3rem;
  box-shadow: 0 4px 6px rgba(255,255,255,0.1);
`

const EBikeHeader = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3rem;
  margin-bottom: 3rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
`

const EBikeImageSection = styled.div`
  img {
    width: 100%;
    height: auto;
    border-radius: 12px;
    object-fit: cover;
  }
`

const EBikeInfo = styled.div`
  h1 {
    color: #00a652;
    font-size: 2.5rem;
    font-weight: 700;
    margin-bottom: 1rem;
  }

  .price-container {
    margin-bottom: 1.5rem;
  }

  .original-price {
    text-decoration: line-through;
    opacity: 0.7;
    font-size: 1.2rem;
    color: #ffffff;
    margin-right: 0.5rem;
  }

  .discount-price {
    color: #00a652;
    font-size: 1.5rem;
    font-weight: 700;
  }

  .regular-price {
    color: #ffffff;
    font-size: 1.5rem;
    font-weight: 700;
  }

  .description {
    color: rgba(255, 255, 255, 0.9);
    font-size: 1.1rem;
    line-height: 1.6;
    margin-bottom: 2rem;
  }
`


const CarouselContainer = styled.div`
  position: relative;
  width: 100%;
  height: 500px;
  border-radius: 16px;
  overflow: hidden;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%);
  border: 1px solid rgba(0, 166, 82, 0.3);
  margin-bottom: 1.5rem;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  
  @media (max-width: 768px) {
    height: 350px;
  }
  
  @media (max-width: 480px) {
    height: 250px;
  }
`

const CarouselSlide = styled.div<{ $isActive?: boolean }>`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: ${props => props.$isActive ? 1 : 0};
  transform: ${props => props.$isActive ? 'translateX(0)' : 'translateX(100%)'};
  transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
  
  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    filter: brightness(1.0) contrast(1.0);
    transition: filter 0.3s ease;
  }
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.1) 100%);
    pointer-events: none;
    z-index: 1;
  }
`

const CarouselButton = styled.button<{ direction?: 'prev' | 'next' }>`
  position: absolute;
  top: 50%;
  ${props => props.direction === 'prev' ? 'left: 1rem;' : 'right: 1rem;'}
  transform: translateY(-50%);
  background: rgba(0, 0, 0, 0.7);
  color: white;
  border: none;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  z-index: 3;
  font-size: 1.2rem;
  
  &:hover {
    background: rgba(0, 166, 82, 0.8);
    transform: translateY(-50%) scale(1.1);
    border-color: rgba(0, 166, 82, 0.5);
  }
  
  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
    
    &:hover {
      background: rgba(0, 0, 0, 0.7);
      transform: translateY(-50%);
      border-color: rgba(255, 255, 255, 0.1);
    }
  }
  
  @media (max-width: 768px) {
    width: 40px;
    height: 40px;
    font-size: 1rem;
    ${props => props.direction === 'prev' ? 'left: 0.5rem;' : 'right: 0.5rem;'}
  }
`

const CarouselIndicators = styled.div`
  position: absolute;
  bottom: 1rem;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 0.5rem;
  z-index: 3;
  padding: 0.75rem 1.25rem;
  background: rgba(0, 0, 0, 0.8);
  border-radius: 25px;
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
`

const Indicator = styled.button<{ isActive?: boolean }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  border: none;
  background: ${props => props.isActive ? '#00a652' : 'rgba(255, 255, 255, 0.4)'};
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: ${props => props.isActive ? '#00a652' : 'rgba(255, 255, 255, 0.6)'};
    transform: scale(1.2);
  }
`

const ImageCounter = styled.div`
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 0.75rem 1.25rem;
  border-radius: 25px;
  font-size: 0.85rem;
  font-weight: 600;
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  &::before {
    content: '📷';
    font-size: 0.9rem;
  }
  
  @media (max-width: 768px) {
    top: 0.5rem;
    right: 0.5rem;
    padding: 0.5rem 1rem;
    font-size: 0.75rem;
  }
`

const SpecificationsSection = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  margin-bottom: 3rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`

const SpecCard = styled.div`
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 2rem;
  border-left: 4px solid #00a652;
`

const SpecTitle = styled.h3`
  color: #00a652;
  font-size: 1.3rem;
  font-weight: 600;
  margin-bottom: 1rem;
`

const SpecContent = styled.div`
  color: rgba(255, 255, 255, 0.8);
  font-size: 1rem;
  line-height: 1.6;
  white-space: pre-wrap;
`

const ColorsSection = styled.div`
  margin-bottom: 2rem;
`

const ColorsTitle = styled.h3`
  color: #00a652;
  font-size: 1.3rem;
  font-weight: 600;
  margin-bottom: 1rem;
`

const ColorsList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`

const ColorChip = styled.span<{ selected?: boolean }>`
  background: ${props => props.selected ? '#00a652' : 'rgba(255, 255, 255, 0.1)'};
  color: ${props => props.selected ? '#ffffff' : 'rgba(255, 255, 255, 0.9)'};
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.9rem;
  border: 1px solid ${props => props.selected ? '#00a652' : 'rgba(255, 255, 255, 0.2)'};
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.2);
    border-color: rgba(255, 255, 255, 0.4);
  }
`

const SelectedColorDisplay = styled.div`
  margin-bottom: 1rem;
  padding: 0.5rem 1rem;
  background: rgba(0, 166, 82, 0.1);
  border: 1px solid rgba(0, 166, 82, 0.3);
  border-radius: 8px;
  color: #00a652;
  font-size: 0.9rem;
  text-align: center;
`

const BuyButton = styled.button`
  background: ${props => props.disabled ? 'rgba(255, 255, 255, 0.1)' : '#00a652'};
  color: ${props => props.disabled ? 'rgba(255, 255, 255, 0.5)' : '#ffffff'};
  padding: 1rem 2rem;
  border-radius: 6px;
  border: none;
  font-weight: 600;
  font-size: 1.1rem;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};

  &:hover:not(:disabled) {
    background: #008040;
    transform: translateY(-2px);
  }
`

const LoadingText = styled.div`
  color: #ffffff;
  font-size: 1.5rem;
  text-align: center;
  padding: 3rem;
`

const ErrorText = styled.div`
  color: #ff4444;
  font-size: 1.2rem;
  text-align: center;
  padding: 3rem;
`

const RelatedSection = styled.section`
  padding: 60px 0;
  background: #000000;
`

const RelatedTitle = styled.h2`
  color: #00a652;
  font-size: 2rem;
  font-weight: 700;
  text-align: center;
  margin-bottom: 3rem;
`

const RelatedGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;

  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 768px) {
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 0.5rem;
  }
`

const RelatedCard = styled.div`
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 0.5rem;
  border-left: 4px solid #00a652;
  transition: transform 0.3s ease, box-shadow 0.3s ease;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 6px 20px rgba(255,255,255,0.15);
  }
`

const RelatedImage = styled.div`
  width: 100%;
  height: 300px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.6);
  font-size: 2.5rem;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 8px;
  }
`

const RelatedName = styled.h3`
  color: #00a652;
  font-size: 1.4rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
`

const RelatedPrice = styled.div`
  font-size: 1.3rem;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 0.5rem;
`

const RelatedButton = styled(Link)`
  background: #00a652;
  color: #ffffff;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;

  &:hover {
    background: #008040;
    transform: translateY(-2px);
  }
`

const EBikeDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const [ebike, setEbike] = useState<EBike | null>(null)
  const [relatedEbikes, setRelatedEbikes] = useState<EBike[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [selectedColor, setSelectedColor] = useState<string>('')
  const [addedToCart, setAddedToCart] = useState(false)

  // Scroll to top when page loads or navigates
  useScrollToTop()

  useEffect(() => {
    const fetchEBikeAndRelated = async () => {
      try {
        const [ebikeData, relatedData] = await Promise.all([
          (client as any).fetch(`*[_type == "ebike" && slug.current == $slug][0]{
            _id,
            name,
            slug,
            price,
            discountPrice,
            description,
            shortDescription,
            image,
            images,
            colors,
            electricalSpecification,
            mechanicalSpecification,
            inStock,
            featured
          }`, { slug }),
          (client as any).fetch('*[_type == "ebike"] | order(featured desc, name asc) { _id, name, slug, price, discountPrice, shortDescription, image, images, colors, electricalSpecification, mechanicalSpecification, inStock, featured }[0...5]')
        ])
        
        setEbike(ebikeData)
        setRelatedEbikes(relatedData.filter((item: EBike) => item._id !== ebikeData?._id))
        setCurrentImageIndex(0)
      } catch (err) {
        setError('Failed to load eBike details')
        console.error('Error fetching eBike:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchEBikeAndRelated()
  }, [slug])

  const goToPreviousImage = () => {
    if (ebike?.images && ebike.images.length > 0) {
      setCurrentImageIndex((prev) => (prev === 0 ? ebike.images!.length - 1 : prev - 1))
    }
  }

  const goToNextImage = () => {
    if (ebike?.images && ebike.images.length > 0) {
      setCurrentImageIndex((prev) => (prev === ebike.images!.length - 1 ? 0 : prev + 1))
    }
  }

  const goToImage = (index: number) => {
    setCurrentImageIndex(index)
  }

  const getCurrentImage = (width = 800) => {
    if (ebike?.images && ebike.images.length > 0) {
      return buildImageUrl(ebike.images[currentImageIndex], { width, quality: 75, fit: "max" })
    }
    return null
  }

  useEffect(() => {
    if (ebike) {
      trackProducts('view_item', [{
        id: ebike._id,
        name: ebike.name,
        category: 'eBike',
        price: ebike.discountPrice || ebike.price,
        quantity: 1
      }])
    }
  }, [ebike])

  const isOutOfStock = ebike?.inStock === false

  const handleAddToCart = () => {
    if (!ebike || isOutOfStock) return
    
    // Check if color selection is required and not selected
    if (ebike.colors && ebike.colors.length > 0 && !selectedColor) {
      alert('Please select a color before adding to cart')
      return
    }
    
    const cartItem = {
      id: ebike._id,
      name: ebike.name,
      category: 'eBike',
      price: ebike.discountPrice || ebike.price,
      image: ebike.images && ebike.images.length > 0 ? urlFor(ebike.images[0]).url() : ebike.image ? urlFor(ebike.image).url() : undefined,
      selectedColor: selectedColor || undefined
    }
    
    addToCart(cartItem)
    trackProducts('add_to_cart', [{ ...cartItem, quantity: 1 }])
    setAddedToCart(true)
    
    setTimeout(() => {
      setAddedToCart(false)
    }, 3000)
  }

  if (loading) {
    return (
      <EBikeDetailSection>
        <Container>
          <LoadingText>Loading eBike details...</LoadingText>
        </Container>
      </EBikeDetailSection>
    )
  }

  if (error || !ebike) {
    return (
      <EBikeDetailSection>
        <SEO path="/404" title="Product Not Found" noindex />
        <Container>
          <ErrorText>{error || 'eBike not found'}</ErrorText>
          <BackButton onClick={() => navigate('/ebikes')}>
            <i className="fas fa-arrow-left"></i>
            Back to eBikes
          </BackButton>
        </Container>
      </EBikeDetailSection>
    )
  }

  return (
    <EBikeDetailSection>
      <SEO {...productSeo(`/ebike/${encodeURIComponent(ebike.slug.current)}`, ebike, (ebike.images?.[0] || ebike.image) ? buildImageUrl(ebike.images?.[0] || ebike.image, { width: 1200, quality: 80 }) : undefined)} ogType="product" />

      
      <Container>
        <BackButton onClick={() => navigate('/ebikes')}>
          <i className="fas fa-arrow-left"></i>
          Back to eBikes
        </BackButton>

        <EBikeContainer>
          <EBikeHeader>
            <EBikeImageSection>
              <CarouselContainer>
                {ebike?.images && ebike.images.length > 0 ? (
                  <>
                    <CarouselSlide $isActive={true}>
                      <img 
                        src={getCurrentImage() || ''}
                        srcSet={[480, 800, 1200].map(width => `${getCurrentImage(width)} ${width}w`).join(', ')}
                        sizes="(max-width: 768px) 92vw, 50vw"
                        decoding="async" 
                        alt={ebike.name || 'eBike image'} 
                      />
                    </CarouselSlide>
                    
                    {ebike.images.length > 1 && (
                      <>
                        <CarouselButton direction="prev" aria-label="Previous product image" onClick={(e) => { e.preventDefault(); goToPreviousImage(); }}>
                          <i className="fas fa-chevron-left"></i>
                        </CarouselButton>
                        <CarouselButton direction="next" aria-label="Next product image" onClick={(e) => { e.preventDefault(); goToNextImage(); }}>
                          <i className="fas fa-chevron-right"></i>
                        </CarouselButton>
                        
                        <CarouselIndicators>
                          {ebike.images.map((_, index) => (
                            <Indicator
                              key={index}
                              aria-label={`Show product image ${index + 1}`}
                              aria-pressed={index === currentImageIndex}
                              isActive={index === currentImageIndex}
                              onClick={(e) => { e.preventDefault(); goToImage(index); }}
                            />
                          ))}
                        </CarouselIndicators>
                        
                        <ImageCounter>
                          {currentImageIndex + 1} / {ebike.images.length}
                        </ImageCounter>
                      </>
                    )}
                  </>
                ) : (
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    height: '100%',
                    color: '#666',
                    fontSize: '16px'
                  }}>
                    No images available
                  </div>
                )}
              </CarouselContainer>
            </EBikeImageSection>

            <EBikeInfo>
              <h1>{ebike.name}</h1>
              <div className="price-container">
                {ebike.discountPrice ? (
                  <>
                    <span className="original-price">₹{ebike.price}</span>
                    <span className="discount-price">₹{ebike.discountPrice}</span>
                  </>
                ) : (
                  <span className="regular-price">₹{ebike.price}</span>
                )}
              </div>

              {selectedColor && (
                <SelectedColorDisplay>
                  Selected Color: {selectedColor}
                </SelectedColorDisplay>
              )}
              {ebike.colors && ebike.colors.length > 0 && (
                <ColorsSection>
                  <ColorsTitle>🎨 Available Colors</ColorsTitle>
                  <ColorsList>
                    {ebike.colors.map((color, index) => (
                      <ColorChip 
                        key={index} 
                        selected={selectedColor === color}
                        aria-pressed={selectedColor === color}
                        onClick={() => setSelectedColor(color)}
                      >
                        {color}
                      </ColorChip>
                    ))}
                  </ColorsList>
                </ColorsSection>
              )}
              <p role="status">{isOutOfStock ? 'Out of stock' : ebike.inStock === true ? 'In stock' : 'Availability varies'}</p>
              <p><a href="/shipping-delivery">Delivery</a> · <a href="/cancellation-refund-replacement">Returns</a> · <a href="/pricing-policy">Pricing and taxes</a> · <a href="/warranty">Warranty</a></p>
              <BuyButton onClick={handleAddToCart} disabled={isOutOfStock || addedToCart}>
                <i className="fas fa-shopping-cart"></i>
                {isOutOfStock ? 'Out of Stock' : addedToCart ? 'Added to Cart!' : 'Add to Cart'}
              </BuyButton>
              <div className="description">
                {ebike.description}
              </div>
            </EBikeInfo>
          </EBikeHeader>

          <SpecificationsSection>
            {ebike.electricalSpecification && (
              <SpecCard>
                <SpecTitle>⚡ Electrical Specifications</SpecTitle>
                <SpecContent>{ebike.electricalSpecification}</SpecContent>
              </SpecCard>
            )}
            {ebike.mechanicalSpecification && (
              <SpecCard>
                <SpecTitle>🔧 Mechanical Specifications</SpecTitle>
                <SpecContent>{ebike.mechanicalSpecification}</SpecContent>
              </SpecCard>
            )}
          </SpecificationsSection>
        </EBikeContainer>
      </Container>

      {relatedEbikes.length > 0 && (
        <Container>
          <RelatedSection>
            <RelatedTitle>🚴 Related eBikes</RelatedTitle>
            <RelatedGrid>
              {relatedEbikes.map((relatedEbike, index) => (
                <RelatedCard key={index}>
                  <RelatedImage>
                    {relatedEbike.images && relatedEbike.images.length > 0 ? (
                      <img loading="lazy" decoding="async" src={urlFor(relatedEbike.images[0]).height(300).url()} alt={relatedEbike.name} />
                    ) : relatedEbike.image ? (
                      <img loading="lazy" decoding="async" src={urlFor(relatedEbike.image).height(300).url()} alt={relatedEbike.name} />
                    ) : (
                      <i className="fas fa-bicycle"></i>
                    )}
                  </RelatedImage>
                  <RelatedName>{relatedEbike.name}</RelatedName>
                  <RelatedPrice>
                    {relatedEbike.discountPrice ? (
                      <>
                        <span style={{ textDecoration: 'line-through', opacity: 0.7, marginRight: '0.5rem' }}>₹{relatedEbike.price}</span>
                        <span style={{ color: '#00a652' }}>₹{relatedEbike.discountPrice}</span>
                      </>
                    ) : (
                      <>₹{relatedEbike.price}</>
                    )}
                  </RelatedPrice>
                  <RelatedButton to={`/ebike/${relatedEbike.slug.current}`}>
                    <i className="fas fa-arrow-right"></i>
                    Read More
                  </RelatedButton>
                </RelatedCard>
              ))}
            </RelatedGrid>
          </RelatedSection>
        </Container>
      )}
    </EBikeDetailSection>
  )
}

export default EBikeDetail
