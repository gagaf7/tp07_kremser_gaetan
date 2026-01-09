import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { Store, Select } from '@ngxs/store';
import { Observable } from 'rxjs';
import { AuthState } from '../../shared/states/auth-state';
import { PollutionState } from '../../shared/states/pollution-state';
import { Logout } from '../../shared/actions/auth-actions';
import { User } from '../service/user';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.css']
})
export class Navbar implements OnInit {
  favorites$: Observable<any[]>;
  currentUser$: Observable<User | null>;

  favoritesCount = 0;

  constructor(
    private store: Store,
    private router: Router
  ) {
    this.favorites$ = this.store.select(PollutionState.favorites);
    this.currentUser$ = this.store.select(AuthState.user);
  }

  ngOnInit(): void {
    this.favorites$.subscribe(favorites => {
      this.favoritesCount = favorites ? favorites.length : 0;
    });
  }

  logout(): void {
    this.store.dispatch(new Logout());
    this.router.navigate(['/sign-in']);
  }
}
