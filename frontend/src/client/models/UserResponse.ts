/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { MembershipPlan } from './MembershipPlan';
import type { UserRole } from './UserRole';
export type UserResponse = {
    email: string;
    role: UserRole;
    membership_plan: MembershipPlan;
    id: string;
    is_active: boolean;
    created_at: string;
};

