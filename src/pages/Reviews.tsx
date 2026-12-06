import React from 'react';
import styled from 'styled-components';
import GoogleReviewsSection from '../components/GoogleReviewsSection';

const ReviewsSection = styled.section`
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: transparent;
    opacity: 0.1;
    pointer-events: none;
  }
`;

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0;
  position: relative;
  z-index: 1;
`;

const Reviews: React.FC = () => {
  return (
    <>

      
      <ReviewsSection>
        <Container>
          <GoogleReviewsSection
            placeId="ChIJj5LfjWY_rjsRNwXTAKGD4S4"
            title="RAPTRIC Customer Reviews"
            heading="h1"
            subtitle="See RAPTRIC customer reviews on Google"



          />
        </Container>
      </ReviewsSection>
    </>
  );
};

export default Reviews;
