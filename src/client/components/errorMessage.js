"use strict";

import React from "react";
import PropTypes from "prop-types";
import styled from "styled-components";

const ErrorContainer = styled.div`
  color: #b00020;
  background-color: #fdecea;
  border: 1px solid #f5c2c7;
  padding: 0.75em 1em;
  border-radius: 4px;
  margin-bottom: 1em;
`;

export const ErrorMessage = ({ msg, hide }) => {
  if (hide || !msg) return null;
  return <ErrorContainer role="alert">{msg}</ErrorContainer>;
};

ErrorMessage.propTypes = {
  msg: PropTypes.string,
  hide: PropTypes.bool,
};
