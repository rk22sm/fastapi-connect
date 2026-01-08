/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ProfileCreate } from '../models/ProfileCreate';
import type { ProfilePublicResponse } from '../models/ProfilePublicResponse';
import type { ProfileResponse } from '../models/ProfileResponse';
import type { ProfileUpdate } from '../models/ProfileUpdate';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class ProfileService {
    /**
     * Read Profile
     * @returns ProfileResponse Successful Response
     * @throws ApiError
     */
    public static readProfileApiProfileMeGet(): CancelablePromise<ProfileResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/profile/me',
        });
    }
    /**
     * Upsert Profile
     * @param requestBody
     * @returns ProfileResponse Successful Response
     * @throws ApiError
     */
    public static upsertProfileApiProfilePost(
        requestBody: (ProfileCreate | ProfileUpdate),
    ): CancelablePromise<ProfileResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/profile/',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Get Public Profile
     * @param username
     * @returns ProfilePublicResponse Successful Response
     * @throws ApiError
     */
    public static getPublicProfileApiProfileUsernameGet(
        username: string,
    ): CancelablePromise<ProfilePublicResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/profile/{username}',
            path: {
                'username': username,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Discover Profiles
     * Search profiles by username, skills, or location.
     * Exclude current user from results.
     * @param q Search by name, skills, or location
     * @returns ProfilePublicResponse Successful Response
     * @throws ApiError
     */
    public static discoverProfilesApiProfileDiscoverGet(
        q?: string,
    ): CancelablePromise<Array<ProfilePublicResponse>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/profile/discover',
            query: {
                'q': q,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
}
