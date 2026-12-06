import React from 'react';
import styled from 'styled-components';
import GoogleReviewsSection from './GoogleReviewsSection';

const ReviewsWrapper = styled.div`
  background: #000000;
  padding: 0;
  
  @media (max-width: 768px) {
    padding: 0;
  }
  
  @media (max-width: 480px) {
    padding: 0;
  }
`;

const HomeReviewsEmbed: React.FC<{
  placeId?: string;
  title?: string;
  subtitle?: string;
}> = ({ 
  placeId = "ChIJj5LfjWY_rjsRNwXTAKGD4S4",
  title = "Real Riders. Real Experiences.",
  subtitle = "Read RAPTRIC customer reviews on Google"
}) => {
  return (
    <ReviewsWrapper>
      <GoogleReviewsSection
        placeId={placeId}
        title={title}
        subtitle={subtitle}



      />
    </ReviewsWrapper>
  );
};

export default HomeReviewsEmbed;
