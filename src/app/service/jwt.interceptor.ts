import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpResponse
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Store } from '@ngxs/store';
import { AuthState } from '../../shared/states/auth-state';
import { SetToken } from '../../shared/actions/auth-actions';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {

  constructor(private store: Store) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // 1. Add JWT to request
    const token = this.store.selectSnapshot(AuthState.token);
    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }

    // 2. Extract JWT from response
    return next.handle(request).pipe(
      tap((event: HttpEvent<unknown>) => {
        if (event instanceof HttpResponse) {
          // Check for Authorization header
          const authHeader = event.headers.get('Authorization');
          if (authHeader) {
            const extractedToken = authHeader.replace('Bearer ', '');
            if (extractedToken) {
              this.store.dispatch(new SetToken(extractedToken));
            }
          }
        }
      })
    );
  }
}
