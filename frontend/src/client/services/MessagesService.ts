/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { MessageCreate } from '../models/MessageCreate';
import type { MessageResponse } from '../models/MessageResponse';
import type { MessageSearchResult } from '../models/MessageSearchResult';
import type { MessageThreadResponse } from '../models/MessageThreadResponse';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class MessagesService {
    /**
     * Create Thread
     * @param user1Id
     * @param user2Id
     * @returns MessageThreadResponse Successful Response
     * @throws ApiError
     */
    public static createThreadApiMessagesThreadPost(
        user1Id: string,
        user2Id: string,
    ): CancelablePromise<MessageThreadResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/messages/thread',
            query: {
                'user1_id': user1Id,
                'user2_id': user2Id,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Send Message
     * @param requestBody
     * @returns MessageResponse Successful Response
     * @throws ApiError
     */
    public static sendMessageApiMessagesPost(
        requestBody: MessageCreate,
    ): CancelablePromise<MessageResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/messages/',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Get Messages
     * @param threadId
     * @returns MessageResponse Successful Response
     * @throws ApiError
     */
    public static getMessagesApiMessagesThreadThreadIdGet(
        threadId: string,
    ): CancelablePromise<Array<MessageResponse>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/messages/thread/{thread_id}',
            path: {
                'thread_id': threadId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Mark As Read
     * @param messageId
     * @returns MessageResponse Successful Response
     * @throws ApiError
     */
    public static markAsReadApiMessagesReadMessageIdPost(
        messageId: string,
    ): CancelablePromise<MessageResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/messages/read/{message_id}',
            path: {
                'message_id': messageId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Search Messages
     * Search messages by content or sender in threads that the user participates in.
     * @param q
     * @returns MessageSearchResult Successful Response
     * @throws ApiError
     */
    public static searchMessagesApiMessagesSearchGet(
        q: string,
    ): CancelablePromise<Array<MessageSearchResult>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/messages/search',
            query: {
                'q': q,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
}
