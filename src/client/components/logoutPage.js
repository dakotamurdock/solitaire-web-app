"use strict";

import PropTypes from "prop-types";
import { useLogout } from "../features/auth/useLogout.js";

export const LogoutPage = ({ logOut }) => {
  useLogout(logOut);
  return null;
};

LogoutPage.propTypes = {
  logOut: PropTypes.func.isRequired,
};
