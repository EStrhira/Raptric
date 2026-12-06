import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import styled from 'styled-components'
import { getCartCount } from '../utils/cart'
import { useAuth } from '../context/AuthContext'

const HeaderContainer = styled.header`
  background: #000000;
  box-shadow: 0 2px 10px rgba(255,255,255,0.1);
  position: fixed;
  width: 100%;
  top: 0;
  z-index: 1000;
`

const Nav = styled.nav`
  padding: 1rem 0;
`

const NavContainer = styled.div`
  width: 100%;
  padding: 0 20px;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  max-width: 1400px;
  margin: 0 auto;

  @media (max-width: 768px) {
    padding: 0 15px;
  }

  @media (max-width: 480px) {
    padding: 0 10px;
  }
  gap: 2rem;
`

const Logo = styled(Link)`
  color: #ffffff;
  font-size: 1.8rem;
  font-weight: 700;
  text-decoration: none;
  display: flex;
  min-height: 44px;
  align-items: center;
  justify-content: flex-start;
  flex-shrink: 0;
  margin: 0;
  padding: 0;
  margin-right: auto;

  img {
    height: 40px;
    width: auto;
    max-width: 200px;
    transition: transform 0.3s ease;
    margin: 0;
    padding: 0;

    &:hover {
      transform: scale(1.05);
    }
  }

  @media (max-width: 768px) {
    font-size: 1.5rem;
  }

  @media (max-width: 480px) {
    font-size: 1.3rem;
    
    img {
      height: 35px;
      max-width: 150px;
    }
  }
`

const NavMenuContainer = styled.div`
  margin-left: auto;
  display: flex;
  align-items: center;
`

const NavMenu = styled.ul<{ $isOpen: boolean }>`
  display: flex;
  list-style: none;
  align-items: center;
  gap: 2rem;

  @media (max-width: 1024px) {
    gap: 1.5rem;
  }

  @media (max-width: 768px) {
    display: ${props => props.$isOpen ? 'flex' : 'none'};
    position: fixed;
    left: 0;
    top: 70px;
    max-height: calc(100dvh - 70px);
    overflow-y: auto;
    flex-direction: column;
    background-color: #000000;
    width: 100%;
    text-align: center;
    box-shadow: 0 10px 27px rgba(0,0,0,0.05);
    padding: 2rem 0;
    gap: 1rem;
  }

  @media (max-width: 480px) {
    top: 60px;
    max-height: calc(100dvh - 60px);
    padding: 1.5rem 0;
    gap: 0.5rem;
  }
`

const NavItem = styled.li`
  position: relative;
`

const NavLink = styled(Link)`
  text-decoration: none;
  color: #ffffff;
  font-weight: 500;
  transition: color 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &:hover {
    color: #cccccc;
  }

  @media (max-width: 768px) {
    min-height: 44px;
    justify-content: center;
  }
`

const DropdownMenu = styled.ul`
  position: absolute;
  top: 100%;
  left: 0;
  background: #000000;
  min-width: 200px;
  box-shadow: 0 8px 16px rgba(0,0,0,0.2);
  border-radius: 8px;
  opacity: 0;
  visibility: hidden;
  transform: translateY(-10px);
  transition: all 0.3s ease;
  z-index: 1000;

  ${NavItem}:hover &,
  ${NavItem}:focus-within & {
    opacity: 1;
    visibility: visible;
    transform: translateY(0);
  }

  @media (max-width: 768px) {
    position: static;
    opacity: 1;
    visibility: visible;
    transform: none;
    box-shadow: none;
    background: #1a1a1a;
    margin-top: 0.5rem;
    padding: 0.5rem 0;
  }
`

const DropdownItem = styled.li`
  list-style: none;
`

const DropdownLink = styled(Link)`
  display: block;
  padding: 0.5rem 1rem;
  color: #ffffff;
  text-decoration: none;
  transition: background-color 0.3s ease;

  &:hover {
    background-color: #1a1a1a;
    color: #cccccc;
  }

  @media (max-width: 768px) {
    display: flex;
    order: 1;
    align-items: center;
    justify-content: center;
    min-height: 44px;
  }
`

const Hamburger = styled.button<{ $isOpen: boolean }>`
  background: transparent;
  border: 0;
  padding: 8px;
  width: 44px;
  height: 44px;
  display: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  @media (max-width: 768px) {
    display: flex;
  }

  span {
    width: 25px;
    height: 3px;
    background: #fff;
    margin: 3px 0;
    transition: 0.3s;

    &:nth-child(2) {
      opacity: ${props => props.$isOpen ? '0' : '1'};
    }

    &:nth-child(1) {
      transform: ${props => props.$isOpen ? 'translateY(8px) rotate(45deg)' : 'none'};
    }

    &:nth-child(3) {
      transform: ${props => props.$isOpen ? 'translateY(-8px) rotate(-45deg)' : 'none'};
    }
  }
`

const CartIcon = styled(Link)`
  position: relative;
  color: #ffffff;
  font-size: 1.5rem;
  display: flex;
  min-width: 44px;
  min-height: 44px;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  border-radius: 8px;
  transition: all 0.3s ease;
  text-decoration: none;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    color: #00a652;
  }

  @media (max-width: 768px) {
    font-size: 1.3rem;
    padding: 0.4rem;
  }

  @media (max-width: 480px) {
    font-size: 1.2rem;
    padding: 0.3rem;
  }
`

const CartBadge = styled.span`
  position: absolute;
  top: -5px;
  right: -5px;
  background: #00743a;
  color: #ffffff;
  font-size: 0.7rem;
  font-weight: 600;
  min-width: 18px;
  height: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;

  @media (max-width: 480px) {
    top: -3px;
    right: -3px;
    font-size: 0.6rem;
    min-width: 16px;
    height: 16px;
  }
`

const LoginLink = styled(Link)`
  background: #2456b5;
  color: white;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 44px;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  text-decoration: none;
  font-weight: 500;
  transition: background 0.3s ease;

  &:hover {
    background: #214996;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(66, 133, 244, 0.3);
  }
`;

const DashboardLink = styled(Link)`
  background: #00743a;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  min-height: 44px;
  gap: 0.5rem;
  font-size: 1rem;
  transition: background 0.3s ease;

  &:hover {
    background: #006632;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 166, 82, 0.3);
  }
`;

const UserSection = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 0.5rem;
    padding: 0.75rem 1rem;
  }

  @media (max-width: 480px) {
    padding: 0.5rem 0.75rem;
  }
`;

const UserInfo = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.25rem;
`;

const UserName = styled.span`
  font-weight: 600;
  color: #333;
  font-size: 0.9rem;
`;

const UserEmail = styled.span`
  color: #666;
  font-size: 0.8rem;
`;

const UserAvatar = styled.img`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

  @media (max-width: 768px) {
    width: 28px;
    height: 28px;
  }

  @media (max-width: 480px) {
    width: 24px;
    height: 24px;
  }
`;

const SignOutButton = styled.button`
  background: transparent;
  color: #ffffff;
  border: 1px solid #ffffff;
  padding: 8px 16px;
  border-radius: 4px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: #ffffff;
    color: #000000;
  }

  @media (max-width: 768px) {
    padding: 6px 12px;
    font-size: 0.9rem;
  }

  @media (max-width: 480px) {
    padding: 5px 10px;
    font-size: 0.8rem;
  }
`;

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const location = useLocation()
  const { currentUser, userProfile, signOut } = useAuth()

  useEffect(() => {
    setCartCount(getCartCount())
    
    const handleStorageChange = () => {
      setCartCount(getCartCount())
    }
    
    window.addEventListener('storage', handleStorageChange)
    
    return () => {
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [location]) // Update when route changes

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  const closeMenu = () => {
    setIsMenuOpen(false)
  }

  return (
    <HeaderContainer>
      <Nav aria-label="Primary">
        <NavContainer>
          <Logo to="/">
            <img src="/RAPTRIC_R_LOGO.png" alt="RAPTRIC" width={1250} height={1048} />
          </Logo>
          <Hamburger type="button" aria-label={isMenuOpen ? "Close navigation" : "Open navigation"} aria-expanded={isMenuOpen} aria-controls="primary-navigation" $isOpen={isMenuOpen} onClick={toggleMenu}>
            <span></span>
            <span></span>
            <span></span>
          </Hamburger>
          <NavMenuContainer>
            <NavMenu id="primary-navigation" $isOpen={isMenuOpen}>
            <NavItem>
              <NavLink to="/why-ebikes" onClick={closeMenu}>Why eBikes</NavLink>
            </NavItem>
            <NavItem>
              <NavLink to="/ebikes" onClick={closeMenu}>
                Shop <i className="fas fa-chevron-down" aria-hidden="true"></i>
              </NavLink>
              <DropdownMenu>
                <DropdownItem><DropdownLink to="/ebikes" onClick={closeMenu}>eBikes</DropdownLink></DropdownItem>
                <DropdownItem><DropdownLink to="/cycles" onClick={closeMenu}>mBikes</DropdownLink></DropdownItem>
                <DropdownItem><DropdownLink to="/accessories" onClick={closeMenu}>Accessories</DropdownLink></DropdownItem>
              </DropdownMenu>
            </NavItem>
            
            <NavItem>
              <NavLink to="/faq" onClick={closeMenu}>
                Support <i className="fas fa-chevron-down" aria-hidden="true"></i>
              </NavLink>
              <DropdownMenu>
                <DropdownItem><DropdownLink to="/faq" onClick={closeMenu}>FAQ</DropdownLink></DropdownItem>
                <DropdownItem><DropdownLink to="/service" onClick={closeMenu}>Service</DropdownLink></DropdownItem>
                <DropdownItem><DropdownLink to="/safety-tips" onClick={closeMenu}>Safety Tips</DropdownLink></DropdownItem>
                <DropdownItem><DropdownLink to="/manual" onClick={closeMenu}>Manual</DropdownLink></DropdownItem>
              </DropdownMenu>
            </NavItem>
            <NavItem>
              <NavLink to="/contact" onClick={closeMenu}>Contact Us</NavLink>
            </NavItem>
            <NavItem>
              {currentUser && userProfile ? (
                <UserSection>
                  <DashboardLink to="/dashboard" onClick={closeMenu}>
                    <i className="fas fa-tachometer-alt" aria-hidden="true"></i>
                    <span>{userProfile.displayName || 'Dashboard'}</span>
                  </DashboardLink>
                  {userProfile.photoURL && (
                    <UserAvatar src={userProfile.photoURL} alt="" width={32} height={32} />
                  )}
                </UserSection>
              ) : (
                <LoginLink to="/login" onClick={closeMenu}>
                  <i className="fas fa-user-circle" aria-hidden="true"></i>
                  Login
                </LoginLink>
              )}
            </NavItem>
            <NavItem>
              <CartIcon aria-label="Shopping cart" to="/cart" onClick={closeMenu}>
                <i className="fas fa-shopping-cart" aria-hidden="true"></i>
                {cartCount > 0 && <CartBadge>{cartCount}</CartBadge>}
              </CartIcon>
            </NavItem>
            
          </NavMenu>
          </NavMenuContainer>
        </NavContainer>
      </Nav>
    </HeaderContainer>
  )
}

export default Header
