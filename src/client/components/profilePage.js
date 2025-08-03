"use strict";

import React from "react";
import { useParams } from "react-router-dom";
import { useUserProfile } from "../features/profile/useUserProfile.js";
import { ProfileBlock } from "./profileBlock.js";
import { GameList } from "./gameList.js";
import { ErrorMessage } from "./errorMessage.js";

export const ProfilePage = ({ currentUser }) => {
    const { username } = useParams();
    const { profile, loading } = useUserProfile(username);

    if (loading) return <div>Loading…</div>;

    const isMe = profile.username === currentUser;

    return (
        <div style={{ gridArea: "main" }}>
            <ErrorMessage msg={profile.error} hide={!profile.error} />
            <ProfileBlock {...profile} />
            <GameList toCreateGame={isMe} games={profile.games} />
        </div>
    );
};
