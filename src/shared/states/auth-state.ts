import { Injectable } from "@angular/core";
import { Action, State, StateContext, Selector } from "@ngxs/store";
import { Login, Signup, Logout, CheckSession, SetToken } from "../actions/auth-actions";
import { AuthStateModel } from "./auth-state-model";
import { UserService } from "../../app/service/user";
import { tap } from "rxjs/operators";

@State<AuthStateModel>({
    name: "auth",
    defaults: {
        token: null,
        user: null,
        isAuthenticated: false
    }
})
@Injectable()
export class AuthState {

    constructor(private userService: UserService) {}

    @Selector()
    static token(state: AuthStateModel): string | null {
        return state.token;
    }

    @Selector()
    static user(state: AuthStateModel) {
        return state.user;
    }

    @Selector()
    static isAuthenticated(state: AuthStateModel): boolean {
        return state.isAuthenticated;
    }

    @Action(Login)
    login(ctx: StateContext<AuthStateModel>, action: Login) {
        return this.userService.login(action.payload.email!, action.payload.password!).pipe(
            tap((result: any) => {
                ctx.patchState({
                    user: result.utilisateur,
                    isAuthenticated: true
                });
                localStorage.setItem('user', JSON.stringify(result.utilisateur));
            })
        );
    }

    @Action(SetToken)
    setToken(ctx: StateContext<AuthStateModel>, action: SetToken) {
        ctx.patchState({
            token: action.token
        });
        localStorage.setItem('token', action.token);
    }

    @Action(Signup)
    signup(ctx: StateContext<AuthStateModel>, action: Signup) {
        return this.userService.signup(action.payload).pipe(
            tap((result: any) => {
                 if (result.token) {
                    ctx.patchState({
                        token: result.token,
                        user: result.utilisateur,
                        isAuthenticated: true
                    });
                    localStorage.setItem('token', result.token);
                    localStorage.setItem('user', JSON.stringify(result.utilisateur));
                 }
            })
        );
    }

    @Action(Logout)
    logout(ctx: StateContext<AuthStateModel>) {
        ctx.setState({
            token: null,
            user: null,
            isAuthenticated: false
        });
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    }

    @Action(CheckSession)
    checkSession(ctx: StateContext<AuthStateModel>) {
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');
        if (token && userStr) {
            ctx.patchState({
                token: token,
                user: JSON.parse(userStr),
                isAuthenticated: true
            });
        }
    }
}