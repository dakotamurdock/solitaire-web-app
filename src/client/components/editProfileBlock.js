"use strict";

import React from "react";
import styled from "styled-components";
import { GravHash } from "./header.js";
import {
  InfoGrid,
  Label,
  Value,
  FormBase,
  FormInput,
  FormButton,
  FullWidthRow
} from "../style/shared.js";

const ProfileImage = styled.img`
  grid-column: 1 / -1;
  max-width: 150px;
  border-radius: 8px;
  margin: 1rem auto;
`;

const CancelButton = styled(FormButton)`
  background: transparent;
  color: #2f3e46;
  border: 1px solid #ccc;

  &:hover {
    background-color: #f5f5f5;
    color: #2f3e46;
  }
`;

const ButtonGroup = styled(FullWidthRow)`
  justify-content: flex-end;
  gap: 1rem;
`;

export const EditProfileBlock = ({
  userData,
  onChange,
  onSubmit,
  onCancel,
  disabled
}) => (
  <FormBase onSubmit={onSubmit}>
    <ProfileImage
      src={GravHash(userData.primary_email, 200)}
      alt="Profile avatar"
    />

    <InfoGrid>
      <Label>Email:</Label>
      <Value>
        <div>{userData.primary_email}</div>
      </Value>

      <Label htmlFor="first_name">First Name:</Label>
      <Value>
        <FormInput
          id="first_name"
          name="first_name"
          value={userData.first_name}
          onChange={onChange}
          disabled={disabled}
        />
      </Value>

      <Label htmlFor="last_name">Last Name:</Label>
      <Value>
        <FormInput
          id="last_name"
          name="last_name"
          value={userData.last_name}
          onChange={onChange}
          disabled={disabled}
        />
      </Value>

      <Label htmlFor="city">City:</Label>
      <Value>
        <FormInput
          id="city"
          name="city"
          value={userData.city}
          onChange={onChange}
          disabled={disabled}
        />
      </Value>

      <ButtonGroup>
        <CancelButton type="button" onClick={onCancel} disabled={disabled}>
          Cancel
        </CancelButton>
        <FormButton type="submit" disabled={disabled}>
          {disabled ? "Saving…" : "Save"}
        </FormButton>
      </ButtonGroup>
    </InfoGrid>
  </FormBase>
);
