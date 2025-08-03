"use strict";

import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { GravHash } from './header.js';
import { InfoGrid, Label, Value } from '../style/shared.js';

const ProfileBlockBase = styled.div`
  grid-area: main;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem;

  @media (min-width: 600px) {
    flex-direction: row;
    align-items: flex-start;
    gap: 2rem;
    justify-content: center;
  }

  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.06);
  margin: 2rem auto;
  max-width: 800px;
`;

const ProfileImage = styled.img`
  border-radius: 12px;
  width: 160px;
  height: 160px;
  object-fit: cover;
  background: #f1f1f1;
  padding: 1rem;
`;

export const ProfileBlock = ({
  username,
  first_name,
  last_name,
  city,
  primary_email,
}) => (
  <ProfileBlockBase>
    <ProfileImage src={GravHash(primary_email, 200)} alt="Profile" />

    <InfoGrid>
      <Label>Username:</Label><Value>{username}</Value>
      <Label>First Name:</Label><Value>{first_name}</Value>
      <Label>Last Name:</Label><Value>{last_name}</Value>
      <Label>City:</Label><Value>{city}</Value>
      <Label>Email Address:</Label><Value>{primary_email}</Value>
    </InfoGrid>
  </ProfileBlockBase>
);

ProfileBlock.propTypes = {
  username: PropTypes.string.isRequired,
  first_name: PropTypes.string.isRequired,
  last_name: PropTypes.string.isRequired,
  city: PropTypes.string.isRequired,
  primary_email: PropTypes.string.isRequired
};
