"use strict";

import React, { Fragment, useState } from "react";
import PropTypes from "prop-types";
import styled from "styled-components";
import { Link } from "react-router-dom";
import md5 from "md5";

export function GravHash(email, size) {
  let hash = email && email.trim().toLowerCase();
  hash = hash && md5(hash);
  return `https://www.gravatar.com/avatar/${hash}?s=${size}`;
}

const HeaderWrapper = styled.div`
  grid-area: hd;
`;

const NavBar = styled.nav`
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #2f3e46;
  padding: 0.5rem 1rem;
  position: relative;
`;

const Brand = styled(Link)`
  font-size: 1.5rem;
  font-style: italic;
  color: #c4a1a1;
  text-decoration: none;
  &:hover { color: #ffffff; }
`;

const NavLinks = styled.div`
  display: flex;
  align-items: center;
  position: relative;
  > * + * { margin-left: 1rem; }
`;

const NavLink = styled(Link)`
  color: #c4a1a1;
  text-decoration: none;
  font-weight: 500;
  &:hover { color: #ffffff; }
`;

const AvatarButton = styled.button`
  background: none;
  border: none;
  padding: 0;
  margin-left: 0.5rem;
  cursor: pointer;
`;

const Avatar = styled.img`
  border-radius: 50%;
  width: 32px;
  height: 32px;
`;

const DropdownMenu = styled.div`
  position: absolute;
  top: 48px;
  right: 0;
  background-color: #ffffff;
  border: 1px solid #ccc;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  min-width: 180px;
  z-index: 10;
  padding: 0.5rem 0;

  a {
    display: block;
    padding: 0.75rem 1.25rem;
    color: #2f3e46;
    text-decoration: none;
    font-size: 0.95rem;
    transition: background 0.2s ease;

    &:hover {
      background-color: #f5f5f5;
    }

    &:not(:last-child) {
      border-bottom: 1px solid #eee;
    }
  }
`;

export const Header = ({ user = "", email = "" }) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const isLoggedIn = Boolean(user);

  const toggleDropdown = () => {
    setShowDropdown((prev) => !prev);
  };

  const closeDropdown = () => {
    setShowDropdown(false);
  };

  return (
    <HeaderWrapper>
      <NavBar>
        <Brand to="/">GrahamCard</Brand>

        <NavLinks>
          {isLoggedIn ? (
            <Fragment>
              <NavLink to="/logout">Log Out</NavLink>
              <AvatarButton onClick={toggleDropdown}>
                <Avatar src={GravHash(email, 40)} alt="Your avatar" />
              </AvatarButton>
              {showDropdown && (
                <DropdownMenu onMouseLeave={closeDropdown}>
                  <Link to="/start" onClick={closeDropdown}>Start New Game</Link>
                  <Link to={`/profile/${user}`} onClick={closeDropdown}>Profile</Link>
                  <Link to={`/profile/${user}/edit`} onClick={closeDropdown}>Edit Profile</Link>
                </DropdownMenu>
              )}
            </Fragment>
          ) : (
            <Fragment>
              <NavLink to="/login">Log In</NavLink>
              <NavLink to="/register">Register</NavLink>
            </Fragment>
          )}
        </NavLinks>
      </NavBar>
    </HeaderWrapper>
  );
};

Header.propTypes = {
  user: PropTypes.string,
  email: PropTypes.string,
};
