"use strict";

import React from "react";
import styled from "styled-components";
import { ActionButton } from "../style/shared.js";

const ModalBackdrop = styled.div`
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
`;

const ModalBox = styled.div`
  background: white;
  padding: 2rem;
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
  text-align: center;
  max-width: 90%;
  min-width: 300px;
`;

const ButtonGroup = styled.div`
  margin-top: 1.5rem;
  display: flex;
  justify-content: center;
  gap: 1rem;
`;

export const Modal = ({ children, onClose }) => (
  <ModalBackdrop>
    <ModalBox>
      {children}
      {onClose && (
        <ButtonGroup>
          <ActionButton onClick={onClose}>Close</ActionButton>
        </ButtonGroup>
      )}
    </ModalBox>
  </ModalBackdrop>
);
