/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ConnectionResponse } from '../models/ConnectionResponse';
import type { ProfilePublicResponse } from '../models/ProfilePublicResponse';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class ConnectionsService {
    /**
     * Send Connection
     * @param fromUserId
     * @param toUserId
     * @returns ConnectionResponse Successful Response
     * @throws ApiError
     */
    public static sendConnectionApiConnectionsPost(
        fromUserId: string,
        toUserId: string,
    ): CancelablePromise<ConnectionResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/connections/',
            query: {
                'from_user_id': fromUserId,
                'to_user_id': toUserId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * List Connections
     * @returns any Successful Response
     * @throws ApiError
     */
    public static listConnectionsApiConnectionsGet(): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/connections/',
        });
    }
    /**
     * Accept Connection
     * @param connectionId
     * @returns ConnectionResponse Successful Response
     * @throws ApiError
     */
    public static acceptConnectionApiConnectionsAcceptConnectionIdPost(
        connectionId: string,
    ): CancelablePromise<ConnectionResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/connections/accept/{connection_id}',
            path: {
                'connection_id': connectionId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Get Accepted Profiles
     * Get profiles of users who have an accepted connection with the current user.
     * @returns ProfilePublicResponse Successful Response
     * @throws ApiError
     */
    public static getAcceptedProfilesApiConnectionsAcceptedConnectGet(): CancelablePromise<Array<ProfilePublicResponse>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/connections/accepted_connect',
        });
    }
}
