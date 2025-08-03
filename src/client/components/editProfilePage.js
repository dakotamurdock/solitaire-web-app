"use strict";

import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ErrorMessage } from "./errorMessage.js";
import { useEditUserProfile } from "../features/profile/useEditUserProfile.js";
import { EditProfileBlock } from "./editProfileBlock.js";
import { CenteredCard, FormCard } from "../style/shared.js";

export const EditProfilePage = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  const {
    userData,
    loading,
    submitting,
    handleChange,
    handleSubmit
  } = useEditUserProfile(username);

  if (loading) return <div>Loading profile…</div>;

  const onSubmit = async (e) => {
    const result = await handleSubmit(e);
    if (result.success) navigate(`/profile/${username}`);
  };

  const onCancel = () => navigate(`/profile/${username}`);

  return (
    <CenteredCard>
      <FormCard>
        <ErrorMessage msg={userData.error} hide={!userData.error} />
        <EditProfileBlock
          userData={userData}
          onChange={handleChange}
          onSubmit={onSubmit}
          onCancel={onCancel}
          disabled={submitting}
        />
      </FormCard>
    </CenteredCard>
  );
};
