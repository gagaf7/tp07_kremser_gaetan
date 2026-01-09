import { User } from '../../app/service/user';

export interface AuthStateModel {
    token: string | null;
    user: User | null;
    isAuthenticated: boolean;
}