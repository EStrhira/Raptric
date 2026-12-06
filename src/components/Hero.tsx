import React, { useState, useEffect } from 'react'
import styled from 'styled-components'
import { Link } from 'react-router-dom'
import { Hero as HeroType } from '../lib/sanity'
import { homeHero } from '../lib/homeHero'

const HeroSection = styled.section`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;

  @media (max-width: 768px) {
    min-height: 90vh;
  }

  @media (max-width: 480px) {
    min-height: 80vh;
  }
`

const CarouselContainer = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, #000c, #0009 65%);
  }
`

const CarouselImage = styled.img`
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
`

const HeroContent = styled.div`
  position: relative;
  z-index: 2;
  width: 100%;
  padding: 60px 40px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4rem;
  align-items: center;
  height: 100vh;

  @media (max-width: 1024px) {
    gap: 3rem;
    padding: 50px 30px;
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    text-align: center;
    padding: 40px 20px;
    gap: 2rem;
    height: auto;
    min-height: 90vh;
  }

  @media (max-width: 480px) {
    padding: 30px 15px;
    gap: 1.5rem;
    min-height: 80vh;
  }
`

const HeroText = styled.div``

const HeroTitle = styled.h1`
  font-size: 3.5rem;
  font-weight: 800;
  margin-bottom: 1.5rem;
  color: #ffffff;
  line-height: 1.2;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
  letter-spacing: -0.5px;

  @media (max-width: 1024px) {
    font-size: 3rem;
    margin-bottom: 1.25rem;
  }

  @media (max-width: 768px) {
    font-size: 2.5rem;
    margin-bottom: 1rem;
    line-height: 1.3;
  }

  @media (max-width: 480px) {
    font-size: 2rem;
  }
`

const HeroSubtitle = styled.p`
  font-size: 1.2rem;
  margin-bottom: 2rem;
  opacity: 0.95;
  color: #ffffff;
  line-height: 1.6;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.8);
  max-width: 600px;

  @media (max-width: 1024px) {
    font-size: 1.1rem;
    margin-bottom: 1.5rem;
  }

  @media (max-width: 768px) {
    font-size: 1rem;
    margin-bottom: 1.25rem;
    max-width: 500px;
  }

  @media (max-width: 480px) {
    font-size: 0.9rem;
    margin-bottom: 1rem;
    max-width: 100%;
  }
`

const HeroButtons = styled.div`
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    justify-content: center;
    gap: 0.75rem;
  }

  @media (max-width: 480px) {
    flex-direction: column;
    gap: 0.5rem;
  }
`

const HeroButton = styled(Link)<{ $variant?: 'primary' | 'secondary' }>`
  display: inline-block;
  padding: 12px 24px;
  text-decoration: none;
  border-radius: 6px;
  font-weight: 600;
  transition: all 0.3s ease;
  cursor: pointer;
  border: none;
  font-size: 1rem;

  @media (max-width: 768px) {
    padding: 10px 20px;
    font-size: 0.9rem;
  }

  @media (max-width: 480px) {
    padding: 8px 16px;
    font-size: 0.85rem;
    width: 100%;
    text-align: center;
  }

  ${props => props.$variant === 'primary' && `
    background: #ffffff;
    color: #000000;

    &:hover {
      background: #f0f0f0;
      transform: translateY(-2px);
    }
  `}

  ${props => props.$variant === 'secondary' && `
    background: transparent;
    color: #ffffff;
    border: 2px solid #ffffff;

    &:hover {
      background: #ffffff;
      color: #000000;
    }
  `}
`

const CarouselIndicators = styled.div`
  position: absolute;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 4px;
  z-index: 3;

  @media (max-width: 768px) {
    bottom: 20px;
  }

  @media (max-width: 480px) {
    bottom: 15px;
  }
`

const Indicator = styled.button<{ $active: boolean }>`
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: 50%;

  &::before {
    content: '';
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: ${props => props.$active ? '#fff' : 'rgba(255, 255, 255, 0.6)'};
  }

  &:hover::before {
    background: #fff;
  }
`

const RotationButton = styled.button`
  min-height: 44px;
  padding: 0 12px;
  border-radius: 6px;
  white-space: nowrap;
  color: #fff;
  background: #252525;
`

const CounterContainer = styled.div`
  position: absolute;
  top: 30px;
  right: 30px;
  background: rgba(0, 0, 0, 0.7);
  padding: 12px 20px;
  border-radius: 25px;
  z-index: 3;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);

  @media (max-width: 768px) {
    top: 20px;
    right: 20px;
    padding: 10px 16px;
  }

  @media (max-width: 480px) {
    top: 15px;
    right: 15px;
    padding: 8px 12px;
    border-radius: 20px;
  }
`

const CounterText = styled.div`
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;

  @media (max-width: 480px) {
    font-size: 12px;
    gap: 6px;
  }

  .current {
    color: #ffffff;
    font-size: 18px;
    font-weight: 700;

    @media (max-width: 480px) {
      font-size: 16px;
    }
  }

  .separator {
    color: rgba(255, 255, 255, 0.6);
  }

  .total {
    color: rgba(255, 255, 255, 0.8);
    font-size: 14px;

    @media (max-width: 480px) {
      font-size: 12px;
    }
  }
`

const ProgressBar = styled.div`
  width: 60px;
  height: 3px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
  overflow: hidden;
  margin-top: 8px;
`

const ProgressFill = styled.div`
  height: 100%;
  background: #ffffff;
  border-radius: 2px;
  transform-origin: left;
  transition: transform 0.3s ease;
`

interface SlideData {
  id: string
  title: string
  subtitle: string
  primaryButtonText: string
  primaryButtonLink: string
  secondaryButtonText: string
  secondaryButtonLink: string
  image: {
    src: string
    srcSet?: string
    sizes?: string
    width: number
    height: number
  }
}

interface HeroProps {
  hero: HeroType
}

const Hero: React.FC<HeroProps> = ({ hero }) => {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [rotating, setRotating] = useState(false)

  // Default carousel slides - you can update these with your images later
  const carouselSlides: SlideData[] = [
    homeHero,
    {
      id: '2',
      title: 'Ride with Confidence',
      subtitle: 'Premium quality, unmatched performance, eco-friendly commute',
      primaryButtonText: 'Why Ride an E-Bike?',
      primaryButtonLink: '/why-ebikes',
      secondaryButtonText: 'Contact Us',
      secondaryButtonLink: '/contact',
      image: { src: '/images/home-ride.webp', width: 1264, height: 848 }
    },
    {
      id: '3',
      title: 'Sustainable Living',
      subtitle: 'Eco-friendly transportation reduces carbon footprint and promotes healthier lifestyles',
      primaryButtonText: 'Benefits of Riding an E-Bike',
      primaryButtonLink: '/why-ebikes',
      secondaryButtonText: 'Read Our E-Bike Guide',
      secondaryButtonLink: '/why-ebikes',
      image: { src: '/images/home-commute.webp', width: 1440, height: 1075 }
    }
  ]

  useEffect(() => {
    if (!rotating) return
    const interval = setInterval(() => {
      setCurrentSlide((prevSlide) => {
        const nextSlide = prevSlide === carouselSlides.length - 1 ? 0 : prevSlide + 1
        return nextSlide
      })
    }, 5000) // Auto-rotate every 5 seconds

    return () => clearInterval(interval)
  }, [carouselSlides.length, rotating])

  const goToSlide = (index: number) => {
    setCurrentSlide(index)
  }

  const currentSlideData = carouselSlides[currentSlide]

  return (
    <HeroSection aria-label="Featured bicycles" aria-roledescription="carousel" onMouseEnter={() => setRotating(false)} onFocusCapture={event => { if (event.target.id !== "slide-rotation") setRotating(false) }}>
      <CarouselContainer aria-hidden="true">
        <CarouselImage
          {...currentSlideData.image}
          {...{ fetchpriority: currentSlide === 0 ? 'high' : 'auto' }}
          alt=""
        />
      </CarouselContainer>

      <HeroContent>
        <HeroText>
          <HeroTitle>{currentSlideData.title}</HeroTitle>
          <HeroSubtitle>{currentSlideData.subtitle}</HeroSubtitle>
          <HeroButtons>
            <HeroButton to={currentSlideData.primaryButtonLink} $variant="primary">
              {currentSlideData.primaryButtonText}
            </HeroButton>
            <HeroButton to={currentSlideData.secondaryButtonLink} $variant="secondary">
              {currentSlideData.secondaryButtonText}
            </HeroButton>
          </HeroButtons>
        </HeroText>
      </HeroContent>

      <CarouselIndicators>
        <RotationButton id="slide-rotation" type="button" onClick={() => setRotating(value => !value)}>
          {rotating ? 'Pause slides' : 'Play slides'}
        </RotationButton>
        {carouselSlides.map((_, index) => (
          <Indicator
            key={index}
            type="button"
            aria-label={`Show slide ${index + 1}`}
            aria-pressed={index === currentSlide}
            $active={index === currentSlide}
            onClick={() => goToSlide(index)}
          />
        ))}
      </CarouselIndicators>

      <CounterContainer aria-hidden="true">
        <CounterText>
          <span className="current">{currentSlide + 1}</span>
          <span className="separator">/</span>
          <span className="total">{carouselSlides.length}</span>
        </CounterText>
        <ProgressBar>
          <ProgressFill style={{ transform: `scaleX(${(currentSlide + 1) / carouselSlides.length})` }} />
        </ProgressBar>
      </CounterContainer>
    </HeroSection>
  )
}

export default Hero
