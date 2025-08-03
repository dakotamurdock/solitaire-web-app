"use strict";

import React from "react";
import PropTypes from "prop-types";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { StyledTableWrapper, StyledTable } from "../style/shared.js";

const TableHeader = styled.th`
  text-align: left;
  padding: 0.75rem;
  border-bottom: 2px solid #ccc;
  background-color: #cad2c5;
`;
const TableCell = styled.td`
  padding: 0.75rem;
  border-bottom: 1px solid #eee;
`;

export const UserList = ({ results }) => {
    if (!results.length) return null;

    return (
        <StyledTableWrapper>
            <StyledTable>
                <thead>
                    <tr>
                        <TableHeader>Username</TableHeader>
                        <TableHeader>First Name</TableHeader>
                        <TableHeader>Last Name</TableHeader>
                    </tr>
                </thead>
                <tbody>
                    {results.map((u) => (
                        <tr key={u._id}>
                            <TableCell>
                                <Link to={`/profile/${u.username}`}>{u.username}</Link>
                            </TableCell>
                            <TableCell>{u.first_name}</TableCell>
                            <TableCell>{u.last_name}</TableCell>
                        </tr>
                    ))}
                </tbody>
            </StyledTable>
        </StyledTableWrapper>
    );
};

UserList.propTypes = {
    results: PropTypes.arrayOf(
        PropTypes.shape({
            _id: PropTypes.string.isRequired,
            username: PropTypes.string.isRequired,
            first_name: PropTypes.string.isRequired,
            last_name: PropTypes.string.isRequired,
        })
    ).isRequired,
};
