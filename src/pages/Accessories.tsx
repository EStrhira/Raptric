import React, { useState, useEffect } from 'react'
import styled from 'styled-components'
import { Container, SectionTitle } from '../styles/GlobalStyles'
import { client, Accessory, urlFor } from '../lib/sanity'
import { Link } from 'react-router-dom'
import { useScrollToTop } from '../hooks/useScrollToTop'

const AccessoriesSection = styled.section`
  padding: 0;
  background: #000000;
`

const BannerSection = styled.div`
  background: linear-gradient(135deg, #00a652, #008040);
  padding: 80px 0;
  text-align: center;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: url('/Banner3.jpg') center/cover;
    opacity: 0.1;
    z-index: 1;
  }

  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.3);
    z-index: 2;
  }
`

const BannerContent = styled.div`
  position: relative;
  z-index: 3;
  color: #ffffff;
`

const BannerTitle = styled.h1`
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 1rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);

  @media (max-width: 768px) {
    font-size: 2rem;
  }
`

const BannerSubtitle = styled.p`
  font-size: 1.2rem;
  margin-bottom: 2rem;
  opacity: 0.9;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
  line-height: 1.6;

  @media (max-width: 768px) {
    font-size: 1rem;
    padding: 0 1rem;
  }
`

const BannerIcon = styled.div`
  font-size: 4rem;
  margin-bottom: 1.5rem;
  color: #ffffff;
  opacity: 0.9;

  @media (max-width: 768px) {
    font-size: 3rem;
  }
`

const AccessoriesContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  background: #1a1a1a;
  border-radius: 12px;
  padding: 3rem;
  box-shadow: 0 4px 6px rgba(255, 255, 255, 0.1);
  margin-top: -50px;
  position: relative;
  z-index: 10;

  @media (max-width: 768px) {
    margin: 2rem 1rem;
    padding: 2rem;
  }
`

const AccessoriesHeader = styled.div`
  text-align: center;
  margin-bottom: 3rem;
`

const AccessoriesTitle = styled.h2`
  color: #ffffff;
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 1rem;
`

const AccessoriesSubtitle = styled.p`
  color: rgba(255, 255, 255, 0.8);
  font-size: 1.1rem;
  margin-bottom: 2rem;
  max-width: 800px;
  margin-left: auto;
  margin-right: auto;
  line-height: 1.6;
`

const AccessoriesGrid = styled.div`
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

const AccessoryCard = styled.div`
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

const AccessoryImage = styled.div`
  width: 100%;
  height: 200px;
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

const AccessoryName = styled.h3`
  color: #00a652;
  font-size: 1.4rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
`

const AccessoryDescription = styled.p`
  color: rgba(255, 255, 255, 0.8);
  font-size: 1rem;
  line-height: 1.5;
  margin-bottom: 0.5rem;
`

const AccessoryPrice = styled.div`
  font-size: 1.3rem;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 0.5rem;
`

const AccessoryButton = styled(Link)`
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
  width: 100%;
  justify-content: center;

  &:hover {
    background: #008040;
    transform: translateY(-2px);
  }

  i {
    font-size: 1rem;
  }
`

const Accessories: React.FC = () => {
  const [accessories, setAccessories] = useState<Accessory[]>([])
  const [loading, setLoading] = useState(true)

  // Scroll to top when page loads or navigates
  useScrollToTop()

  useEffect(() => {
    const fetchAccessories = async () => {
      try {
        const data = await (client as any).fetch('*[_type == "accessory"] | order(featured desc, name asc) { _id, name, slug, price, discountPrice, description, shortDescription, images, features, inStock, featured }')
        setAccessories(data)
      } catch (error) {
        console.error('Error fetching accessories:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchAccessories()
  }, [])

  if (loading) {
    return (
      <AccessoriesSection>
        <Container>
          <AccessoriesContainer>
            <AccessoriesHeader>
              <AccessoriesTitle>Loading...</AccessoriesTitle>
            </AccessoriesHeader>
          </AccessoriesContainer>
        </Container>
      </AccessoriesSection>
    )
  }

  return (
    <AccessoriesSection>
      <BannerSection>
        <BannerContent>
          <BannerIcon>
            <i className="fas fa-shopping-bag"></i>
          </BannerIcon>
          <BannerTitle>Accessories</BannerTitle>
          <BannerSubtitle>
            Complete range of premium accessories to enhance your eSthira eBike experience. Quality products for safety, convenience, and style.
          </BannerSubtitle>
        </BannerContent>
      </BannerSection>

      <Container>
        <AccessoriesContainer>
          <AccessoriesHeader>
            <AccessoriesTitle>Our Premium Accessories</AccessoriesTitle>
            <AccessoriesSubtitle>
              Shop our curated collection of high-quality accessories designed to complement your eSthira eBike.
            </AccessoriesSubtitle>
          </AccessoriesHeader>

          <AccessoriesGrid>
            {accessories.map((accessory, index) => (
              <AccessoryCard key={index}>
                <AccessoryImage>
                  {accessory.images && accessory.images.length > 0 ? (
                    (() => {
                      try {
                        return <img src={urlFor(accessory.images[0]).height(300).url()} alt={accessory.name} />
                      } catch (error) {
                        console.warn('Image URL error:', error)
                        return <img src={accessory.images[0].url} alt={accessory.name} />
                      }
                    })()
                  ) : (
                    <i className="fas fa-shopping-bag"></i>
                  )}
                </AccessoryImage>
                <AccessoryName>{accessory.name}</AccessoryName>
                    <p>{accessory.inStock === false ? "Out of stock" : accessory.inStock === true ? "In stock" : "Availability varies"}</p>
                <AccessoryPrice>
                  {accessory.discountPrice ? (
                    <>
                      <span style={{ textDecoration: 'line-through', opacity: 0.7, marginRight: '0.5rem' }}>₹{accessory.price}</span>
                      <span style={{ color: '#00a652' }}>₹{accessory.discountPrice}</span>
                    </>
                  ) : (
                    <>₹{accessory.price}</>
                  )}
                </AccessoryPrice>
                {accessory.shortDescription && (
                  <AccessoryDescription>{accessory.shortDescription}</AccessoryDescription>
                )}
                <AccessoryButton to={`/accessory/${accessory.slug.current}`}>
                  <i className="fas fa-arrow-right"></i>
                  Read More
                </AccessoryButton>
              </AccessoryCard>
            ))}
          </AccessoriesGrid>
        </AccessoriesContainer>
      </Container>
    </AccessoriesSection>
  )
}

export default Accessories
