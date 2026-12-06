import React from 'react'
import styled from 'styled-components'

const Section = styled.section`
  padding: 3rem 1rem;
  text-align: center;
  color: white;

  a {
    display: inline-block;
    padding: 0.75rem;
    color: #8ae3af;
  }
`

interface GoogleReviewsSectionProps {
  placeId: string
  title: string
  subtitle: string
  heading?: 'h1' | 'h2'
}

const GoogleReviewsSection = ({ placeId, title, subtitle, heading: Heading = 'h2' }: GoogleReviewsSectionProps) => {
  const encodedId = encodeURIComponent(placeId)
  return (
    <Section>
      <Heading>{title}</Heading>
      <p>{subtitle}</p>
      <a href={`https://www.google.com/maps/place/?q=place_id:${encodedId}`}>Read Google reviews</a>
      <a href={`https://search.google.com/local/writereview?placeid=${encodedId}`}>Write a Google review</a>
    </Section>
  )
}

export default GoogleReviewsSection
